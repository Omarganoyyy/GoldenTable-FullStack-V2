export const verifyEmailTemplate = (otp, title = "Verify Your Email", minutes = 10) => {
    return `<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="color-scheme" content="dark">
    <title>${title}</title>
    <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&display=swap" rel="stylesheet">
</head>
<body style="margin: 0; padding: 0; background-color: #0D0D0E; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;" bgcolor="#0D0D0E">

    <!-- Hidden preheader -->
    <div style="display: none; max-height: 0; overflow: hidden; opacity: 0;">Your Golden Table code is ${otp}</div>

    <!-- Outer Wrapper Table -->
    <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #0D0D0E; padding: 20px 10px;" bgcolor="#0D0D0E">
        <tr>
            <td align="center">

                <!-- Inner Container Card -->
                <table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 480px; background-color: #161618; border: 1px solid #2A2A2D;" bgcolor="#161618">

                    <!-- Gold top line -->
                    <tr>
                        <td bgcolor="#D4AF37" style="height: 2px; line-height: 2px; font-size: 2px; background: linear-gradient(135deg, #D4AF37, #AA771C);">&nbsp;</td>
                    </tr>

                    <!-- Header / Brand -->
                    <tr>
                        <td align="center" style="padding: 36px 24px 0 24px;">
                            <div style="font-family: 'Cormorant Garamond', Georgia, 'Times New Roman', serif; font-size: 26px; letter-spacing: 6px; text-transform: uppercase; color: #D4AF37;">
                                Golden Table
                            </div>
                        </td>
                    </tr>

                    <!-- Body Content -->
                    <tr>
                        <td align="center" style="padding: 28px 28px 40px 28px;">
                            <h2 style="margin: 0 0 12px 0; color: #FFFFFF; font-family: 'Cormorant Garamond', Georgia, 'Times New Roman', serif; font-size: 30px; font-weight: 500; text-align: center;">
                                ${title}
                            </h2>
                            <p style="margin: 0 0 28px 0; color: #9A9A9F; font-size: 14px; line-height: 1.7; text-align: center;">
                                Enter the code below to verify your email address. This code expires in ${minutes} minutes.
                            </p>

                            <!-- OTP Box -->
                            <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #0D0D0E; border: 1px solid #D4AF37; margin-bottom: 28px;" bgcolor="#0D0D0E">
                                <tr>
                                    <td align="center" style="padding: 20px 10px;">
                                        <span style="font-family: 'Cormorant Garamond', Georgia, 'Times New Roman', serif; font-size: 40px; font-weight: 600; color: #F3E5AB; letter-spacing: 10px; display: inline-block;">
                                            ${otp}
                                        </span>
                                    </td>
                                </tr>
                            </table>

                            <p style="margin: 0; color: #9A9A9F; font-size: 12px; line-height: 1.6; text-align: center;">
                                Never share this code with anyone.<br>
                                If you didn't request this, you can safely ignore this email.
                            </p>
                        </td>
                    </tr>

                    <!-- Footer -->
                    <tr>
                        <td align="center" style="padding: 16px 24px; background-color: #0D0D0E; border-top: 1px solid #2A2A2D;" bgcolor="#0D0D0E">
                            <p style="margin: 0; color: #5D5D62; font-size: 11px; text-align: center;">
                                &copy; ${new Date().getFullYear()} Golden Table. All rights reserved.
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

export const forgotPasswordTemplate = (otp, title = "Reset YourPassword", minutes = 10) => {
    return `<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="color-scheme" content="dark">
    <title>${title}</title>
    <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&display=swap" rel="stylesheet">
</head>
<body style="margin: 0; padding: 0; background-color: #0D0D0E; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;" bgcolor="#0D0D0E">

    <!-- Hidden preheader -->
    <div style="display: none; max-height: 0; overflow: hidden; opacity: 0;">Your Golden Table code is ${otp}</div>

    <!-- Outer Wrapper Table -->
    <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #0D0D0E; padding: 20px 10px;" bgcolor="#0D0D0E">
        <tr>
            <td align="center">

                <!-- Inner Container Card -->
                <table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 480px; background-color: #161618; border: 1px solid #2A2A2D;" bgcolor="#161618">

                    <!-- Gold top line -->
                    <tr>
                        <td bgcolor="#D4AF37" style="height: 2px; line-height: 2px; font-size: 2px; background: linear-gradient(135deg, #D4AF37, #AA771C);">&nbsp;</td>
                    </tr>

                    <!-- Header / Brand -->
                    <tr>
                        <td align="center" style="padding: 36px 24px 0 24px;">
                            <div style="font-family: 'Cormorant Garamond', Georgia, 'Times New Roman', serif; font-size: 26px; letter-spacing: 6px; text-transform: uppercase; color: #D4AF37;">
                                Golden Table
                            </div>
                        </td>
                    </tr>

                    <!-- Body Content -->
                    <tr>
                        <td align="center" style="padding: 28px 28px 40px 28px;">
                            <h2 style="margin: 0 0 12px 0; color: #FFFFFF; font-family: 'Cormorant Garamond', Georgia, 'Times New Roman', serif; font-size: 30px; font-weight: 500; text-align: center;">
                                ${title}
                            </h2>
                            <p style="margin: 0 0 28px 0; color: #9A9A9F; font-size: 14px; line-height: 1.7; text-align: center;">
                                Enter the code below to verify your email address. This code expires in ${minutes} minutes.
                            </p>

                            <!-- OTP Box -->
                            <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #0D0D0E; border: 1px solid #D4AF37; margin-bottom: 28px;" bgcolor="#0D0D0E">
                                <tr>
                                    <td align="center" style="padding: 20px 10px;">
                                        <span style="font-family: 'Cormorant Garamond', Georgia, 'Times New Roman', serif; font-size: 40px; font-weight: 600; color: #F3E5AB; letter-spacing: 10px; display: inline-block;">
                                            ${otp}
                                        </span>
                                    </td>
                                </tr>
                            </table>

                            <p style="margin: 0; color: #9A9A9F; font-size: 12px; line-height: 1.6; text-align: center;">
                                Never share this code with anyone.<br>
                                If you didn't request this, you can safely ignore this email.
                            </p>
                        </td>
                    </tr>

                    <!-- Footer -->
                    <tr>
                        <td align="center" style="padding: 16px 24px; background-color: #0D0D0E; border-top: 1px solid #2A2A2D;" bgcolor="#0D0D0E">
                            <p style="margin: 0; color: #5D5D62; font-size: 11px; text-align: center;">
                                &copy; ${new Date().getFullYear()} Golden Table. All rights reserved.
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