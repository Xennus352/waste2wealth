"use client";

import { Globe2, ImagePlus, Loader2, Save, Send, X, Tag, Zap, BookOpen } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { usePreferences } from "@/context/PreferencesContext";
import { RichTextEditor } from "@/components/ui/RichTextEditor";
import Stack from "@/components/ui/Stack";
import { htmlHasText } from "@/lib/html";
import { cn } from "@/lib/utils";
import {
  POST_MATERIALS,
  POST_MAX_IMAGE_BYTES,
  POST_MAX_IMAGES,
  POST_MAX_CHARS,
} from "@/lib/post-rules";

type Media = { file: File; preview: string };

const MAX_IMAGES = POST_MAX_IMAGES;
const MAX_FILE_BYTES = POST_MAX_IMAGE_BYTES;
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"];
const MATERIALS = POST_MATERIALS;

function readFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      resolve(result.includes(",") ? result.slice(result.indexOf(",") + 1) : result);
    };
    reader.onerror = () => reject(reader.error || new Error("Could not read image"));
    reader.readAsDataURL(file);
  });
}

function getErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: unknown; error?: unknown } | undefined;
    if (typeof data?.message === "string" && data.message) return data.message;
    if (typeof data?.error === "string" && data.error) return data.error;
    if (error.code === "ERR_NETWORK") return "Network error. Check your connection and try again.";
  }
  return error instanceof Error && error.message ? error.message : fallback;
}

