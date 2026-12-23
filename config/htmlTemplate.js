const escapeHtml = (str = "") =>
    String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");

const wrapEmailLayout = ({ title, heading, bodyHtml, footerText }) => `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f6f8;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1f2937;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background-color:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 16px rgba(0,0,0,0.06);">
          <tr>
            <td style="background-color:#111827;padding:24px 32px;text-align:center;">
              <h1 style="margin:0;font-size:20px;font-weight:600;color:#ffffff;">${escapeHtml(heading)}</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;">
              ${bodyHtml}
            </td>
          </tr>
          <tr>
            <td style="padding:16px 32px;background-color:#f9fafb;border-top:1px solid #e5e7eb;text-align:center;">
              <p style="margin:0;font-size:12px;color:#9ca3af;">
                ${escapeHtml(footerText)}
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

export const getVerifyEmailHtml = ({ name, verifyUrl }) => {
    const safeName = escapeHtml(name || "there");
    const safeUrl = escapeHtml(verifyUrl);

    return wrapEmailLayout({
        title: "Verify your email",
        heading: "Verify Your Email",
        footerText: "If you didn't create an account, you can safely ignore this email.",
        bodyHtml: `<p style="margin:0 0 16px;font-size:16px;line-height:1.5;">Hi ${safeName},</p>
              <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#4b5563;">
                Thanks for signing up! Please verify your email address by clicking the button below to finish setting up your account.
              </p>
              <table role="presentation" cellspacing="0" cellpadding="0" style="margin:0 0 24px;">
                <tr>
                  <td align="center" style="border-radius:8px;background-color:#2563eb;">
                    <a href="${safeUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:12px 28px;font-size:15px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:8px;">
                      Verify Email Address
                    </a>
                  </td>
                </tr>
              </table>
              <p style="margin:0 0 12px;font-size:13px;line-height:1.5;color:#6b7280;">
                This verification link will expire in <strong>5 minutes</strong>.
              </p>
              <p style="margin:0 0 8px;font-size:13px;line-height:1.5;color:#6b7280;">
                If the button doesn't work, copy and paste this link into your browser:
              </p>
              <p style="margin:0;font-size:13px;line-height:1.5;word-break:break-all;">
                <a href="${safeUrl}" target="_blank" rel="noopener noreferrer" style="color:#2563eb;text-decoration:underline;">${safeUrl}</a>
              </p>`,
    });
};

export const getLoginOtpEmailHtml = ({ name, otp }) => {
    const safeName = escapeHtml(name || "there");
    const safeOtp = escapeHtml(otp);

    return wrapEmailLayout({
        title: "Your Login OTP",
        heading: "Login Verification Code",
        footerText: "If you didn't try to log in, please ignore this email or reset your password.",
        bodyHtml: `<p style="margin:0 0 16px;font-size:16px;line-height:1.5;">Hi ${safeName},</p>
              <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#4b5563;">
                Use the one-time verification code below to complete your sign-in:
              </p>
              <div style="margin:0 0 24px;padding:16px 24px;background-color:#f3f4f6;border-radius:8px;text-align:center;">
                <span style="font-size:28px;font-weight:700;letter-spacing:6px;color:#111827;">${safeOtp}</span>
              </div>
              <p style="margin:0;font-size:13px;line-height:1.5;color:#6b7280;">
                This code expires in <strong>5 minutes</strong>. Never share it with anyone.
              </p>`,
    });
};

export default getVerifyEmailHtml;
