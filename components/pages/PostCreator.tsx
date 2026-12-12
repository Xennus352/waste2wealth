"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import toast from "react-hot-toast";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  BookOpen,
  Check,
  CheckCircle2,
  Eye,
  Globe2,
  ImagePlus,
  Leaf,
  Loader2,
  PenLine,
  Plus,
  Save,
  Send,
  Sparkles,
  Tag,
  Trash2,
  UploadCloud,
  X,
  Zap,
} from "lucide-react";
import { usePreferences } from "@/context/PreferencesContext";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { RichTextEditor } from "@/components/ui/RichTextEditor";
import { htmlHasText, htmlToText } from "@/lib/html";
import { cn } from "@/lib/utils";
import {
  POST_MATERIALS,
  POST_MAX_CHARS,
  POST_MAX_IMAGE_BYTES,
  POST_MAX_IMAGES,
} from "@/lib/post-rules";

type Media = { file: File; preview: string };

const MAX_IMAGES = POST_MAX_IMAGES;
const MAX_FILE_BYTES = POST_MAX_IMAGE_BYTES;
const ACCEPTED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
];
const MATERIALS = POST_MATERIALS;

const MATERIAL_CO2: Record<string, number> = {
  Paper: 0.9,
  Plastic: 1.6,
  Wood: 2.1,
  Metal: 3.4,
  Glass: 1.2,
  Tire: 4.5,
  Other: 1.0,
};

function readFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      resolve(
        result.includes(",") ? result.slice(result.indexOf(",") + 1) : result
      );
    };
    reader.onerror = () =>
      reject(reader.error || new Error("Could not read image"));
    reader.readAsDataURL(file);
  });
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function escapeStepHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function getErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as
      | { message?: unknown; error?: unknown }
      | undefined;
    if (typeof data?.message === "string" && data.message) return data.message;
    if (typeof data?.error === "string" && data.error) return data.error;
    if (error.code === "ERR_NETWORK") {
      return "Network error. Check your connection and try again.";
    }
  }
  return error instanceof Error && error.message ? error.message : fallback;
}

