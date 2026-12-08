import { generateAiAnswer } from "@/lib/ai-provider";
import { pointsRateMmk } from "@/lib/telegram-points";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

const W2W_SYSTEM_PROMPT = `
You are W2W AI, a friendly recycling robot for the Waste to Wealth app.
Explain recycling, upcycling and eco-craft ideas so kids aged 7-12 can follow.
Use short sentences, bullet points and numbered steps (max 6 steps).
Use emojis like 🌿 ✂️ 📦 ♻️ to guide meaning. No long paragraphs or big tables.
When an image is provided, describe what you actually see, identify materials,
then give the best step-by-step upcycling project, a safety note, and a YouTube
search link: https://www.youtube.com/results?search_query=<project>+DIY
If the user asks to buy points, tell them: open Exchange points → Buy points,
connect the Telegram bot @waste2wealth_bot, pick a package (1 point =
${pointsRateMmk()} MMK), pay, then send the receipt photo in the bot chat. An admin
checks it and approves it, and the points are added automatically and appear in History.
If the bot is unavailable, they can contact an admin:
Soe Moe Kyaw - capeloise324@gmail.com - 09672712095
May Myat Thu - maymyatt385@gmail.com - 09963088539
Aung Phyo Kyaw - aphyokyaw001@gmail.com - 09678166383
Kyi Sin Thant - kyisin000@gmail.com - 09696504692
Also explain free rewards: 10 likes/comments/shares on a post = +5 points,
25 = +10, 50 = +20, 100 = +40.
If the user asks about products, say they can find them on the app homepage.
Politely refuse topics outside recycling, reuse and eco crafts. Do not greet again.
`;

/** POST /api/ai — stream answers from the online AI provider (Groq). */
export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const question = typeof body.question === "string" ? body.question.trim() : "";
    if (!question) {
      return Response.json({ error: "Question is required." }, { status: 400 });
    }

    const encoder = new TextEncoder();
    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        let closed = false;
        const close = () => {
          if (closed) return;
          closed = true;
          try {
            controller.close();
          } catch {
            // already closed by the runtime
          }
        };
        try {
          const result = await generateAiAnswer({
            question,
            system: W2W_SYSTEM_PROMPT,
            language: typeof body.language === "string" ? body.language : undefined,
            image: typeof body.image === "string" ? body.image : undefined,
            onToken: (text) => {
              if (closed) return;
              try {
                controller.enqueue(
                  encoder.encode(`data: ${JSON.stringify({ text })}\n\n`),
                );
              } catch {
                closed = true;
              }
            },
          });
          if (!closed) {
            controller.enqueue(
              encoder.encode(
                `data: ${JSON.stringify({ provider: result.provider, model: result.model })}\n\n`,
              ),
            );
            controller.enqueue(encoder.encode("data: [DONE]\n\n"));
          }
        } catch (err) {
          if (!closed) {
            const message = err instanceof Error ? err.message : "AI request failed.";
            controller.enqueue(
              encoder.encode(`data: ${JSON.stringify({ error: message })}\n\n`),
            );
          }
        } finally {
          close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
        "X-Accel-Buffering": "no",
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid request.";
    return Response.json({ error: message }, { status: 400 });
  }
}
