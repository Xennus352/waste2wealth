"use client";

import type { FormEvent, ReactNode } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Code,
  Eraser,
  Heading1,
  Heading2,
  Heading3,
  Highlighter,
  Image as ImageIcon,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Palette,
  Quote,
  Redo,
  Strikethrough,
  Subscript,
  Superscript,
  Type,
  Underline,
  Undo,
} from "lucide-react";
import { usePreferences } from "@/context/PreferencesContext";
import { cn } from "@/lib/utils";
import { htmlToText } from "@/lib/html";

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  maxLength?: number;
  readOnly?: boolean;
}

type ToolId =
  | "undo"
  | "redo"
  | "h1"
  | "h2"
  | "h3"
  | "paragraph"
  | "bold"
  | "italic"
  | "underline"
  | "strike"
  | "codeBlock"
  | "superscript"
  | "subscript"
  | "color"
  | "highlight"
  | "ul"
  | "ol"
  | "blockquote"
  | "alignLeft"
  | "alignCenter"
  | "alignRight"
  | "link"
  | "image"
  | "clear";

type Tool = { id: ToolId; label: string; icon: ReactNode };
type Popover = "color" | "highlight" | "link" | "image" | null;

const TOOL_GROUPS: Tool[][] = [
  [
    { id: "undo", label: "Undo", icon: <Undo size={16} /> },
    { id: "redo", label: "Redo", icon: <Redo size={16} /> },
  ],
  [
    { id: "h1", label: "Heading 1", icon: <Heading1 size={16} /> },
    { id: "h2", label: "Heading 2", icon: <Heading2 size={16} /> },
    { id: "h3", label: "Heading 3", icon: <Heading3 size={16} /> },
    { id: "paragraph", label: "Paragraph", icon: <Type size={16} /> },
  ],
  [
    { id: "bold", label: "Bold", icon: <Bold size={16} /> },
    { id: "italic", label: "Italic", icon: <Italic size={16} /> },
    { id: "underline", label: "Underline", icon: <Underline size={16} /> },
    { id: "strike", label: "Strikethrough", icon: <Strikethrough size={16} /> },
    { id: "codeBlock", label: "Code block", icon: <Code size={16} /> },
    { id: "superscript", label: "Superscript", icon: <Superscript size={16} /> },
    { id: "subscript", label: "Subscript", icon: <Subscript size={16} /> },
  ],
  [
    { id: "color", label: "Text color", icon: <Palette size={16} /> },
    { id: "highlight", label: "Highlight", icon: <Highlighter size={16} /> },
  ],
  [
    { id: "ul", label: "Bulleted list", icon: <List size={16} /> },
    { id: "ol", label: "Numbered list", icon: <ListOrdered size={16} /> },
    { id: "blockquote", label: "Quote", icon: <Quote size={16} /> },
  ],
  [
    { id: "alignLeft", label: "Align left", icon: <AlignLeft size={16} /> },
    { id: "alignCenter", label: "Align center", icon: <AlignCenter size={16} /> },
    { id: "alignRight", label: "Align right", icon: <AlignRight size={16} /> },
  ],
  [
    { id: "link", label: "Insert link", icon: <LinkIcon size={16} /> },
    { id: "image", label: "Insert image", icon: <ImageIcon size={16} /> },
  ],
  [{ id: "clear", label: "Clear formatting", icon: <Eraser size={16} /> }],
];

const TEXT_COLORS = [
  "#111827",
  "#374151",
  "#6b7280",
  "#b91c1c",
  "#ea580c",
  "#b45309",
  "#a16207",
  "#15803d",
  "#047857",
  "#0f766e",
  "#0369a1",
  "#1d4ed8",
  "#6d28d9",
  "#a21caf",
  "#be123c",
];

const HIGHLIGHT_COLORS = [
  "#fef08a",
  "#fde68a",
  "#fed7aa",
  "#fecaca",
  "#fbcfe8",
  "#e9d5ff",
  "#c7d2fe",
  "#bfdbfe",
  "#bae6fd",
  "#bbf7d0",
  "#d9f99d",
  "transparent",
];

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function normalizeUrl(raw: string, allowMailto = false): string {
  const value = raw.trim();
  if (!value) return "";
  if (value.startsWith("/")) return value;
  if (allowMailto && /^mailto:/i.test(value)) return value;
  if (/\s/.test(value)) return "";
  const candidate = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  try {
    const url = new URL(candidate);
    if (url.protocol !== "http:" && url.protocol !== "https:") return "";
    const host = url.hostname;
    const hasDot = host.includes(".");
    const isIpv4 = /^\d{1,3}(\.\d{1,3}){3}$/.test(host);
    if (!host || (!hasDot && !isIpv4 && host !== "localhost")) return "";
    return candidate;
  } catch {
    return "";
  }
}

