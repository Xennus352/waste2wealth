"use client";
import { Camera, Send, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { usePreferences } from "@/context/PreferencesContext";
import toast from "react-hot-toast";
import axios from "axios";
import { RichTextEditor } from "@/components/ui/RichTextEditor";
type Media = { file: File; preview: string };
export const PostCreator = ({ onPostCreated }: { onPostCreated?: () => void }) => {
  const { t } = usePreferences();
  const [media, setMedia] = useState<Media[]>([]); const mediaRef = useRef(media);
  useEffect(() => { mediaRef.current = media; }, [media]);
  const [tags, setTags] = useState<string[]>([]); const [content, setContent] = useState(""); const [loading, setLoading] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => () => mediaRef.current.forEach(item => URL.revokeObjectURL(item.preview)), []);
  const upload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []); event.target.value = "";
    if (files.length + media.length > 2 || files.some(file => !['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'].includes(file.type) || file.size > 2 * 1024 * 1024)) { toast.error(t("Choose up to 2 photos, each under 2 MB.")); return; }
    setMedia(previous => [...previous, ...files.map(file => ({ file, preview: URL.createObjectURL(file) }))]);
  };
  const post = async (event: React.FormEvent) => {
    event.preventDefault(); if (loading) return;
    // Extract plain text from HTML for validation
    const tempDiv = document.createElement("div");
    tempDiv.innerHTML = content;
    const plainText = tempDiv.innerText || "";
    if (!plainText.trim() || !media.length) { toast.error(t("Add a description and at least one related photo.")); return; }
    setLoading(true);
    try {
      const images = await Promise.all(media.map(({ file }) => new Promise<{ fileName: string; fileData: string }>((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve({ fileName: file.name, fileData: String(reader.result).split(',')[1] }); reader.onerror = () => reject(new Error()); reader.readAsDataURL(file); })));
      await axios.post('/api/create-post', { description: content, tags, images });
      media.forEach(item => URL.revokeObjectURL(item.preview)); setMedia([]); setContent(''); setTags([]); onPostCreated?.(); toast.success(t("Post created!"));
    } catch { toast.error(t("Failed to create post")); } finally { setLoading(false); }
  };
  return <form className="panel post-composer app-form" onSubmit={post}><h2>{t("Share a recycling project")}</h2>
    <RichTextEditor value={content} onChange={setContent} placeholder={t("Share your eco-project, tip, or upcycling idea...")} disabled={loading} maxLength={10000} />
    <div className="material-filters mb-0">{['Paper','Plastic','Wood','Metal','Glass','Tire','Other'].map(tag => <button key={tag} type="button" className={`filter-chip ${tags.includes(tag) ? 'selected' : ''}`} aria-pressed={tags.includes(tag)} onClick={() => setTags(previous => previous.includes(tag) ? previous.filter(value => value !== tag) : [...previous, tag])}>{t(tag)}</button>)}</div>
    {!!media.length && <div className="composer-previews">{media.map((item, index) => <div key={item.preview}><img src={item.preview} alt={item.file.name} /><button type="button" aria-label={t("Remove image")} className="icon-button" disabled={loading} onClick={() => { URL.revokeObjectURL(item.preview); setMedia(previous => previous.filter((_, i) => i !== index)); }}><X size={16} /></button></div>)}</div>}
    <p className="form-note">{t("Add a description and at least one related photo.")} {t("Choose up to 2 photos, each under 2 MB.")}</p><div className="composer-actions"><input type="file" ref={input} accept="image/jpeg,image/png,image/webp,image/gif,image/avif" multiple hidden onChange={upload} /><button type="button" className="app-button secondary" disabled={loading || media.length >= 2} onClick={() => input.current?.click()}><Camera size={16} />{t("Add photos")}</button><button className="app-button" disabled={loading || !media.length || !content.trim()}><Send size={16} />{t(loading ? "Publishing…" : "Publish post")}</button></div></form>;
};
