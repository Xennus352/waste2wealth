import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Share2, X } from "lucide-react";
import {
  FacebookShareButton,
  FacebookIcon,
  EmailShareButton,
  EmailIcon,
  ViberShareButton,
  ViberIcon,
  TelegramIcon,
  TelegramShareButton,
  TwitterShareButton,
  TwitterIcon,
  XShareButton,
  XIcon,
  WhatsappShareButton,
  WhatsappIcon,
} from "react-share";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { htmlToSingleLine } from "@/lib/html";
import { usePreferences } from "@/context/PreferencesContext";

export type ShareablePost = {
  id?: string;
  description?: string;
  image_url?: string[];
  created_at?: string;
  profiles?: { display_name?: string; full_name?: string } | null;
  tags?: string[];
};

function previewImage(post: ShareablePost): string {
  const image = Array.isArray(post.image_url) ? post.image_url[0] : "";
  if (image?.startsWith("http://") || image?.startsWith("https://") || image?.startsWith("/")) return image;
  return "/og-fallback.webp";
}

export default function ShareButton({ post }: { post: ShareablePost }) {
  const [open, setOpen] = useState(false);
  const { t } = usePreferences();
  const baseUrl = typeof window !== "undefined" ? window.location.origin : "";
  const shareUrl = `${baseUrl}/post/${post?.id}`;

  const title = htmlToSingleLine(post.description || "", 90) || "Waste2Wealth post";
  const description = htmlToSingleLine(post.description || "", 180);
  const author = post.profiles?.display_name || post.profiles?.full_name || "";
  const image = previewImage(post);
  const tags = (post.tags || []).slice(0, 3);

  // to copy the post link
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success(t("Link copied."));
    } catch {
      toast.error(t("Could not copy. Select and copy the link."));
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button type="button" className="share-trigger">
          <Share2 className="h-5 w-5" aria-hidden="true" /> {t("Share")}
        </button>
      </DialogTrigger>

      <DialogContent className="share-dialog !p-0 [&>button]:hidden">
        <motion.div
          initial={{ opacity: 0, scale: 0.97, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.97, y: 8 }}
          transition={{ duration: 0.18 }}
          className="share-dialog-inner"
        >
          <Button
            variant="ghost"
            onClick={() => setOpen(false)}
            className="absolute top-3 right-3 text-black hover:text-gray-800 dark:hover:text-gray-200 text-lg font-bold"
            aria-label={t("Close")}
          >
            <X color="black" />
          </Button>

          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-gray-900 dark:text-white">
              {t("Share this post")}
            </DialogTitle>
          </DialogHeader>

          {/* Rich mini preview: photo + title + source + author, like social share cards */}
          <article className="share-preview-card" aria-label={t("Post preview")}>
            <div className="share-preview-media">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image} alt="" loading="lazy" decoding="async" />
            </div>
            <div className="share-preview-body">
              <span className="share-preview-source">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/logo-mark.png" alt="" width={18} height={18} />
                Waste2Wealth
              </span>
              <strong className="share-preview-title">{title}</strong>
              {description && description !== title && (
                <p className="share-preview-description">{description}</p>
              )}
              <div className="share-preview-meta">
                {author && <span>{author}</span>}
                {tags.length > 0 && <span>{tags.map((tag) => `#${t(tag)}`).join(" ")}</span>}
              </div>
            </div>
          </article>

          {/* Share buttons */}
          <div className="share-targets">
            <FacebookShareButton url={shareUrl} hashtag="#Waste2Wealth">
              <FacebookIcon size={46} round />
            </FacebookShareButton>

            <XShareButton url={shareUrl} title={title} hashtags={tags}>
              <XIcon size={46} round />
            </XShareButton>

            <TwitterShareButton url={shareUrl} title={title} hashtags={tags}>
              <TwitterIcon size={46} round />
            </TwitterShareButton>

            <TelegramShareButton url={shareUrl} title={title}>
              <TelegramIcon size={46} round />
            </TelegramShareButton>

            <WhatsappShareButton url={shareUrl} title={title}>
              <WhatsappIcon size={46} round />
            </WhatsappShareButton>

            <ViberShareButton url={shareUrl} title={title}>
              <ViberIcon size={46} round />
            </ViberShareButton>

            <EmailShareButton url={shareUrl} subject={title} body={description || title}>
              <EmailIcon size={46} round />
            </EmailShareButton>
          </div>

          {/* Copy link */}
          <div className="share-copy-row">
            <input
              type="text"
              value={shareUrl}
              readOnly
              aria-label={t("Post link")}
              className="share-copy-input"
            />
            <Button onClick={handleCopy} className="share-copy-button">
              {t("Copy")}
            </Button>
          </div>
        </motion.div>
      </DialogContent>
    </Dialog>
  );
}