function normalizeLink(raw: string): string {
  return normalizeUrl(raw, true);
}

function normalizeImage(raw: string): string {
  return normalizeUrl(raw);
}

export function RichTextEditor({
  value,
  onChange,
  placeholder,
  disabled = false,
  className,
  maxLength,
  readOnly = false,
}: RichTextEditorProps) {
  const { t } = usePreferences();
  const editorRef = useRef<HTMLDivElement>(null);
  const lastValueRef = useRef<string | null>(null);
  const savedRangeRef = useRef<Range | null>(null);

  const [activeCommands, setActiveCommands] = useState<Record<string, boolean>>({});
  const [activeBlock, setActiveBlock] = useState("");
  const [popover, setPopover] = useState<Popover>(null);
  const [linkValue, setLinkValue] = useState("");
  const [imageValue, setImageValue] = useState("");
  const [linkError, setLinkError] = useState("");
  const [imageError, setImageError] = useState("");
  const [isEmpty, setIsEmpty] = useState(() => !htmlToText(value || "").trim());
  const [charCount, setCharCount] = useState(() => htmlToText(value || "").length);
  const [limitHit, setLimitHit] = useState(false);

  const limit = maxLength && maxLength > 0 ? maxLength : 0;
  const countLabel = limit ? `${charCount}/${limit}` : "";

  const saveSelection = useCallback(() => {
    const editor = editorRef.current;
    const selection = window.getSelection();
    if (!editor || !selection || selection.rangeCount === 0) return;
    const range = selection.getRangeAt(0);
    if (editor.contains(range.commonAncestorContainer)) {
      savedRangeRef.current = range.cloneRange();
    }
  }, []);

  const restoreSelection = useCallback(() => {
    const editor = editorRef.current;
    if (!editor) return;
    // Read the saved range *before* focus. Focusing the editor fires onFocus,
    // which saves a collapsed caret at the start and would otherwise wipe the
    // user's highlighted text before we can restore it.
    const saved = savedRangeRef.current;
    editor.focus();
    const selection = window.getSelection();
    if (!selection) return;
    selection.removeAllRanges();
    if (saved && editor.contains(saved.commonAncestorContainer)) {
      selection.addRange(saved);
      savedRangeRef.current = saved.cloneRange();
      return;
    }
    const range = document.createRange();
    range.selectNodeContents(editor);
    range.collapse(false);
    selection.addRange(range);
  }, []);

  const refreshToolbar = useCallback(() => {
    const editor = editorRef.current;
    if (!editor) return;
    const selection = window.getSelection();
    if (!selection || !selection.anchorNode || !editor.contains(selection.anchorNode)) return;

    const commands = [
      "bold",
      "italic",
      "underline",
      "strikeThrough",
      "insertUnorderedList",
      "insertOrderedList",
      "justifyLeft",
      "justifyCenter",
      "justifyRight",
      "superscript",
      "subscript",
    ];
    const states: Record<string, boolean> = {};
    for (const command of commands) {
      try {
        states[command] = document.queryCommandState(command);
      } catch {
        states[command] = false;
      }
    }
    setActiveCommands(states);

    const anchor = selection.anchorNode;
    const element =
      anchor instanceof Element ? anchor : anchor?.parentElement ?? null;
    let block: Element | null =
      element?.closest("h1,h2,h3,pre,blockquote,p,div") ?? null;
    while (
      block &&
      block !== editor &&
      block.parentElement &&
      block.parentElement !== editor
    ) {
      const parentBlock: Element | null = block.parentElement.closest(
        "h1,h2,h3,pre,blockquote,p,div"
      );
      if (!parentBlock || parentBlock === editor) break;
      block = parentBlock;
    }
    setActiveBlock(block?.tagName.toLowerCase() || "");
  }, []);

  const emitChange = useCallback(() => {
    const editor = editorRef.current;
    if (!editor) return;
    const html = editor.innerHTML;
    lastValueRef.current = html;
    const text = htmlToText(html);
    setCharCount(text.length);
    setIsEmpty(!text.trim());
    if (limit && text.length < limit) setLimitHit(false);
    onChange(html);
  }, [limit, onChange]);

  const runCommand = useCallback(
    (command: string, commandValue?: string) => {
      const editor = editorRef.current;
      if (!editor) return;
      const current = window.getSelection();
      const currentRange =
        current && current.rangeCount > 0 ? current.getRangeAt(0) : null;
      const hasEditorSelection =
        !!currentRange && editor.contains(currentRange.commonAncestorContainer);
      if (!hasEditorSelection) restoreSelection();
      try {
        document.execCommand(command, false, commandValue);
      } catch {
        // execCommand is unsupported in a few edge environments; the editor
        // still remains usable for plain typing.
      }
      const selection = window.getSelection();
      if (selection && selection.rangeCount > 0) {
        savedRangeRef.current = selection.getRangeAt(0).cloneRange();
      }
      emitChange();
      refreshToolbar();
    },
    [emitChange, refreshToolbar, restoreSelection]
  );

  const setBlock = useCallback(
    (tag: string) => {
      runCommand("formatBlock", `<${tag}>`);
    },
    [runCommand]
  );

  const insertHtml = useCallback(
    (html: string) => {
      restoreSelection();
      try {
        document.execCommand("insertHTML", false, html);
      } catch {
        return;
      }
      const selection = window.getSelection();
      if (selection && selection.rangeCount > 0) {
        savedRangeRef.current = selection.getRangeAt(0).cloneRange();
      }
      emitChange();
      refreshToolbar();
    },
    [emitChange, refreshToolbar, restoreSelection]
  );

  useEffect(() => {
    const editor = editorRef.current;
    if (!editor) return;
    if (lastValueRef.current === value) return;
    editor.innerHTML = value || "";
    lastValueRef.current = value || "";
    const text = htmlToText(value || "");
    setCharCount(text.length);
    setIsEmpty(!text.trim());
  }, [value]);

  useEffect(() => {
    const onSelectionChange = () => {
      const editor = editorRef.current;
      const selection = window.getSelection();
      if (!editor || !selection || selection.rangeCount === 0) return;
      const range = selection.getRangeAt(0);
      if (editor.contains(range.commonAncestorContainer)) {
        savedRangeRef.current = range.cloneRange();
        refreshToolbar();
      }
    };
    document.addEventListener("selectionchange", onSelectionChange);
    return () => document.removeEventListener("selectionchange", onSelectionChange);
  }, [refreshToolbar]);

  useEffect(() => {
    if (!popover) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest(".rte-popover") || target?.closest(".rte-popover-trigger")) return;
      setPopover(null);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPopover(null);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [popover]);

  const togglePopover = (next: Exclude<Popover, null>) => {
    saveSelection();
    setPopover((current) => (current === next ? null : next));
    setLinkError("");
    setImageError("");
  };

  const isToolActive = (id: ToolId): boolean => {
    switch (id) {
      case "bold":
        return !!activeCommands.bold;
      case "italic":
        return !!activeCommands.italic;
      case "underline":
        return !!activeCommands.underline;
      case "strike":
        return !!activeCommands.strikeThrough;
      case "ul":
        return !!activeCommands.insertUnorderedList;
      case "ol":
        return !!activeCommands.insertOrderedList;
      case "alignLeft":
        return !!activeCommands.justifyLeft;
      case "alignCenter":
        return !!activeCommands.justifyCenter;
      case "alignRight":
        return !!activeCommands.justifyRight;
      case "superscript":
        return !!activeCommands.superscript;
      case "subscript":
        return !!activeCommands.subscript;
      case "h1":
        return activeBlock === "h1";
      case "h2":
        return activeBlock === "h2";
      case "h3":
        return activeBlock === "h3";
      case "paragraph":
        return !activeBlock || activeBlock === "p" || activeBlock === "div";
      case "codeBlock":
        return activeBlock === "pre";
      case "blockquote":
        return activeBlock === "blockquote";
      case "color":
      case "highlight":
      case "link":
      case "image":
        return popover === id;
      default:
        return false;
    }
  };

  const runTool = (id: ToolId) => {
    switch (id) {
      case "undo":
        runCommand("undo");
        break;
      case "redo":
        runCommand("redo");
        break;
      case "bold":
      case "italic":
      case "underline":
      case "strike":
      case "superscript":
      case "subscript":
        runCommand(
          id === "strike"
            ? "strikeThrough"
            : id === "superscript"
              ? "superscript"
              : id === "subscript"
                ? "subscript"
                : id
        );
        break;
      case "ul":
        runCommand("insertUnorderedList");
        break;
      case "ol":
        runCommand("insertOrderedList");
        break;
      case "alignLeft":
        runCommand("justifyLeft");
        break;
      case "alignCenter":
        runCommand("justifyCenter");
        break;
      case "alignRight":
        runCommand("justifyRight");
        break;
      case "h1":
        setBlock("h1");
        break;
      case "h2":
        setBlock("h2");
        break;
      case "h3":
        setBlock("h3");
        break;
      case "paragraph":
        setBlock("p");
        break;
      case "codeBlock":
        setBlock("pre");
        break;
      case "blockquote":
        setBlock("blockquote");
        break;
      case "clear":
        runCommand("removeFormat");
        setBlock("p");
        break;
      case "color":
      case "highlight":
      case "link":
      case "image":
        togglePopover(id);
        break;
    }
  };

  const applyColor = (color: string) => {
    runCommand(popover === "highlight" ? "hiliteColor" : "foreColor", color);
    setPopover(null);
  };

  const applyLink = () => {
    const href = normalizeLink(linkValue);
    if (!href) {
      setLinkError(t("Enter a valid link."));
      return;
    }
    const saved = savedRangeRef.current;
    if (saved && !saved.collapsed) {
      runCommand("createLink", href);
    } else {
      insertHtml(
        `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(href)}</a>`
      );
    }
    setPopover(null);
    setLinkValue("");
    setLinkError("");
  };

  const applyImage = () => {
    const src = normalizeImage(imageValue);
    if (!src) {
      setImageError(t("Enter a valid image URL."));
      return;
    }
    insertHtml(`<img src="${escapeHtml(src)}" alt="" />`);
    setPopover(null);
    setImageValue("");
    setImageError("");
  };

  const handleBeforeInput = (event: FormEvent<HTMLDivElement>) => {
    if (!limit) return;
    const native = event.nativeEvent as InputEvent;
    if (native.inputType !== "insertText" || !native.data) return;
    const editor = editorRef.current;
    if (!editor) return;
    const current = htmlToText(editor.innerHTML).length;
    const selected = window.getSelection()?.toString().length || 0;
    if (current - selected + native.data.length > limit) {
      event.preventDefault();
      setLimitHit(true);
    }
  };

  const handlePaste = (event: React.ClipboardEvent<HTMLDivElement>) => {
    const text = event.clipboardData.getData("text/plain");
    if (!text) return;
    event.preventDefault();
    const editor = editorRef.current;
    if (!editor) return;
    const current = htmlToText(editor.innerHTML).length;
    const selected = window.getSelection()?.toString().length || 0;
    const remaining = limit ? Math.max(0, limit - (current - selected)) : text.length;
    const inserted = text.slice(0, remaining);
    if (!inserted) {
      setLimitHit(true);
      return;
    }
    restoreSelection();
    try {
      document.execCommand("insertText", false, inserted);
    } catch {
      return;
    }
    setLimitHit(inserted.length < text.length);
    emitChange();
    refreshToolbar();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const mod = event.metaKey || event.ctrlKey;
    if (!mod) return;
    const key = event.key.toLowerCase();
    if (key === "b") {
      event.preventDefault();
      runCommand("bold");
    } else if (key === "i") {
      event.preventDefault();
      runCommand("italic");
    } else if (key === "u") {
      event.preventDefault();
      runCommand("underline");
    } else if (key === "k") {
      event.preventDefault();
      togglePopover("link");
    } else if (key === "y" || (key === "z" && event.shiftKey)) {
      event.preventDefault();
      runCommand("redo");
    }
  };

  if (readOnly) {
    return (
      <div
        className={cn("rich-text-content", className)}
        dangerouslySetInnerHTML={{ __html: value || "" }}
      />
    );
  }

  const renderPopover = (id: Exclude<Popover, null>) => {
    if (id === "color" || id === "highlight") {
      const colors = id === "highlight" ? HIGHLIGHT_COLORS : TEXT_COLORS;
      return (
        <div
          className="rte-popover color-picker"
          role="dialog"
          aria-label={id === "highlight" ? t("Highlight color") : t("Text color")}
        >
          <div className="rte-popover-heading">
            {id === "highlight" ? t("Highlight color") : t("Text color")}
          </div>
          <div className="color-grid">
            {colors.map((color) => (
              <button
                key={color}
                type="button"
                className={cn("color-swatch", color === "transparent" && "is-transparent")}
                style={color === "transparent" ? undefined : { backgroundColor: color }}
                title={color === "transparent" ? t("No highlight") : color}
                aria-label={color === "transparent" ? t("No highlight") : color}
                onMouseDown={(event) => {
                  event.preventDefault();
                  saveSelection();
                }}
                onClick={() => applyColor(color)}
              />
            ))}
          </div>
        </div>
      );
    }

    if (id === "link") {
      return (
        <div className="rte-popover rte-url-popover" role="dialog" aria-label={t("Insert link")}>
          <label className="rte-popover-label" htmlFor="rte-link-input">
            {t("Link URL")}
          </label>
          <input
            id="rte-link-input"
            className="rte-popover-input"
            value={linkValue}
            onChange={(event) => {
              setLinkValue(event.target.value);
              setLinkError("");
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                applyLink();
              }
            }}
            placeholder="https://example.com"
            autoFocus
            inputMode="url"
          />
          {linkError && <span className="rte-popover-error">{linkError}</span>}
          <div className="rte-popover-actions">
            <button
              type="button"
              className="rte-popover-button secondary"
              onClick={() => setPopover(null)}
            >
              {t("Cancel")}
            </button>
            <button
              type="button"
              className="rte-popover-button"
              onMouseDown={(event) => event.preventDefault()}
              onClick={applyLink}
            >
              {t("Add link")}
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="rte-popover rte-url-popover" role="dialog" aria-label={t("Insert image")}>
        <label className="rte-popover-label" htmlFor="rte-image-input">
          {t("Image URL")}
        </label>
        <input
          id="rte-image-input"
          className="rte-popover-input"
          value={imageValue}
          onChange={(event) => {
            setImageValue(event.target.value);
            setImageError("");
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              applyImage();
            }
          }}
          placeholder="https://example.com/photo.jpg"
          autoFocus
          inputMode="url"
        />
        {imageError && <span className="rte-popover-error">{imageError}</span>}
        <div className="rte-popover-actions">
          <button
            type="button"
            className="rte-popover-button secondary"
            onClick={() => setPopover(null)}
          >
            {t("Cancel")}
          </button>
          <button
            type="button"
            className="rte-popover-button"
            onMouseDown={(event) => event.preventDefault()}
            onClick={applyImage}
          >
            {t("Add image")}
          </button>
        </div>
      </div>
    );
  };

  const renderTool = (tool: Tool) => {
    const active = isToolActive(tool.id);
    const hasPopover = tool.id === "color" || tool.id === "highlight" || tool.id === "link" || tool.id === "image";

    if (!hasPopover) {
      return (
        <button
          key={tool.id}
          type="button"
          className={cn("toolbar-btn", active && "active")}
          onMouseDown={(event) => {
            // Capture the selection before the click can clear it. Without
            // this, link/image/format commands applied from the toolbar lose
            // the highlighted range and land at the start of the editor.
            event.preventDefault();
            saveSelection();
          }}
          onClick={() => runTool(tool.id)}
          title={t(tool.label)}
          aria-label={t(tool.label)}
          aria-pressed={active}
          disabled={disabled}
        >
          {tool.icon}
        </button>
      );
    }

    return (
      <div className="rte-popover-wrap" key={tool.id}>
        <button
          type="button"
          className={cn("toolbar-btn rte-popover-trigger", active && "active")}
          onMouseDown={(event) => {
            event.preventDefault();
            saveSelection();
          }}
          onClick={() => runTool(tool.id)}
          title={t(tool.label)}
          aria-label={t(tool.label)}
          aria-haspopup="dialog"
          aria-expanded={popover === tool.id}
          disabled={disabled}
        >
          {tool.icon}
        </button>
        {popover === tool.id && renderPopover(tool.id)}
      </div>
    );
  };

  return (
    <div className={cn("rich-text-editor", disabled && "is-disabled", className)}>
      <div className="toolbar" role="toolbar" aria-label={t("Text formatting")}>
        {TOOL_GROUPS.map((group, groupIndex) => (
          <div className="toolbar-group" key={groupIndex}>
            {group.map(renderTool)}
            {groupIndex < TOOL_GROUPS.length - 1 && <span className="toolbar-sep" aria-hidden="true" />}
          </div>
        ))}
        {limit > 0 && (
          <span
            className={cn(
              "toolbar-count",
              charCount >= limit * 0.9 && "is-near",
              charCount >= limit && "is-full"
            )}
            title={t("Character count")}
          >
            {countLabel}
          </span>
        )}
      </div>
      <div
        ref={editorRef}
        className="editor"
        contentEditable={!disabled}
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-label={placeholder || t("Rich text editor")}
        data-placeholder={placeholder || t("Write something…")}
        data-empty={isEmpty ? "true" : "false"}
        onInput={emitChange}
        onBeforeInput={handleBeforeInput}
        onPaste={handlePaste}
        onKeyDown={handleKeyDown}
        onKeyUp={refreshToolbar}
        onMouseUp={refreshToolbar}
        onFocus={saveSelection}
        onBlur={saveSelection}
      />
      {limitHit && <p className="rte-limit-note">{t("Character limit reached.")}</p>}
    </div>
  );
}
