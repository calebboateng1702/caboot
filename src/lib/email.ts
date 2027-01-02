import "server-only";

const BREVO_ENDPOINT = "https://api.brevo.com/v3/smtp/email";

export async function sendPasswordResetEmail(to: string, resetUrl: string) {
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.BREVO_SENDER_EMAIL;
  const senderName = process.env.BREVO_SENDER_NAME || "CABEX Quiz";

  if (!apiKey || !senderEmail) {
    throw new Error("Brevo email configuration is incomplete.");
  }

  const response = await fetch(BREVO_ENDPOINT, {
    method: "POST",
    headers: {
      accept: "application/json",
      "api-key": apiKey,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      sender: { name: senderName, email: senderEmail },
      to: [{ email: to }],
      subject: "Reset your CABEX Quiz password",
      textContent: [
        "We received a request to reset your CABEX Quiz password.",
        "",
        "Use the link below to choose a new password. This link expires in 30 minutes and can only be used once.",
        resetUrl,
        "",
        "If you did not request this change, you can ignore this email.",
      ].join("\n"),
      htmlContent: `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:32px 16px;background:#f5f6fa;font-family:Arial,sans-serif;color:#172033">
    <main style="max-width:560px;margin:0 auto;padding:32px;background:#ffffff;border-radius:16px">
      <p style="margin:0 0 12px;color:#5264d8;font-weight:700">CABEX QUIZ</p>
      <h1 style="font-size:24px;margin:0 0 16px">Reset your password</h1>
      <p style="line-height:1.6">We received a request to reset your CABEX Quiz password. Click the button below to choose a new password.</p>
      <p style="margin:28px 0"><a href="${resetUrl}" style="display:inline-block;padding:14px 22px;border-radius:10px;background:#5264d8;color:#ffffff;text-decoration:none;font-weight:700">Reset password</a></p>
      <p style="font-size:13px;line-height:1.6;color:#667085">This link expires in 30 minutes and can only be used once. If you did not request this change, you can safely ignore this email.</p>
    </main>
  </body>
</html>`,
    }),
    cache: "no-store",
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(`Brevo email request failed (${response.status}): ${detail.slice(0, 300)}`);
  }
}
