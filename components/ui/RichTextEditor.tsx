"use client";

import { useRef, useState, useEffect, useCallback } from "react";
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Code,
  Type,
  List,
  ListOrdered,
  Quote,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Link,
  Image,
  Undo,
  Redo,
  Highlighter,
  Palette,
  Superscript,
  Subscript,
  Heading1,
  Heading2,
  Heading3,
  X,
} from "lucide-react";
import { usePreferences } from "@/context/PreferencesContext";
import { cn } from "@/lib/utils";

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  maxLength?: number;
  readOnly?: boolean;
}

const FORMAT_COMMANDS = {
  bold: "bold",
  italic: "italic",
  underline: "underline",
  strikethrough: "strikeThrough",
  code: "formatBlock",
  heading1: "formatBlock",
  heading2: "formatBlock",
  heading3: "formatBlock",
  blockquote: "formatBlock",
  insertUnorderedList: "insertUnorderedList",
  insertOrderedList: "insertOrderedList",
  justifyLeft: "justifyLeft",
  justifyCenter: "justifyCenter",
  justifyRight: "justifyRight",
  undo: "undo",
  redo: "redo",
  removeFormat: "removeFormat",
  superscript: "superscript",
  subscript: "subscript",
  createLink: "createLink",
  insertImage: "insertImage",
} as const;

const TOOLBAR_GROUPS = [
  ["undo", "redo"],
  ["heading1", "heading2", "heading3", "type"],
  ["bold", "italic", "underline", "strikethrough", "code", "superscript", "subscript"],
  ["textColor", "highlight"],
  ["insertUnorderedList", "insertOrderedList", "blockquote"],
  ["justifyLeft", "justifyCenter", "justifyRight"],
  ["createLink", "insertImage"],
  ["removeFormat"],
] as const;

const COMMAND_LABELS: Record<string, string> = {
  bold: "Bold",
  italic: "Italic",
  underline: "Underline",
  strikethrough: "Strikethrough",
  code: "Inline Code",
  heading1: "Heading 1",
  heading2: "Heading 2",
  heading3: "Heading 3",
  type: "Paragraph",
  blockquote: "Quote",
  insertUnorderedList: "Bullet List",
  insertOrderedList: "Numbered List",
  justifyLeft: "Align Left",
  justifyCenter: "Align Center",
  justifyRight: "Align Right",
  createLink: "Insert Link",
  insertImage: "Insert Image",
  undo: "Undo",
  redo: "Redo",
  removeFormat: "Clear Format",
  superscript: "Superscript",
  subscript: "Subscript",
};

const COMMAND_ICONS: Record<string, React.ReactNode> = {
  bold: <Bold size={16} />,
  italic: <Italic size={16} />,
  underline: <Underline size={16} />,
  strikethrough: <Strikethrough size={16} />,
  code: <Code size={16} />,
  heading1: <Heading1 size={16} />,
  heading2: <Heading2 size={16} />,
  heading3: <Heading3 size={16} />,
  type: <Type size={16} />,
  blockquote: <Quote size={16} />,
  insertUnorderedList: <List size={16} />,
  insertOrderedList: <ListOrdered size={16} />,
  justifyLeft: <AlignLeft size={16} />,
  justifyCenter: <AlignCenter size={16} />,
  justifyRight: <AlignRight size={16} />,
  createLink: <Link size={16} />,
  insertImage: <Image size={16} />,
  undo: <Undo size={16} />,
  redo: <Redo size={16} />,
  removeFormat: <X size={16} />,
  superscript: <Superscript size={16} />,
  subscript: <Subscript size={16} />,
  textColor: <Palette size={16} />,
  highlight: <Highlighter size={16} />,
};