export function PostCreator({
  authorName,
  mode = "create",
  variant = "page",
  postId,
  initialDescription = "",
  initialTags = [],
  initialImages = [],
  onClose,
  onPublished,
}: {
  authorName?: string;
  mode?: "create" | "edit";
  variant?: "page" | "modal";
  postId?: string;
  initialDescription?: string;
  initialTags?: string[];
  initialImages?: string[];
  onClose?: () => void;
  onPublished?: (postId?: string) => void;
}) {
  const { t, language, setLanguage, animations } = usePreferences();
  const router = useRouter();
  const isEdit = mode === "edit";
  const isModal = variant === "modal";
  const backHref = isEdit && postId ? `/post/${postId}` : "/";

  const [content, setContent] = useState(initialDescription);
  const [tags, setTags] = useState<string[]>(initialTags);
  const [existingImages, setExistingImages] = useState<string[]>(initialImages);
  const [media, setMedia] = useState<Media[]>([]);
  const [loading, setLoading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [activeTab, setActiveTab] = useState<"write" | "preview">("write");
  const [impactEnabled, setImpactEnabled] = useState(true);
  const [showDiyGuide, setShowDiyGuide] = useState(false);
  const [diySteps, setDiySteps] = useState<string[]>([""]);

  const totalImages = existingImages.length + media.length;
  const inputRef = useRef<HTMLInputElement>(null);
  const mediaRef = useRef(media);

  useEffect(() => {
    mediaRef.current = media;
  }, [media]);

  useEffect(
    () => () =>
      mediaRef.current.forEach((item) => URL.revokeObjectURL(item.preview)),
    []
  );

  const plainText = useMemo(() => htmlToText(content || "").trim(), [content]);
  const hasStory = useMemo(() => htmlHasText(content), [content]);
  const wordCount = useMemo(
    () => (plainText ? plainText.split(/\s+/).filter(Boolean).length : 0),
    [plainText]
  );
  const readMinutes = Math.max(1, Math.ceil(wordCount / 180));

  const filledDiySteps = useMemo(
    () => diySteps.map((s) => s.trim()).filter(Boolean),
    [diySteps]
  );

  const estimatedImpact = useMemo(() => {
    const baseCo2 =
      tags.length > 0
        ? tags.reduce((sum, tag) => sum + (MATERIAL_CO2[tag] ?? 1.0), 0)
        : 1.2;
    const bonus = (showDiyGuide && filledDiySteps.length > 0 ? 0.5 : 0) + totalImages * 0.25;
    const co2 = +(baseCo2 + bonus).toFixed(1);
    const wasteKg = +(co2 * 0.65).toFixed(1);
    return { co2, wasteKg };
  }, [tags, showDiyGuide, filledDiySteps.length, totalImages]);

  const previewHtml = useMemo(() => {
    let html = content || "";
    if (showDiyGuide && filledDiySteps.length > 0) {
      const stepsHtml = filledDiySteps
        .map(
          (step, idx) =>
            `<p><strong>${t("Step")} ${idx + 1}:</strong> ${escapeStepHtml(step)}</p>`
        )
        .join("");
      html += `<h3>${t("DIY Guide")}</h3>${stepsHtml}`;
    }
    return html;
  }, [content, showDiyGuide, filledDiySteps, t]);

  const openPicker = () => {
    if (!loading && totalImages < MAX_IMAGES) {
      inputRef.current?.click();
    }
  };

  const addFiles = (files: File[]) => {
    if (!files.length) return;
    if (files.length + totalImages > MAX_IMAGES) {
      toast.error(t("You can add up to 2 photos."));
      return;
    }
    for (const file of files) {
      if (!ACCEPTED_TYPES.includes(file.type)) {
        toast.error(t("Choose a JPG, PNG, WebP, GIF or AVIF image."));
        return;
      }
      if (file.size > MAX_FILE_BYTES) {
        toast.error(t("Each photo must be 2 MB or smaller."));
        return;
      }
    }
    const next = files.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));
    setMedia((current) => [...current, ...next]);
  };

  const removeMedia = (index: number) => {
    setMedia((current) => {
      const target = current[index];
      if (target) URL.revokeObjectURL(target.preview);
      return current.filter((_, itemIndex) => itemIndex !== index);
    });
  };

  const removeExistingImage = (url: string) => {
    setExistingImages((current) => current.filter((item) => item !== url));
  };

  const toggleTag = (tag: string) => {
    setTags((current) =>
      current.includes(tag)
        ? current.filter((item) => item !== tag)
        : [...current, tag]
    );
  };

  const addDiyStep = () => setDiySteps((current) => [...current, ""]);
  const removeDiyStep = (index: number) =>
    setDiySteps((current) => current.filter((_, i) => i !== index));
  const updateDiyStep = (index: number, value: string) =>
    setDiySteps((current) =>
      current.map((step, i) => (i === index ? value : step))
    );

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (loading) return;
    if (!htmlHasText(content)) {
      toast.error(t("Write something before publishing."));
      return;
    }

    setLoading(true);
    try {
      const images = await Promise.all(
        media.map(async (item) => ({
          fileName: item.file.name,
          fileData: await readFile(item.file),
        }))
      );

      const response = isEdit
        ? await axios.post("/api/update-post", {
            post_id: postId,
            description: previewHtml,
            tags,
            keepImages: existingImages,
            images,
          })
        : await axios.post("/api/create-post", {
            description: previewHtml,
            tags,
            images,
          });

      toast.success(t(isEdit ? "Post updated!" : "Post published!"));
      media.forEach((item) => URL.revokeObjectURL(item.preview));
      setMedia([]);
      if (!isEdit) {
        setContent("");
        setTags([]);
        setShowDiyGuide(false);
        setDiySteps([""]);
      }
      const id = response.data?.post?.id || postId;
      if (onPublished) {
        onPublished(id);
        router.refresh();
      } else {
        router.push(id ? `/post/${id}` : "/");
        router.refresh();
      }
    } catch (error) {
      toast.error(
        getErrorMessage(
          error,
          t(
            isEdit
              ? "Could not update your post. Please try again."
              : "Could not publish your post. Please try again."
          )
        )
      );
    } finally {
      setLoading(false);
    }
  };

  const displayName = authorName || t("You");
  const initial = displayName.trim().charAt(0).toUpperCase() || "?";

  return (
    <form
      className={cn("creator-studio", isModal && "is-modal")}
      onSubmit={handleSubmit}
      aria-label={t(isEdit ? "Edit post" : "Create a post")}
    >
      {/* Top Full-Width Studio Bar */}
      <header className="creator-topbar">
        <div className="creator-topbar-left">
          {isModal && onClose ? (
            <button
              type="button"
              onClick={onClose}
              className="creator-back-btn"
              aria-label={t("Close")}
            >
              <X size={16} />
              <span>{t("Close")}</span>
            </button>
          ) : (
            <Link href={backHref} className="creator-back-btn">
              <ArrowLeft size={16} />
              <span>{t(isEdit ? "Back to post" : "Back to community")}</span>
            </Link>
          )}
          <span className="creator-divider" aria-hidden="true" />
          <div className="creator-topbar-title">
            <h1>{t(isEdit ? "Edit post" : "Create post")}</h1>
            <span className="creator-public-badge">
              <Globe2 size={11} />
              {t("Public")}
            </span>
          </div>
        </div>

        {/* Center Mode Switch */}
        <div className="creator-mode-tabs" role="tablist" aria-label={t("Editor mode")}>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "write"}
            className={cn("creator-mode-tab", activeTab === "write" && "is-active")}
            onClick={() => setActiveTab("write")}
          >
            <PenLine size={14} />
            <span>{t("Write")}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "preview"}
            className={cn("creator-mode-tab", activeTab === "preview" && "is-active")}
            onClick={() => setActiveTab("preview")}
          >
            <Eye size={14} />
            <span>{t("Preview")}</span>
          </button>
        </div>

        {/* Right Controls & Primary Action */}
        <div className="creator-topbar-right">
          <button
            type="button"
            className="auth-lang-btn"
            onClick={() => setLanguage(language === "en" ? "my" : "en")}
            aria-label={t("Language")}
          >
            {language === "en" ? "EN" : "မြန်မာ"}
          </button>
          <ThemeSwitcher />
          {isModal && onClose ? (
            <button
              type="button"
              onClick={onClose}
              className="creator-cancel-btn"
              disabled={loading}
            >
              {t("Cancel")}
            </button>
          ) : (
            <Link href={backHref} className="creator-cancel-btn">
              {t("Cancel")}
            </Link>
          )}
          <button
            type="submit"
            className="creator-publish-btn"
            disabled={loading}
          >
            {loading ? (
              <Loader2 size={15} className="animate-spin" />
            ) : isEdit ? (
              <Save size={15} />
            ) : (
              <Send size={15} />
            )}
            <span>
              {loading
                ? t(isEdit ? "Saving…" : "Publishing…")
                : t(isEdit ? "Save changes" : "Publish post")}
            </span>
          </button>
        </div>
      </header>

      {/* Main Full-Width, Full-Height Split Workspace */}
      <div className="creator-workspace">
        {/* Left: Expansive Writing / Preview Canvas */}
        <section className="creator-canvas">
          <div className="creator-author-strip">
            <div className="creator-author-left">
              <span className="creator-avatar" aria-hidden="true">
                {initial}
              </span>
              <div>
                <strong className="creator-author-name">{displayName}</strong>
                <p className="creator-author-prompt">
                  {t("What did you make, fix, or reuse? Share the story…")}
                </p>
              </div>
            </div>
            <div className="creator-stats-pills">
              <span className="creator-stat-pill">
                {wordCount} {t(wordCount === 1 ? "word" : "words")}
              </span>
              <span className="creator-stat-pill">
                ~{readMinutes} {t("min read")}
              </span>
            </div>
          </div>

          {activeTab === "write" ? (
            <div className="creator-editor-stack">
              <div className="creator-editor-card">
                <RichTextEditor
                  value={content}
                  onChange={setContent}
                  placeholder={t(
                    "Tell your upcycling story — materials, process, tips, results…"
                  )}
                  maxLength={POST_MAX_CHARS}
                  disabled={loading}
                  className="creator-rte"
                />
              </div>

              {/* DIY Step-by-Step Guide Card */}
              <div className="creator-diy-card">
                <div className="creator-diy-head">
                  <div className="creator-diy-title">
                    <span className="creator-section-icon">
                      <BookOpen size={17} />
                    </span>
                    <div>
                      <h2>{t("DIY Step-by-Step Guide")}</h2>
                      <p>
                        {t(
                          "Add structured instructions so other makers can recreate your project"
                        )}
                      </p>
                    </div>
                  </div>
                  <label className="creator-switch" htmlFor="diy-toggle">
                    <input
                      type="checkbox"
                      id="diy-toggle"
                      checked={showDiyGuide}
                      onChange={(e) => setShowDiyGuide(e.target.checked)}
                      disabled={loading}
                    />
                    <span className="creator-switch-track" aria-hidden="true" />
                  </label>
                </div>

                <AnimatePresence initial={false}>
                  {showDiyGuide && (
                    <motion.div
                      className="creator-diy-body"
                      initial={animations ? { opacity: 0, height: 0 } : false}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={animations ? { opacity: 0, height: 0 } : undefined}
                      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <div className="creator-diy-list">
                        {diySteps.map((step, index) => (
                          <div key={index} className="creator-step-row">
                            <span className="creator-step-num">{index + 1}</span>
                            <textarea
                              value={step}
                              onChange={(e) =>
                                updateDiyStep(index, e.target.value)
                              }
                              placeholder={t("Describe this step clearly…")}
                              rows={2}
                              disabled={loading}
                              aria-label={`${t("Step")} ${index + 1}`}
                            />
                            {diySteps.length > 1 && (
                              <button
                                type="button"
                                className="creator-step-del"
                                onClick={() => removeDiyStep(index)}
                                disabled={loading}
                                aria-label={`${t("Remove step")} ${index + 1}`}
                              >
                                <Trash2 size={14} />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                      <button
                        type="button"
                        className="creator-add-step-btn"
                        onClick={addDiyStep}
                        disabled={loading}
                      >
                        <Plus size={15} />
                        <span>{t("Add step")}</span>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          ) : (
            <div className="creator-preview-card">
              <div className="creator-preview-banner">
                <Sparkles size={14} />
                <span>{t("Live Community Preview")}</span>
              </div>

              <div className="creator-preview-author">
                <span className="creator-avatar">{initial}</span>
                <div>
                  <strong>{displayName}</strong>
                  <span>{t("Just now")} · {t("Public")}</span>
                </div>
              </div>

              {hasStory ? (
                <div
                  className="rich-text-content creator-preview-prose"
                  dangerouslySetInnerHTML={{ __html: previewHtml }}
                />
              ) : (
                <p className="creator-preview-empty">
                  {t("Start writing in the editor to see your live preview here.")}
                </p>
              )}

              {totalImages > 0 && (
                <div className="creator-preview-gallery">
                  {existingImages.map((url, idx) => (
                    <img key={`prev-ex-${idx}`} src={url} alt="" />
                  ))}
                  {media.map((item, idx) => (
                    <img key={`prev-new-${idx}`} src={item.preview} alt="" />
                  ))}
                </div>
              )}

              {tags.length > 0 && (
                <div className="creator-preview-tags">
                  {tags.map((tag) => (
                    <span key={tag} className="creator-preview-tag">
                      #{t(tag)}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>

        {/* Right: Media, Materials, Impact & Readiness Inspector */}
        <aside className="creator-inspector">
          {/* Media Gallery Card */}
          <div
            className={cn(
              "creator-panel creator-media-panel",
              dragging && "is-dragging"
            )}
            onDragOver={(event) => {
              event.preventDefault();
              if (!loading && totalImages < MAX_IMAGES) setDragging(true);
            }}
            onDragLeave={(event) => {
              event.preventDefault();
              setDragging(false);
            }}
            onDrop={(event) => {
              event.preventDefault();
              setDragging(false);
              if (!loading) addFiles(Array.from(event.dataTransfer.files));
            }}
          >
            <div className="creator-panel-head">
              <h3>
                <ImagePlus size={16} />
                <span>{t("Photos & Media")}</span>
              </h3>
              <span className="creator-count-pill">
                {totalImages}/{MAX_IMAGES}
              </span>
            </div>

            <input
              ref={inputRef}
              type="file"
              accept={ACCEPTED_TYPES.join(",")}
              multiple
              hidden
              onChange={(event) => {
                addFiles(Array.from(event.target.files || []));
                event.target.value = "";
              }}
            />

            {totalImages < MAX_IMAGES && (
              <button
                type="button"
                className="creator-dropzone"
                onClick={openPicker}
                disabled={loading}
              >
                <span className="creator-dropzone-icon">
                  <UploadCloud size={22} />
                </span>
                <strong>
                  {totalImages === 0
                    ? t("Drag photos here or click to browse")
                    : t("Add one more photo")}
                </strong>
                <span>{t("JPG, PNG, WebP, GIF, AVIF • Up to 2 MB each")}</span>
              </button>
            )}

            {totalImages > 0 && (
              <div
                className="creator-media-grid"
                role="list"
                aria-label={t("Photo previews")}
              >
                {existingImages.map((url, index) => (
                  <div
                    key={`${url}-${index}`}
                    className="creator-media-tile"
                    role="listitem"
                  >
                    <img
                      src={url}
                      alt={`${t("Selected photo")} ${index + 1}`}
                      loading="lazy"
                    />
                    {index === 0 && (
                      <span className="creator-media-badge">{t("Cover")}</span>
                    )}
                    <button
                      type="button"
                      className="creator-media-remove"
                      onClick={() => removeExistingImage(url)}
                      aria-label={t("Remove image")}
                      disabled={loading}
                    >
                      <X size={13} />
                    </button>
                  </div>
                ))}
                {media.map((item, index) => (
                  <div
                    key={item.preview}
                    className="creator-media-tile"
                    role="listitem"
                  >
                    <img
                      src={item.preview}
                      alt={`${t("Selected photo")} ${existingImages.length + index + 1}`}
                    />
                    {existingImages.length === 0 && index === 0 && (
                      <span className="creator-media-badge">{t("Cover")}</span>
                    )}
                    <span className="creator-media-size">
                      {formatBytes(item.file.size)}
                    </span>
                    <button
                      type="button"
                      className="creator-media-remove"
                      onClick={() => removeMedia(index)}
                      aria-label={t("Remove image")}
                      disabled={loading}
                    >
                      <X size={13} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Material Tags Card */}
          <div className="creator-panel">
            <div className="creator-panel-head">
              <h3>
                <Tag size={16} />
                <span>{t("Materials")}</span>
              </h3>
              {tags.length > 0 && (
                <span className="creator-count-pill is-accent">
                  {tags.length} {t("selected")}
                </span>
              )}
            </div>
            <p className="creator-panel-desc">
              {t("Tag the materials you reused so others can discover your build.")}
            </p>
            <div
              className="creator-tags-grid"
              role="group"
              aria-label={t("Material tags")}
            >
              {MATERIALS.map((tag) => {
                const selected = tags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    className={cn("creator-tag-chip", selected && "is-selected")}
                    aria-pressed={selected}
                    onClick={() => toggleTag(tag)}
                    disabled={loading}
                  >
                    <span>#{t(tag)}</span>
                    {selected && <Check size={13} aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive Eco-Impact Card */}
          <div className="creator-panel creator-impact-panel">
            <div className="creator-panel-head">
              <h3>
                <Zap size={16} />
                <span>{t("Impact Tracker")}</span>
              </h3>
              <label className="creator-switch" htmlFor="impact-toggle">
                <input
                  type="checkbox"
                  id="impact-toggle"
                  checked={impactEnabled}
                  onChange={(e) => setImpactEnabled(e.target.checked)}
                  disabled={loading}
                />
                <span className="creator-switch-track" aria-hidden="true" />
              </label>
            </div>
            <p className="creator-panel-desc">
              {t("Estimate CO₂ saved and waste diverted by this upcycling build.")}
            </p>
            {impactEnabled && (
              <div className="creator-impact-metrics">
                <div className="creator-impact-metric">
                  <Leaf size={15} />
                  <strong>{estimatedImpact.co2} kg</strong>
                  <span>{t("Est. CO₂ saved")}</span>
                </div>
                <div className="creator-impact-metric">
                  <Sparkles size={15} />
                  <strong>{estimatedImpact.wasteKg} kg</strong>
                  <span>{t("Waste diverted")}</span>
                </div>
              </div>
            )}
          </div>

          {/* Publish Readiness Checklist */}
          <div className="creator-panel creator-checklist-panel">
            <div className="creator-panel-head">
              <h3>
                <CheckCircle2 size={16} />
                <span>{t("Publish checklist")}</span>
              </h3>
            </div>
            <ul className="creator-checklist">
              <li className={cn(hasStory && "is-done")}>
                <span className="creator-check-dot">
                  {hasStory && <Check size={11} />}
                </span>
                <span>{t("Write your upcycling story")}</span>
              </li>
              <li className={cn(tags.length > 0 && "is-done")}>
                <span className="creator-check-dot">
                  {tags.length > 0 && <Check size={11} />}
                </span>
                <span>{t("Select materials (recommended)")}</span>
              </li>
              <li className={cn(totalImages > 0 && "is-done")}>
                <span className="creator-check-dot">
                  {totalImages > 0 && <Check size={11} />}
                </span>
                <span>{t("Add photos (optional)")}</span>
              </li>
            </ul>
          </div>
        </aside>
      </div>

      {/* Mobile Sticky Bottom Action Bar */}
      <footer className="creator-mobile-bar">
        {isModal && onClose ? (
          <button
            type="button"
            onClick={onClose}
            className="creator-cancel-btn"
            disabled={loading}
          >
            {t("Cancel")}
          </button>
        ) : (
          <Link href={backHref} className="creator-cancel-btn">
            {t("Cancel")}
          </Link>
        )}
        <button
          type="submit"
          className="creator-publish-btn"
          disabled={loading}
        >
          {loading ? (
            <Loader2 size={15} className="animate-spin" />
          ) : isEdit ? (
            <Save size={15} />
          ) : (
            <Send size={15} />
          )}
          <span>
            {loading
              ? t(isEdit ? "Saving…" : "Publishing…")
              : t(isEdit ? "Save changes" : "Publish post")}
          </span>
        </button>
      </footer>
    </form>
  );
}

export default PostCreator;
