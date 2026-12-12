"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { PostCreator } from "@/components/pages/PostCreator";
import { usePreferences } from "@/context/PreferencesContext";

export function CreatePostModal({
  open,
  authorName,
  onClose,
  onPublished,
}: {
  open: boolean;
  authorName: string;
  onClose: () => void;
  onPublished?: (postId?: string) => void;
}) {
  const { animations } = usePreferences();

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="creator-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Create post"
          initial={animations ? { opacity: 0 } : false}
          animate={{ opacity: 1 }}
          exit={animations ? { opacity: 0 } : undefined}
          transition={{ duration: 0.2 }}
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              onClose();
            }
          }}
        >
          <motion.div
            className="creator-modal-frame"
            initial={animations ? { opacity: 0, y: 18, scale: 0.985 } : false}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={animations ? { opacity: 0, y: 14, scale: 0.985 } : undefined}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          >
            <PostCreator
              authorName={authorName}
              mode="create"
              variant="modal"
              onClose={onClose}
              onPublished={onPublished}
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}

export default CreatePostModal;