export function PostCreator({
  authorName,
  mode = "create",
  postId,
  initialDescription = "",
  initialTags = [],
  initialImages = [],
}: {
  authorName?: string;
  mode?: "create" | "edit";
  postId?: string;
  initialDescription?: string;
  initialTags?: string[];
  initialImages?: string[];
}) {
  const { t } = usePreferences();
  const router = useRouter();
  const isEdit = mode === "edit";

  const [content, setContent] = useState(initialDescription);
  const [tags, setTags] = useState<string[]>(initialTags);
  const [existingImages, setExistingImages] = useState<string[]>(initialImages);
  const [media, setMedia] = useState<Media[]>([]);
  const [loading, setLoading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [showDiyGuide, setShowDiyGuide] = useState(false);
  const [diySteps, setDiySteps] = useState<string[]>([""]);
  const totalImages = existingImages.length + media.length;

  const inputRef = useRef<HTMLInputElement>(null);
  const mediaRef = useRef(media);
  useEffect(() => {
    mediaRef.current = media;
  }, [media]);
  useEffect(
    () => () => mediaRef.current.forEach((item) => URL.revokeObjectURL(item.preview)),
    []
  );

  const openPicker = () => inputRef.current?.click();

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
    const next = files.map((file) => ({ file, preview: URL.createObjectURL(file) }));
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
      current.includes(tag) ? current.filter((item) => item !== tag) : [...current, tag]
    );
  };

  const addDiyStep = () => setDiySteps((current) => [...current, ""]);
  const removeDiyStep = (index: number) => setDiySteps((current) => current.filter((_, i) => i !== index));
  const updateDiyStep = (index: number, value: string) =>
    setDiySteps((current) => current.map((step, i) => (i === index ? value : step)));

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (loading) return;
    if (!htmlHasText(content)) {
      toast.error(t("Write something before publishing."));
      return;
    }

    // Prepare DIY guide content if enabled
    let finalContent = content;
    if (showDiyGuide && diySteps.some((s) => s.trim())) {
      const stepsHtml = diySteps
        .filter((s) => s.trim())
        .map((s, i) => `<p><strong>${t("Step")} ${i + 1}:</strong> ${s.trim()}</p>`)
        .join("");
      finalContent = content + `<h3>${t("DIY Guide")}</h3>${stepsHtml}`;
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
            description: finalContent,
            tags,
            keepImages: existingImages,
            images,
          })
        : await axios.post("/api/create-post", {
            description: finalContent,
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
      router.push(id ? `/post/${id}` : "/");
      router.refresh();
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

  const initial = (authorName || t("You")).trim().charAt(0).toUpperCase() || "?";

  return (
    <form
      className={cn("panel post-composer create-post-form create-post-form-fullscreen", !isEdit && "create-new")}
      onSubmit={handleSubmit}
      aria-label={t(isEdit ? "Edit post" : "Create a post")}
    >
      {/* Zone 1: Header & Audience */}
      <header className="create-post-header-zone">
        <div className="create-post-author-row">
          <div className="create-post-avatar" aria-hidden="true">
            {initial}
          </div>
          <div className="create-post-author-info">
            <strong>{authorName || t("You")}</strong>
            <div className="create-post-audience-row">
              <span className="create-post-audience-pill" aria-label={t("Public post")}>
                <Globe2 size={11} />
                {t("Public")}
              </span>
              <span className="create-post-prompt">
                {t("What did you make, fix, or reuse? Share the story…")}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Zone 2: Story Editor */}
      <section className="create-post-editor-zone">
        <RichTextEditor
          value={content}
          onChange={setContent}
          placeholder={t("Tell your upcycling story — materials, process, tips, results…")}
          maxLength={POST_MAX_CHARS}
          disabled={loading}
        />
      </section>

      {/* Zone 3: Media Uploader */}
      <section
        className={cn("create-post-media-zone", dragging && "is-dragging")}
        onDragOver={(event) => {
          event.preventDefault();
          if (!loading) setDragging(true);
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
        <div className="create-post-media-header">
          <h3 className="create-post-zone-title">
            <ImagePlus size={16} /> {t("Photos & Media")}
          </h3>
          <span className="create-post-media-count">{totalImages}/{MAX_IMAGES}</span>
        </div>

        <div className="create-post-dropzone" onClick={openPicker}>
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
          {totalImages === 0 ? (
            <div className="create-post-dropzone-empty">
              <ImagePlus size={28} />
              <p>{t("Drag photos here or click to browse")}</p>
              <span className="create-post-dropzone-hint">
                {t("JPG, PNG, WebP, GIF, AVIF • Up to 2 MB each")}
              </span>
            </div>
          ) : (
            <div className="create-post-dropzone-filled">
              <ImagePlus size={20} />
              <p>{t("Add more photos")}</p>
              <span className="create-post-dropzone-hint">
                {t("Add more photos")} {totalImages}/{MAX_IMAGES}
              </span>
            </div>
          )}
        </div>

        {totalImages > 0 && (
          <div className="create-post-previews" role="list" aria-label={t("Photo previews")}>
            <Stack
              layout="fan"
              sendToBackOnClick
              cards={[
                ...existingImages.map((url, index) => ({
                  key: `${url}-${index}`,
                  src: url,
                  alt: `${t("Selected photo")} ${index + 1}`,
                  remove: () => removeExistingImage(url),
                })),
                ...media.map((item, index) => ({
                  key: item.preview,
                  src: item.preview,
                  alt: `${t("Selected photo")} ${existingImages.length + index + 1}`,
                  remove: () => removeMedia(index),
                })),
              ].map((photo) => (
                <div className="create-post-preview-card" key={photo.key} role="listitem">
                  <img src={photo.src} alt={photo.alt} draggable={false} loading="lazy" />
                  <button
                    type="button"
                    className="create-post-preview-remove"
                    onPointerDown={(event) => event.stopPropagation()}
                    onClick={(event) => {
                      event.stopPropagation();
                      photo.remove();
                    }}
                    aria-label={t("Remove image")}
                    disabled={loading}
                  >
                    <X size={13} />
                  </button>
                </div>
              ))}
            />
            {totalImages < MAX_IMAGES && (
              <button
                type="button"
                className="create-post-add-tile"
                onClick={openPicker}
                disabled={loading}
                aria-label={t("Add another photo")}
              >
                <ImagePlus size={18} />
                <span>{t("Add another")}</span>
              </button>
            )}
          </div>
        )}
      </section>

      {/* Zone 4: Upcycling Metadata */}
      <section className="create-post-meta-zone">
        <h3 className="create-post-zone-title">
          <Tag size={16} /> {t("Upcycling Details")}
        </h3>

        {/* Material Tags */}
        <fieldset className="create-post-materials-fieldset">
          <legend className="create-post-fieldset-legend">
            <span>{t("Materials")}</span>
            {tags.length > 0 && <span className="create-post-tag-count">{tags.length}</span>}
          </legend>
          <div className="create-post-material-chips" role="group" aria-label={t("Material tags")}>
            {MATERIALS.map((tag) => (
              <button
                key={tag}
                type="button"
                className={cn("create-post-material-chip", tags.includes(tag) && "selected")}
                aria-pressed={tags.includes(tag)}
                onClick={() => toggleTag(tag)}
                disabled={loading}
              >
                #{t(tag)}
                {tags.includes(tag) && <span className="create-post-chip-check" aria-hidden="true">✓</span>}
              </button>
            ))}
          </div>
        </fieldset>

        {/* Impact & DIY Guide */}
        <div className="create-post-meta-options">
          <div className="create-post-toggle-row">
            <div className="create-post-toggle-info">
              <Zap size={16} />
              <div>
                <strong>{t("Impact Tracker")}</strong>
                <span>{t("Estimate CO₂ saved, waste diverted")}</span>
              </div>
            </div>
            <label className="create-post-switch" htmlFor="impact-toggle">
              <input
                type="checkbox"
                id="impact-toggle"
                defaultChecked
                disabled={loading}
              />
              <span className="create-post-switch-slider" aria-hidden="true"></span>
            </label>
          </div>

          <div className="create-post-toggle-row">
            <div className="create-post-toggle-info">
              <BookOpen size={16} />
              <div>
                <strong>{t("DIY Step-by-Step Guide")}</strong>
                <span>{t("Add structured instructions for others to follow")}</span>
              </div>
            </div>
            <label className="create-post-switch" htmlFor="diy-toggle">
              <input
                type="checkbox"
                id="diy-toggle"
                checked={showDiyGuide}
                onChange={(e) => setShowDiyGuide(e.target.checked)}
                disabled={loading}
              />
              <span className="create-post-switch-slider" aria-hidden="true"></span>
            </label>
          </div>
        </div>

        {/* DIY Guide Steps - Animated reveal */}
        {showDiyGuide && (
          <div className="create-post-diy-steps" role="group" aria-label={t("DIY Steps")}>
            <div className="create-post-diy-header">
              <h4>{t("DIY Guide Steps")}</h4>
              <button
                type="button"
                className="create-post-add-step"
                onClick={addDiyStep}
                disabled={loading}
                aria-label={t("Add step")}
              >
                <ImagePlus size={14} />
                {t("Add step")}
              </button>
            </div>
            <div className="create-post-steps-list">
              {diySteps.map((step, index) => (
                <div key={index} className="create-post-step-item">
                  <span className="create-post-step-number">{index + 1}</span>
                  <textarea
                    value={step}
                    onChange={(e) => updateDiyStep(index, e.target.value)}
                    placeholder={t("Describe this step…")}
                    rows={2}
                    disabled={loading}
                    aria-label={`${t("Step")} ${index + 1}`}
                  />
                  {diySteps.length > 1 && (
                    <button
                      type="button"
                      className="create-post-remove-step"
                      onClick={() => removeDiyStep(index)}
                      disabled={loading}
                      aria-label={`${t("Remove step")} ${index + 1}`}
                    >
                      <X size={12} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Footer Actions */}
      <footer className="create-post-footer">
        <p className="create-post-footer-note">
          {t(isEdit ? "Your changes will be visible to everyone." : "Your post is public. Be kind and keep it useful.")}
        </p>
        <div className="create-post-footer-actions">
          <Link
            href={isEdit && postId ? `/post/${postId}` : "/"}
            className="create-post-cancel"
          >
            {t("Cancel")}
          </Link>
          <button type="submit" className="create-post-submit" disabled={loading}>
            {loading ? (
              <Loader2 size={16} className="animate-spin" />
            ) : isEdit ? (
              <Save size={16} />
            ) : (
              <Send size={16} />
            )}
            {loading
              ? t(isEdit ? "Saving…" : "Publishing…")
              : t(isEdit ? "Save changes" : "Publish post")}
          </button>
        </div>
      </footer>
    </form>
  );
}

export default PostCreator;