export function RichTextEditor({
  value,
  onChange,
  placeholder = "Start writing...",
  disabled = false,
  className,
  maxLength = 10000,
  readOnly = false,
}: RichTextEditorProps) {
  const { t } = usePreferences();
  const editorRef = useRef<HTMLDivElement>(null);
  const [isFocused, setIsFocused] = useState(false);
  const [showLinkInput, setShowLinkInput] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [showImageInput, setShowImageInput] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [savedSelection, setSavedSelection] = useState<Range | null>(null);
  const [charCount, setCharCount] = useState(0);

  // Sync value to editor
  useEffect(() => {
    const editor = editorRef.current;
    if (!editor) return;
    if (editor.innerHTML !== value) {
      editor.innerHTML = value;
    }
  }, [value]);

  // Count characters (text only)
  useEffect(() => {
    const editor = editorRef.current;
    if (!editor) return;
    const text = editor.innerText || "";
    setCharCount(text.length);
  }, [value, isFocused]);

  const saveSelection = useCallback(() => {
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0) {
      setSavedSelection(selection.getRangeAt(0));
    }
  }, []);

  const restoreSelection = useCallback(() => {
    if (savedSelection) {
      const selection = window.getSelection();
      if (selection) {
        selection.removeAllRanges();
        selection.addRange(savedSelection);
      }
    }
  }, [savedSelection]);

  const execCommand = useCallback((command: string, value?: string) => {
    const editor = editorRef.current;
    if (!editor) return;

    editor.focus();
    restoreSelection();

    document.execCommand(command, false, value);
    editor.focus();

    // Trigger onChange
    const newValue = editor.innerHTML;
    onChange(newValue);
  }, [onChange, restoreSelection]);

  const handleInput = useCallback(() => {
    const editor = editorRef.current;
    if (!editor) return;
    const newValue = editor.innerHTML;
    onChange(newValue);
  }, [onChange]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    // Handle shortcuts
    if ((e.metaKey || e.ctrlKey) && !e.shiftKey) {
      switch (e.key.toLowerCase()) {
        case "b":
          e.preventDefault();
          execCommand("bold");
          break;
        case "i":
          e.preventDefault();
          execCommand("italic");
          break;
        case "u":
          e.preventDefault();
          execCommand("underline");
          break;
        case "z":
          e.preventDefault();
          execCommand("undo");
          break;
        case "y":
          e.preventDefault();
          execCommand("redo");
          break;
      }
    }
  }, [execCommand]);

  const handleLink = () => {
    saveSelection();
    setShowLinkInput(true);
  };

  const handleLinkConfirm = () => {
    if (linkUrl.trim()) {
      restoreSelection();
      execCommand("createLink", linkUrl);
    }
    setShowLinkInput(false);
    setLinkUrl("");
  };

  const handleImage = () => {
    saveSelection();
    setShowImageInput(true);
  };

  const handleImageConfirm = () => {
    if (imageUrl.trim()) {
      restoreSelection();
      execCommand("insertImage", imageUrl);
    }
    setShowImageInput(false);
    setImageUrl("");
  };

  const handleTextColor = (color: string) => {
    restoreSelection();
    document.execCommand("foreColor", false, color);
    const editor = editorRef.current;
    if (editor) onChange(editor.innerHTML);
  };

  const handleHighlight = (color: string) => {
    restoreSelection();
    document.execCommand("hiliteColor", false, color);
    const editor = editorRef.current;
    if (editor) onChange(editor.innerHTML);
  };

  const handleFormatBlock = (tag: string) => {
    execCommand("formatBlock", tag);
  };

  const isActive = (command: string) => {
    try {
      return document.queryCommandState(command);
    } catch {
      return false;
    }
  };

  const getActiveFormat = () => {
    const selection = window.getSelection();
    if (!selection || !selection.anchorNode) return null;
    let node: Node | null = selection.anchorNode;
    if (node.nodeType === Node.TEXT_NODE) node = node.parentElement;
    while (node && node !== editorRef.current) {
      if (node instanceof HTMLElement) {
        const tag = node.tagName.toLowerCase();
        if (["h1", "h2", "h3", "p", "blockquote", "pre"].includes(tag)) return tag;
      }
      node = node.parentElement;
    }
    return null;
  };

  const activeFormat = getActiveFormat();

  const colors = [
    "#10b981", "#34d399", "#a3e635", "#5eead4", // greens
    "#3b82f6", "#60a5fa", "#93c5fd", "#dbeafe", // blues
    "#f59e0b", "#fbbf24", "#fcd34d", "#fef3c7", // ambers
    "#ef4444", "#f87171", "#fca5a5", "#fee2e2", // reds
    "#8b5cf6", "#a78bfa", "#c4b5fd", "#ede9fe", // purples
    "#ec4899", "#f472b6", "#f9a8d4", "#fce7f3", // pinks
    "#000000", "#374151", "#6b7280", "#9ca3af", // grays
    "#ffffff",
  ];

  const highlightColors = [
    "#fef08a", "#fde047", "#facc15", // yellows
    "#bbf7d0", "#86efac", "#4ade80", // greens
    "#bfdbfe", "#93c5fd", "#60a5fa", // blues
    "#fbcfe8", "#f9a8d4", "#f472b6", // pinks
    "#fecaca", "#fca5a5", "#f87171", // reds
    "#ddd6fe", "#c4b5fd", "#a78bfa", // purples
    "#e5e7eb", "#d1d5db", "#9ca3af", // grays
    "transparent",
  ];

  if (readOnly) {
    return (
      <div
        className={cn(
          "prose prose-sm max-w-none p-4",
          "bg-white dark:bg-gray-900",
          "rounded-xl border border-line",
          className
        )}
        dangerouslySetInnerHTML={{ __html: value }}
      />
    );
  }

  return (
    <div className={cn("rich-text-editor", className)}>
      {/* Toolbar */}
      <div
        className={cn(
          "toolbar flex flex-wrap gap-1 p-2",
          "bg-white/80 dark:bg-gray-900/80",
          "backdrop-blur-sm",
          "border-b border-line",
          "rounded-t-xl",
          isFocused && "ring-2 ring-accent/30"
        )}
        role="toolbar"
        aria-label={t("Text formatting")}
      >
        {TOOLBAR_GROUPS.map((group, groupIndex) => (
          <div key={groupIndex} className="flex items-center gap-1">
            {group.map((cmd) => {
              const isFormatBlock = ["heading1", "heading2", "heading3", "type", "blockquote"].includes(cmd);
              const isActiveFormat = isFormatBlock ? activeFormat === cmd.replace("heading", "h").replace("type", "p") : isActive(cmd);

              if (cmd === "textColor" || cmd === "highlight") {
                const isTextColor = cmd === "textColor";
                const colorOptions = isTextColor ? colors : highlightColors;
                return (
                  <div key={cmd} className="relative inline-flex">
                    <button
                      type="button"
                      className={cn(
                        "toolbar-btn p-2 rounded-lg",
                        "hover:bg-gray-100 dark:hover:bg-gray-800",
                        "transition-colors",
                        disabled && "opacity-50 cursor-not-allowed",
                        isActiveFormat && "bg-accent/20 text-accent"
                      )}
                      onClick={() => {}}
                      disabled={disabled}
                      aria-label={t(COMMAND_LABELS[cmd] || cmd)}
                    >
                      {COMMAND_ICONS[cmd]}
                    </button>
                    <div className="color-picker absolute bottom-full left-0 mb-2 p-2 bg-white dark:bg-gray-900 border border-line rounded-xl shadow-lg grid grid-cols-8 gap-1 z-50">
                      {colorOptions.map((color) => (
                        <button
                          key={color}
                          type="button"
                          className="w-6 h-6 rounded border border-line hover:scale-110 transition-transform"
                          style={{ backgroundColor: color }}
                          onClick={() => isTextColor ? handleTextColor(color) : handleHighlight(color)}
                          disabled={disabled}
                          aria-label={color === "transparent" ? "Clear" : color}
                        />
                      ))}
                    </div>
                  </div>
                );
              }

              if (cmd === "createLink") {
                return (
                  <div key={cmd} className="relative">
                    <button
                      type="button"
                      className={cn(
                        "toolbar-btn p-2 rounded-lg",
                        "hover:bg-gray-100 dark:hover:bg-gray-800",
                        "transition-colors",
                        disabled && "opacity-50 cursor-not-allowed",
                        isActiveFormat && "bg-accent/20 text-accent"
                      )}
                      onClick={handleLink}
                      disabled={disabled}
                      aria-label={t(COMMAND_LABELS[cmd] || cmd)}
                    >
                      {COMMAND_ICONS[cmd]}
                    </button>
                    {showLinkInput && (
                      <div className="link-input absolute bottom-full left-0 mb-2 flex gap-2 p-2 bg-white dark:bg-gray-900 border border-line rounded-xl shadow-lg z-50 w-80">
                        <input
                          type="url"
                          value={linkUrl}
                          onChange={(e) => setLinkUrl(e.target.value)}
                          placeholder="https://example.com"
                          className="flex-1 input text-sm"
                          autoFocus
                          onKeyDown={(e) => e.key === "Enter" && handleLinkConfirm()}
                          disabled={disabled}
                        />
                        <button type="button" className="btn btn-primary btn-sm" onClick={handleLinkConfirm} disabled={disabled}>{t("Insert")}</button>
                        <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setShowLinkInput(false); setLinkUrl(""); }} disabled={disabled}><X size={16} /></button>
                      </div>
                    )}
                  </div>
                );
              }

              if (cmd === "insertImage") {
                return (
                  <div key={cmd} className="relative">
                    <button
                      type="button"
                      className={cn(
                        "toolbar-btn p-2 rounded-lg",
                        "hover:bg-gray-100 dark:hover:bg-gray-800",
                        "transition-colors",
                        disabled && "opacity-50 cursor-not-allowed"
                      )}
                      onClick={handleImage}
                      disabled={disabled}
                      aria-label={t(COMMAND_LABELS[cmd] || cmd)}
                    >
                      {COMMAND_ICONS[cmd]}
                    </button>
                    {showImageInput && (
                      <div className="image-input absolute bottom-full left-0 mb-2 flex gap-2 p-2 bg-white dark:bg-gray-900 border border-line rounded-xl shadow-lg z-50 w-80">
                        <input
                          type="url"
                          value={imageUrl}
                          onChange={(e) => setImageUrl(e.target.value)}
                          placeholder="https://example.com/image.jpg"
                          className="flex-1 input text-sm"
                          autoFocus
                          onKeyDown={(e) => e.key === "Enter" && handleImageConfirm()}
                          disabled={disabled}
                        />
                        <button type="button" className="btn btn-primary btn-sm" onClick={handleImageConfirm} disabled={disabled}>{t("Insert")}</button>
                        <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setShowImageInput(false); setImageUrl(""); }} disabled={disabled}><X size={16} /></button>
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <button
                  key={cmd}
                  type="button"
                  className={cn(
                    "toolbar-btn p-2 rounded-lg",
                    "hover:bg-gray-100 dark:hover:bg-gray-800",
                    "transition-colors",
                    disabled && "opacity-50 cursor-not-allowed",
                    isActiveFormat && "bg-accent/20 text-accent"
                  )}
                  onClick={() => {
                    if (isFormatBlock) {
                      const tag = cmd.replace("heading", "h").replace("type", "p");
                      handleFormatBlock(tag);
                    } else {
                      execCommand(cmd);
                    }
                  }}
                  disabled={disabled}
                  aria-label={t(COMMAND_LABELS[cmd] || cmd)}
                  aria-pressed={isActiveFormat}
                >
                  {COMMAND_ICONS[cmd]}
                </button>
              );
            })}
            {groupIndex < TOOLBAR_GROUPS.length - 1 && (
              <div className="w-px h-6 bg-line mx-1" aria-hidden="true" />
            )}
          </div>
        ))}
        <div className="flex-1" />
        <span className="text-xs text-ink-muted px-2 flex items-center">
          {charCount}/{maxLength}
        </span>
      </div>

      {/* Editor */}
      <div
        ref={editorRef}
        className={cn(
          "editor min-h-[150px] max-h-[400px] overflow-y-auto p-4",
          "bg-white dark:bg-gray-900",
          "rounded-b-xl",
          "border border-line border-t-0",
          "focus:outline-none focus:ring-2 focus:ring-accent/30",
          disabled && "opacity-60",
          readOnly && "pointer-events-none"
        )}
        contentEditable={!disabled && !readOnly}
        onInput={handleInput}
        onKeyDown={handleKeyDown}
        onFocus={() => setIsFocused(true)}
        onBlur={() => { setIsFocused(false); saveSelection(); }}
        data-placeholder={placeholder}
        spellCheck={true}
        role="textbox"
        aria-multiline="true"
        aria-label={placeholder}
      />

      <style jsx>{`
        .rich-text-editor .editor:empty:before {
          content: attr(data-placeholder);
          color: var(--ink-subtle);
          pointer-events: none;
        }
        .rich-text-editor .toolbar-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 32px;
          height: 32px;
          color: var(--ink);
        }
        .rich-text-editor .color-picker button {
          border: 2px solid transparent;
        }
        .rich-text-editor .color-picker button:hover {
          transform: scale(1.15);
          border-color: var(--accent);
        }
        .rich-text-editor .editor {
          line-height: 1.7;
        }
        .rich-text-editor .editor h1 { font-size: 2rem; font-weight: 700; margin: 1rem 0 0.5rem; }
        .rich-text-editor .editor h2 { font-size: 1.5rem; font-weight: 600; margin: 1rem 0 0.5rem; }
        .rich-text-editor .editor h3 { font-size: 1.25rem; font-weight: 600; margin: 1rem 0 0.5rem; }
        .rich-text-editor .editor p { margin: 0.5rem 0; }
        .rich-text-editor .editor blockquote {
          border-left: 3px solid var(--accent);
          padding-left: 1rem;
          margin: 1rem 0;
          font-style: italic;
          color: var(--ink-muted);
          background: var(--accent-light);
          border-radius: 0 8px 8px 0;
        }
        .rich-text-editor .editor ul,
        .rich-text-editor .editor ol {
          margin: 0.5rem 0;
          padding-left: 1.5rem;
        }
        .rich-text-editor .editor li { margin: 0.25rem 0; }
        .rich-text-editor .editor code {
          background: var(--gray-100);
          padding: 0.125rem 0.375rem;
          border-radius: 4px;
          font-family: monospace;
          font-size: 0.9em;
        }
        .rich-text-editor .editor pre {
          background: var(--gray-900);
          color: var(--gray-100);
          padding: 1rem;
          border-radius: 8px;
          overflow-x: auto;
          margin: 1rem 0;
        }
        .rich-text-editor .editor pre code {
          background: transparent;
          padding: 0;
          color: inherit;
        }
        .rich-text-editor .editor a {
          color: var(--accent);
          text-decoration: underline;
        }
        .rich-text-editor .editor img {
          max-width: 100%;
          height: auto;
          border-radius: 8px;
          margin: 0.5rem 0;
        }
        .rich-text-editor .editor mark {
          padding: 0.125rem 0.25rem;
          border-radius: 2px;
        }
      `}</style>
    </div>
  );
}

export default RichTextEditor;