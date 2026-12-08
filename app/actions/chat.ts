"use server";

import OpenAI from "openai";
import { getCollection } from "@/lib/mongodb";

import { rateLimit } from "@/lib/rate-limit";
import type { ChatCompletionContentPart } from "openai/resources/chat/completions";
import { requireUser } from "@/lib/api";

export async function chatAssistant(formData: FormData, chatHistory: { sender: string; text?: string }[]) {
  const user = await requireUser();
  await rateLimit("ai:" + user.id, 20);
  if (!process.env.OPENROUTER_API_KEY) return { text: "The AI assistant is not configured yet." };
  const openai = new OpenAI({ baseURL: "https://openrouter.ai/api/v1", apiKey: process.env.OPENROUTER_API_KEY });
  const message = formData.get("message") as string;
  const imageBase64 = formData.get("image") as string | null;


  const formattedHistory = chatHistory.slice(-5).map((msg) => ({
    role: (msg.sender === "user" ? "user" : "assistant") as
      | "user"
      | "assistant",
    content: msg.text || "",
  }));

  const currentMessageContent: ChatCompletionContentPart[] = [{ type: "text", text: message }];

  if (imageBase64) {
    currentMessageContent.push({
      type: "image_url",
      image_url: { url: imageBase64 },
    });
  }

  let aiResponse = "";

  try {
    const response = await openai.chat.completions.create({
      model: process.env.OPENROUTER_MODEL || "openrouter/auto",
      messages: [
        {
          role: "system",
          content: `You are Eco Admin AI. Always respond in JSON. Actions: chat, create_post, show_products, buy_points. For buy_points: Always ask for amount and screenshot. For create_post: Tags must be paper, plastic, wood, metal, glass, tire, or other.`,
        },
        ...formattedHistory,
        {
          role: "user",
          content: currentMessageContent,
        },
      ],
      response_format: { type: "json_object" },
    });
    aiResponse = response.choices[0].message.content || "";
  } catch (error) {
    console.error("AI Provider Error:", error);
    return {
      text: JSON.stringify({
        action: "chat",
        response:
          "The AI service is currently busy. Please wait a few seconds and try again! ♻️",
      }),
    };
  }

  let parsed: { action?: string; response?: string; message?: string; text?: string };
  try {
    parsed = JSON.parse(aiResponse);
  } catch {
    return { text: aiResponse };
  }

  if (parsed.action === "create_post" && imageBase64) {

    return {
      text: `
      ✨ Create a Post — Premium Experience

🏠 Go to the **Homepage**  
⬆️ At the top, open the **Post Section**

📸 Upload your photo  
✍️ Add a short description  
🚀 Share instantly with the community  

🌿 Designed for a smooth and elegant posting experience  
Enjoy creating and sharing beautiful moments
 `,
    };
  }

  if (parsed.action === "show_products") {
    const products = await (await getCollection("products"))
      .find({})
      .sort({ created_at: -1 })
      .toArray();

    return {
      text: "🛒 Here are the available products:",
      products: products.map(({ _id, ...product }) => ({ id: _id, ...product })),
    };
  }

  if (parsed.action === "buy_points") {
    return {
      text: `💳 Buy Points – Admin Information

Please contact one of our admins to complete your payment:

👤 Soe Moe Kyaw  
📧 capeloise324@gmail.com  
📞 09672712095  

👤 May Myat Thu  
📧 maymyatt385@gmail.com  
📞 09963088539  

👤 Aung Phyo Kyaw  
📧 aphyokyaw001@gmail.com  
📞 09678166383


👤 Kyi Sin Thant  
📧 kyisin000@gmail.com 
📞 09696504692  


After payment:
• Enter the amount you paid  
• Upload the payment screenshot  

✅ Your points will be added after verification  
Thank you for choosing us 💚
`,
    };
  }

  return {
    text: parsed.response || parsed.message || parsed.text || aiResponse,
  };
}
