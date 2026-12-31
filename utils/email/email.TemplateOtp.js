
export const emailTemplateOtp = (otp) => {
  const digitBoxes = otp.toString().split('')
    .map(d => `
      <td style="padding: 0 5px;">
        <div style="
          width: 52px;
          height: 62px;
          background: #111827;
          border: 2px solid #22c55e;
          border-radius: 12px;
          text-align: center;
          line-height: 62px;
          font-family: 'Courier New', Courier, monospace;
          font-size: 26px;
          font-weight: 700;
          color: #86efac;
          display: inline-block;
        ">${d}</div>
      </td>`)
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Online Coaching — Verify Your Account</title>
</head>

<body style="margin:0; padding:0; background-color:#0b1120; font-family:Arial,sans-serif;">

  <table width="100%" cellpadding="0" cellspacing="0" border="0"
    style="background-color:#0b1120; padding:40px 16px;">
    <tr>
      <td align="center">

        <table width="540" cellpadding="0" cellspacing="0" border="0"
          style="max-width:540px; width:100%;">

          <!-- Brand -->
          <tr>
            <td align="center" style="padding-bottom:28px;">
              <table cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td style="vertical-align:middle; padding-right:10px;">
                    <div style="
                      width:42px;
                      height:42px;
                      border-radius:12px;
                      background:#22c55e;
                      text-align:center;
                      line-height:42px;
                      display:inline-block;
                    ">
                      <span style="color:#052e16; font-size:22px; font-weight:bold;">F</span>
                    </div>
                  </td>
                  <td style="vertical-align:middle;">
                    <span style="
                      font-size:23px;
                      font-weight:700;
                      color:#f9fafb;
                      letter-spacing:-0.5px;
                    ">FITNESS COACHING</span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Main Card -->
          <tr>
            <td style="
              background:#111827;
              border:1px solid #1f2937;
              border-radius:22px;
            ">

              <!-- Top Bar -->
              <div style="
                height:4px;
                background:linear-gradient(90deg,#22c55e 0%,#16a34a 50%,#86efac 100%);
                border-radius:22px 22px 0 0;
              "></div>

              <!-- Header -->
              <table width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td style="padding:32px 40px 28px; border-bottom:1px solid #1f2937;">

                    <table cellpadding="0" cellspacing="0" border="0">
                      <tr>
                        <td style="vertical-align:top; padding-right:14px;">
                          <div style="
                            width:46px;
                            height:46px;
                            background:rgba(34,197,94,0.1);
                            border:1px solid rgba(34,197,94,0.2);
                            border-radius:12px;
                            text-align:center;
                            line-height:46px;
                            display:inline-block;
                          ">
                            <span style="color:#22c55e; font-size:21px;">&#128274;</span>
                          </div>
                        </td>

                        <td style="vertical-align:top;">
                          <p style="
                            margin:0 0 6px;
                            font-size:19px;
                            font-weight:700;
                            color:#f9fafb;
                          ">
                            Verify your account
                          </p>

                          <p style="
                            margin:0;
                            font-size:13px;
                            color:#9ca3af;
                            line-height:1.65;
                          ">
                            Welcome to your fitness journey!
                            Use the verification code below to complete your verification.
                          </p>
                        </td>
                      </tr>
                    </table>

                  </td>
                </tr>
              </table>

              <!-- OTP Section -->
              <table width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td align="center" style="padding:36px 20px 28px;">

                    <p style="
                      margin:0 0 20px;
                      font-size:10px;
                      font-weight:700;
                      letter-spacing:2.5px;
                      text-transform:uppercase;
                      color:#6b7280;
                    ">
                      Your verification code
                    </p>

                    <!-- OTP Boxes -->
                    <table cellpadding="0" cellspacing="0" border="0"
                      style="margin:0 auto 22px;">
                      <tr>
                        ${digitBoxes}
                      </tr>
                    </table>

                    <!-- Expiry -->
                    <div style="
                      display:inline-block;
                      background:rgba(245,158,11,0.08);
                      border:1px solid rgba(245,158,11,0.3);
                      border-radius:20px;
                      padding:7px 16px;
                    ">
                      <span style="font-size:12px; color:#9ca3af;">
                        Expires in
                        <strong style="color:#fbbf24;">10 minutes</strong>
                      </span>
                    </div>

                  </td>
                </tr>
              </table>

              <!-- Divider -->
              <div style="height:1px; background:#1f2937; margin:0 40px;"></div>

              <!-- Security Notice -->
              <table width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td style="padding:26px 40px;">

                    <table cellpadding="0" cellspacing="0" border="0">
                      <tr>
                        <td style="vertical-align:top; padding-right:14px;">
                          <div style="
                            width:38px;
                            height:38px;
                            background:rgba(34,197,94,0.08);
                            border:1px solid rgba(34,197,94,0.2);
                            border-radius:10px;
                            text-align:center;
                            line-height:38px;
                            display:inline-block;
                          ">
                            <span style="color:#22c55e; font-size:18px;">&#128737;</span>
                          </div>
                        </td>

                        <td style="vertical-align:top;">
                          <p style="
                            margin:0 0 4px;
                            font-size:13px;
                            font-weight:700;
                            color:#d1d5db;
                          ">
                            Keep your code secure
                          </p>

                          <p style="
                            margin:0;
                            font-size:12px;
                            color:#9ca3af;
                            line-height:1.65;
                          ">
                            Never share your verification code with anyone.
                            Our coaching team will never ask you for this code.
                            If you did not request this verification, you can safely ignore this email.
                          </p>
                        </td>
                      </tr>
                    </table>

                  </td>
                </tr>
              </table>

              <!-- Footer -->
              <table width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td style="
                    background:#0f172a;
                    border-top:1px solid #1f2937;
                    padding:22px 40px;
                    border-radius:0 0 22px 22px;
                  ">
                    <p style="
                      margin:0 0 10px;
                      font-size:11px;
                      color:#6b7280;
                      line-height:1.7;
                    ">
                      This email was sent because a verification request
                      was made using your email address.
                      Stay consistent, stay strong!
                    </p>

                    <p style="
                      margin:0;
                      font-size:11px;
                      color:#4b5563;
                    ">
                      Online Coaching Platform — Your fitness journey starts here.
                    </p>
                  </td>
                </tr>
              </table>

            </td>
          </tr>

          <!-- Bottom -->
          <tr>
            <td align="center" style="padding-top:24px;">
              <p style="font-size:11px; color:#4b5563; margin:0;">
                &copy; ${new Date().getFullYear()} Online Coaching Platform.
                All rights reserved.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>

</body>
</html>`;
};
