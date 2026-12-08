export function resetLink(token: string): string {
  const base = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  return `${base.replace(/\/$/, "")}/auth/update-password?token=${encodeURIComponent(token)}`;
}

export async function sendPasswordResetEmail(email: string, token: string): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    throw new Error("Email delivery is not configured. Set RESEND_API_KEY.");
  }
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM || "Waste2Wealth <onboarding@resend.dev>",
      to: [email],
      subject: "Reset your Waste2Wealth password",
      text: `Use this link to reset your password: ${resetLink(token)}\n\nThis link expires in 30 minutes.`,
    }),
  });
  if (!response.ok) {
    throw new Error(`Could not send reset email (${response.status}).`);
  }
}
