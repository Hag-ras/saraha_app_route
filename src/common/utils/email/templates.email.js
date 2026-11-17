import { EmailSubjectEnum } from "../../enum/email.enum.js"

const layout = ({title, message, code, footer})=>`
<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#f4f4f7;font-family:Arial,Helvetica,sans-serif;">
    <table width="100%" cellpadding="0" cellspacing="0" style="padding:30px 0;">
        <tr>
            <td align="center">
                <table width="480" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:8px;padding:30px;">
                    <tr>
                        <td align="center" style="font-size:24px;font-weight:bold;color:#4f46e5;padding-bottom:20px;">Saraha</td>
                    </tr>
                    <tr>
                        <td style="font-size:20px;font-weight:bold;color:#111827;padding-bottom:10px;">${title}</td>
                    </tr>
                    <tr>
                        <td style="font-size:15px;color:#374151;line-height:1.5;padding-bottom:20px;">${message}</td>
                    </tr>
                    <tr>
                        <td align="center" style="padding-bottom:20px;">
                            <span style="display:inline-block;font-size:28px;letter-spacing:6px;font-weight:bold;color:#111827;background:#eef2ff;padding:12px 24px;border-radius:6px;">${code}</span>
                        </td>
                    </tr>
                    <tr>
                        <td style="font-size:13px;color:#6b7280;line-height:1.5;">${footer}</td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>`

export const templates = {
    [EmailSubjectEnum.CONFIRM_EMAIL]: (data)=>layout({
        title: "Confirm your email",
        message: `Hi ${data.name || "there"}, thanks for signing up! Use the code below to confirm your email address.`,
        code: data.code,
        footer: `This code expires in ${data.expiresIn || 10} minutes. If you didn't create an account, you can ignore this email.`
    }),
    [EmailSubjectEnum.FORGOT_PASSWORD]:(data)=>layout({
        title: "Reset your password",
        message: `Hi ${data.name || "there"}, we received a request to reset your password. Use the code below to continue.`,
        code: data.code,
        footer: `This code expires in ${data.expiresIn || 10} minutes. If you didn't request a password reset, you can ignore this email and your password will stay the same.`
    })
}


