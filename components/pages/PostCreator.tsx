"use client";

import { Globe2, ImagePlus, Loader2, Save, Send, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { usePreferences } from "@/context/PreferencesContext";
import { RichTextEditor } from "@/components/ui/RichTextEditor";
import Stack from "@/components/ui/Stack";
import { htmlHasText } from "@/lib/html";
import {
  POST_MATERIALS,
  POST_MAX_IMAGE_BYTES,
  POST_MAX_IMAGES,
  POST_MAX_CHARS,
} from "@/lib/post-rules";
import { cn } from "@/lib/utils";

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
            description: content,
            tags,
            keepImages: existingImages,
            images,
          })
        : await axios.post("/api/create-post", {
            description: content,
            tags,
            images,
          });
      toast.success(t(isEdit ? "Post updated!" : "Post published!"));
      media.forEach((item) => URL.revokeObjectURL(item.preview));
      setMedia([]);
      if (!isEdit) {
        setContent("");
        setTags([]);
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
      className="panel post-composer create-post-form create-post-form-fullscreen"
      onSubmit={handleSubmit}
      aria-label={t(isEdit ? "Edit post" : "Create a post")}
    >
      <div className="create-post-form-head">
        <div className="create-post-author">
          <span className="create-post-avatar" aria-hidden="true">
            {initial}
          </span>
          <div>
            <strong>{authorName || t("You")}</strong>
            <span className="create-post-audience">
              <Globe2 size={12} />
              {t("Public")}
            </span>
          </div>
        </div>
      </div>

      <div className="create-post-editor">
        <RichTextEditor
          value={content}
          onChange={setContent}
          placeholder={t("What did you make, fix, or reuse? Share the story…")}
          maxLength={POST_MAX_CHARS}
          disabled={loading}
        />
      </div>

      <div
        className={cn("composer-media create-post-media", dragging && "is-dragging")}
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
        <div className="create-post-attachment-row">
          <button
            type="button"
            className="create-post-attachment"
            onClick={openPicker}
            disabled={loading || totalImages >= MAX_IMAGES}
          >
            <span className="create-post-attachment-icon">
              <ImagePlus size={18} />
            </span>
            <span>{t("Add photos")}</span>
            <span className="create-post-attachment-count">
              {totalImages}/{MAX_IMAGES}
            </span>
          </button>
          <span className="create-post-drag-hint">{t("Drag photos here")}</span>
        </div>

        {totalImages > 0 && (
          <div className="composer-previews">
            <div className="composer-stack-canvas">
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
                  <div className="composer-stack-card" key={photo.key}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={photo.src} alt={photo.alt} draggable={false} />
                    <button
                      type="button"
                      className="composer-stack-remove"
                      onPointerDown={(event) => event.stopPropagation()}
                      onClick={(event) => {
                        event.stopPropagation();
                        photo.remove();
                      }}
                      aria-label={t("Remove image")}
                      disabled={loading}
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              />
            </div>
            {totalImages < MAX_IMAGES && (
              <button
                type="button"
                className="composer-add-tile"
                onClick={openPicker}
                disabled={loading}
              >
                <ImagePlus size={20} />
                <span>{t("Add another")}</span>
              </button>
            )}
          </div>
        )}

        <fieldset className="composer-tags">
          <legend className="field-label">
            {t("Materials")}
            {tags.length > 0 && (
              <span className="create-post-attachment-count">{tags.length}</span>
            )}
          </legend>
          <div className="material-filters">
            {MATERIALS.map((tag) => (
              <button
                key={tag}
                type="button"
                className={cn("filter-chip", tags.includes(tag) && "selected")}
                aria-pressed={tags.includes(tag)}
                onClick={() => toggleTag(tag)}
                disabled={loading}
              >
                #{t(tag)}
              </button>
            ))}
          </div>
        </fieldset>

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
      </div>

      <div className="create-post-actions">
        <p className="form-note create-post-public-note">
          {t(
            isEdit
              ? "Your changes will be visible to everyone."
              : "Your post is public. Be kind and keep it useful."
          )}
        </p>
        <div className="create-post-buttons">
          <Link
            href={isEdit && postId ? `/post/${postId}` : "/"}
            className="create-post-cancel"
          >
            {t("Cancel")}
          </Link>
          <button type="submit" className="app-button create-post-submit" disabled={loading}>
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
      </div>
    </form>
  );
}

export default PostCreator;
