"use client";

import { usePreferences } from "@/context/PreferencesContext";
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ImagePlus,
  SendHorizontal,
  Camera,
  Sparkles,
  X,
  ShoppingBag,
} from "lucide-react";
import { Button } from "../ui/button";
import Linkify from "linkify-react";

type Message = {
  id: number;
  text?: string;
  image?: string;
  sender: "user" | "ai";
  model?: string;
  products?: any[];
};
export default function Assistance({ userId }: { userId: string }) {
  const { t, language } = usePreferences();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 0,
      text: "Hello! I am W2W AI. Ready to turn waste into wealth today? 🌿✨",
      sender: "ai",
      model: "W2W AI",
    },
  ]);
  const [input, setInput] = useState("");
  const [pendingImage, setPendingImage] = useState<string | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [activeModel, setActiveModel] = useState<string | null>(null);
  const [showCamera, setShowCamera] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // -----------------------------
  // Helper: Theme color per model
  // -----------------------------
  const getModelTheme = (model: string | null) => {
    if (!model) return "bg-eco-primary";
    if (model.includes("GROQ")) return "bg-eco-primary";
    return "bg-zinc-800";
  };

  // -----------------------------
  // Scroll to bottom on new message
  // -----------------------------
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  // -----------------------------
  // Send message
  // -----------------------------
  const sendMessage = async (text: string) => {
    if (isTyping || (!text.trim() && !pendingImage)) return;

    const lowerText = text.toLowerCase();

    const isHowToRequest =
      pendingImage &&
      (lowerText.includes("how to make") ||
        lowerText.includes("how to create") ||
        lowerText.includes("how to reuse") ||
        lowerText.includes("make this"));

    // Detect if user asks about buying points
    const isAskingForPoints =
      lowerText.includes("buy points") ||
      lowerText.includes("purchase points") ||
      lowerText.includes("top up");

    // Detect if user asks about products/items availability
    const isAskingForProducts =
      !isAskingForPoints &&
      (lowerText.includes("available") ||
        lowerText.includes("buy") ||
        lowerText.includes("product") ||
        lowerText.includes("item"));

    const currentInput = text || "Analyze this image.";
    const imageToSend = pendingImage;

    // Detect Burmese input
    const isBurmese = language === "my" || /[\u1000-\u109F]/.test(currentInput);
    const languageInstruction = isBurmese
      ? "Please respond in Burmese (မြန်မာ). Use simple words for kids."
      : "Please respond in English.";

    setMessages((prev) => [
      ...prev,
      {
        id: Date.now(),
        text: text.trim() || undefined,
        image: imageToSend || undefined,
        sender: "user",
      },
    ]);

    setInput("");
    setPendingImage(null);
    setIsTyping(true);

    let howToInstruction = "";

    if (isHowToRequest) {
      howToInstruction = `
🎥 For an "how to make" request with an image, identify the item you see and
add exactly one section: "🎥 Watch on YouTube:" followed by 1–2 direct
https://www.youtube.com/results?search_query= links for that item DIY.
`;
    }

    // Detect a text-to-image request ("draw/show me a picture of ...")
    const wantsImage =
      lowerText.includes("draw ") ||
      lowerText.includes("picture of") ||
      lowerText.includes("generate an image") ||
      lowerText.includes("generate image") ||
      lowerText.includes("show me an image") ||
      lowerText.includes("create an image") ||
      lowerText.includes("image of") ||
      lowerText.includes("ပုံဖော်ပါ") ||
      lowerText.includes("ပုံဆွဲပါ");

    setActiveModel("GROQ · ONLINE");

    try {
      let fetchedProducts: any[] = [];

      // Only fetch products if user asks about products (not points)
      if (isAskingForProducts) {
        try {
          const res = await fetch("/api/get-product", { cache: "no-store" });
          const products = await res.json();
          if (Array.isArray(products) && products.length > 0) {
            fetchedProducts = products;
          }
        } catch (err) {
          console.error(err);
        }
      }

      const aiId = Date.now();

      // Text-to-image: generate a picture and show it in the chat.
      if (wantsImage) {
        const prompt = currentInput
          .replace(/^(draw|generate an? image|generate image|show me an? image|create an? image|picture of|image of)\s*/i, "")
          .trim() || "recycled upcycled eco craft";
        const fullPrompt = `${prompt.slice(0, 350)}, clean kid-friendly illustration, recycled eco craft, bright natural light, no text`
          .slice(0, 500);
        const imageUrl = `/api/ai/image?prompt=${encodeURIComponent(fullPrompt)}`;
        setMessages((prev) => [
          ...prev,
          {
            id: aiId,
            sender: "ai",
            text: isBurmese
              ? "🖼️ ပုံဖန်တီးပြီးပါပြီ။"
              : "🖼️ Here is your image.",
            image: imageUrl,
            model: "W2W AI (image)",
            products: fetchedProducts,
          },
        ]);
        setIsTyping(false);
        setActiveModel(null);
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: aiId,
          sender: "ai",
          text: "",
          model: "W2W AI (Qwen · online)",
          products: fetchedProducts,
        },
      ]);

      const response = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: `${currentInput}${imageToSend ? " " + howToInstruction : ""}`,
          language: languageInstruction,
          image: imageToSend || undefined,
        }),
      });

      if (!response.ok || !response.body) throw new Error("Online AI request failed.");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let fullText = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";
        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const payload = line.slice(6);
          if (payload === "[DONE]") continue;
          const data = JSON.parse(payload);
          if (data.error) throw new Error(data.error);
          if (data.text) {
            fullText += data.text;
            const snapshot = fullText;
            setMessages((prev) =>
              prev.map((m) => (m.id === aiId ? { ...m, text: snapshot } : m)),
            );
          }
        }
      }

      if (!fullText.trim()) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === aiId
              ? { ...m, text: "I could not answer that. Try another question! 🌿" }
              : m,
          ),
        );
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now(),
          sender: "ai",
          text: "Could not reach the online AI. Please try again in a moment! 🌿",
          model: "System Error",
        },
      ]);
    } finally {
      setIsTyping(false);
      setActiveModel(null);
    }
  };

  return (
    <div className="ai-assistant flex flex-col bg-card rounded-xl border border-border overflow-hidden font-sans">
      {/* Message Area */}
      <div className="ai-messages flex-1 overflow-y-auto p-6 space-y-6 bg-zinc-50/20">
        <AnimatePresence mode="popLayout">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${
                msg.sender === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`ai-bubble-row flex gap-3 max-w-[90%] ${
                  msg.sender === "user" ? "flex-row-reverse" : "flex-row"
                }`}
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className={`ai-bubble p-4 rounded-xl break-words ${
                    msg.sender === "ai"
                      ? "is-ai text-foreground rounded-tl-none"
                      : "is-user text-white rounded-tr-none"
                  }`}
                >
                  {msg.sender === "ai" && (
                    <div className="flex items-center gap-2 mb-2 opacity-30 text-[8px] font-black uppercase">
                      <Sparkles size={10} /> <span>{msg.model}</span>
                    </div>
                  )}
                  {msg.image && (
                    <img
                      src={msg.image}
                      className="mb-4 rounded-xl w-48 border border-white/20 shadow-md"
                      alt="User Upload"
                    />
                  )}

                  <div className="text-sm leading-relaxed whitespace-pre-wrap font-medium prose prose-zinc prose-sm max-w-none">
                    <Linkify
                      options={{
                        target: "_blank",
                        rel: "noopener noreferrer",
                        className: "text-green-600 underline  font-semibold",
                      }}
                    >
                      {msg.id === 0 ? t("Ask a question about recycling or upload a photo for reuse ideas.") : msg.text}
                    </Linkify>
                  </div>

                  {msg.products && msg.products.length > 0 && (
                    <div className="mt-4 grid grid-cols-2 gap-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                      {msg.products.map((product) => (
                        <div
                          key={product.id}
                          className="bg-zinc-50 border border-zinc-100 h-72 rounded-2xl overflow-hidden hover:shadow-md transition-shadow flex flex-col"
                        >
                          <img
                            src={product.photo || "/placeholder.png"}
                            className="h-1/2 w-full object-cover"
                            alt={product.title}
                          />
                          <div className="p-3 flex-1 flex flex-col justify-between">
                            <h4 className="text-[10px] font-bold text-zinc-800 line-clamp-2">
                              {product.description}
                            </h4>
                            <div className="flex items-center justify-between mt-2">
                              <span className="text-[9px] font-black text-green-600">
                                {product.price} Coins
                              </span>
                              <ShoppingBag
                                size={10}
                                className="text-zinc-400"
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              </div>
            </div>
          ))}

          {isTyping && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex justify-start w-full"
            >
              <div className="bg-card border border-border p-6 rounded-xl rounded-tl-none w-[75%] space-y-4 shadow-xl">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-2 h-2 rounded-full animate-bounce ${getModelTheme(
                      activeModel,
                    )}`}
                  />
                  <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest">
                    {t("Processing…")}
                  </span>
                </div>
                <div className="space-y-2">
                  <div
                    className={`h-2.5 w-full rounded-full opacity-20 animate-pulse ${getModelTheme(
                      activeModel,
                    )}`}
                  />
                  <div
                    className={`h-2.5 w-[90%] rounded-full opacity-15 animate-pulse delay-75 ${getModelTheme(
                      activeModel,
                    )}`}
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </div>

      {/* Footer / Input */}
      <div className="ai-composer p-3 bg-card border-t border-border">
        <AnimatePresence>
          {pendingImage && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="relative w-20 h-20 mb-3 group"
            >
              <img
                src={pendingImage}
                className="w-full h-full object-cover rounded-xl border-2 border-green-500 shadow-md"
                alt="Pending upload"
              />
              <button
                type="button"
                onClick={() => setPendingImage(null)}
                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-lg hover:scale-110 transition-transform"
              >
                <X size={12} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="ai-composer-form relative flex flex-col rounded-xl p-2 transition-[border-color,box-shadow,background-color]"
        >
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            aria-label={t("Ask about recycling")} placeholder={t("Ask about recycling")}
            className="w-full min-h-[48px] p-3 bg-transparent resize-none outline-none text-sm font-medium"
          />
          <div className="flex justify-between items-center px-2 py-1">
            <div className="flex items-center gap-1">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setShowCamera(!showCamera)}
                className={`rounded-full h-10 w-10 p-0 ${
                  showCamera
                    ? "bg-zinc-200"
                    : "text-zinc-400 hover:text-green-600"
                }`}
              >
                <ImagePlus size={20} aria-label={t("Upload image")} />
              </Button>
              {showCamera && (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="bg-white p-2 rounded-full border border-zinc-200 shadow-sm text-zinc-500 hover:text-green-600 transition-colors"
                >
                  <Camera size={18} />
                </button>
              )}
            </div>
            <button
              type="submit" aria-label={t("Send message")}
              disabled={(!input.trim() && !pendingImage) || isTyping}
              className={`h-11 w-11 rounded-full flex items-center justify-center text-white transition-colors ${
                isTyping
                  ? "bg-zinc-400"
                  : "bg-eco-primary text-eco-surface"
              }`}
            >
              <SendHorizontal size={20} />
            </button>
          </div>
        </form>
      </div>

      <input
        type="file"
        accept="image/*"
        ref={fileInputRef}
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
              setPendingImage(reader.result as string);
              setShowCamera(false);
            };
            reader.readAsDataURL(file);
          }
        }}
      />
    </div>
  );
}
