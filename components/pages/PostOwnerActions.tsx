"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import axios from "axios";
import toast from "react-hot-toast";
import { Loader2, Pencil, Trash2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { usePreferences } from "@/context/PreferencesContext";

function getErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: unknown; error?: unknown } | undefined;
    if (typeof data?.message === "string" && data.message) return data.message;
    if (typeof data?.error === "string" && data.error) return data.error;
  }
  return error instanceof Error && error.message ? error.message : fallback;
}

export function PostOwnerActions({
  postId,
  ownerId,
  onDeleted,
  redirectAfterDelete,
}: {
  postId: string;
  ownerId: string;
  onDeleted?: () => void;
  redirectAfterDelete?: string;
}) {
  const user = useAuth();
  const router = useRouter();
  const { t } = usePreferences();
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const deletingRef = useRef(deleting);

  useEffect(() => {
    deletingRef.current = deleting;
  }, [deleting]);

  useEffect(() => {
    if (!confirming) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !deletingRef.current) setConfirming(false);
    };
    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusTimer = window.setTimeout(() => cancelRef.current?.focus(), 40);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      window.clearTimeout(focusTimer);
    };
  }, [confirming]);

  if (!user || user.id !== ownerId) return null;

  const closeConfirm = () => {
    if (!deletingRef.current) setConfirming(false);
  };

  const handleDelete = async () => {
    if (deletingRef.current) return;
    setDeleting(true);
    try {
      await axios.post("/api/delete-post", { post_id: postId });
      toast.success(t("Post deleted!"));
      setConfirming(false);
      onDeleted?.();
      if (redirectAfterDelete) {
        router.push(redirectAfterDelete);
        router.refresh();
      }
    } catch (error) {
      toast.error(
        getErrorMessage(error, t("Could not delete your post. Please try again."))
      );
    } finally {
      deletingRef.current = false;
      setDeleting(false);
    }
  };

  return (
    <>
      <div className="post-owner-actions">
        <Link
          href={`/post/${postId}/edit`}
          className="post-owner-action"
          aria-label={t("Edit post")}
          title={t("Edit post")}
        >
          <Pencil size={16} />
        </Link>
        <button
          type="button"
          className="post-owner-action is-danger"
          aria-label={t("Delete post")}
          title={t("Delete post")}
          onClick={() => setConfirming(true)}
        >
          <Trash2 size={16} />
        </button>
      </div>

      {confirming && typeof document !== "undefined"
        ? createPortal(
            <div
              className="post-delete-backdrop"
              role="presentation"
              onMouseDown={(event) => {
                if (event.target === event.currentTarget) closeConfirm();
              }}
            >
              <div
                className="post-delete-dialog"
                role="alertdialog"
                aria-modal="true"
                aria-labelledby={`delete-post-title-${postId}`}
                aria-describedby={`delete-post-desc-${postId}`}
                onMouseDown={(event) => event.stopPropagation()}
              >
                <span className="post-delete-icon" aria-hidden="true">
                  <Trash2 size={22} />
                </span>
                <h2 id={`delete-post-title-${postId}`}>{t("Delete this post?")}</h2>
                <p id={`delete-post-desc-${postId}`}>
                  {t("This can't be undone. The post and its comments will be removed.")}
                </p>
                <div className="post-delete-actions">
                  <button
                    ref={cancelRef}
                    type="button"
                    className="post-delete-cancel"
                    onClick={closeConfirm}
                    disabled={deleting}
                  >
                    {t("Cancel")}
                  </button>
                  <button
                    type="button"
                    className="post-delete-submit"
                    onClick={handleDelete}
                    disabled={deleting}
                  >
                    {deleting ? (
                      <Loader2 size={15} className="animate-spin" />
                    ) : (
                      <Trash2 size={15} />
                    )}
                    {deleting ? t("Deleting…") : t("Delete")}
                  </button>
                </div>
              </div>
            </div>,
            document.body
          )
        : null}
    </>
  );
}

export default PostOwnerActions;
