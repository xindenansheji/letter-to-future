const nodemailer = require('nodemailer');
require('dotenv').config();

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.qq.com',
  port: parseInt(process.env.SMTP_PORT) || 465,
  secure: true,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

function buildLetterEmail(letter) {
  const senderDisplay = letter.sender_name
    ? `${letter.sender_name}（${letter.recipient_email}）`
    : letter.recipient_email;

  return {
    from: `"给未来的一封信" <${process.env.MAIL_FROM}>`,
    to: letter.recipient_email,
    subject: `📬 来自过去的信 —— ${letter.send_at ? new Date(letter.send_at).toLocaleDateString('zh-CN') : ''}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head><meta charset="utf-8"></head>
      <body style="margin:0;padding:0;background:#f5f0eb;font-family:'Georgia','Noto Serif SC',serif;">
        <table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f0eb;padding:30px 0;">
          <tr>
            <td align="center">
              <table width="560" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:16px;box-shadow:0 4px 24px rgba(0,0,0,0.06);">
                <tr>
                  <td style="padding:40px 40px 20px;text-align:center;border-bottom:1px solid #f0ebe5;">
                    <div style="font-size:36px;margin-bottom:8px;">&#9993;</div>
                    <h1 style="margin:0;font-size:22px;color:#2c3e50;font-weight:400;letter-spacing:0.05em;">给未来的一封信</h1>
                    <p style="margin:8px 0 0;font-size:13px;color:#bdc3c7;font-family:'Inter','Noto Sans SC',sans-serif;">
                      这封信穿越了时间，来到了你的面前
                    </p>
                  </td>
                </tr>
                <tr>
                  <td style="padding:30px 40px;">
                    <div style="font-size:13px;color:#7f8c8d;margin-bottom:20px;font-family:'Inter','Noto Sans SC',sans-serif;">
                      <span style="display:inline-block;margin-right:24px;">
                        <strong style="color:#2c3e50;">寄信人：</strong>${letter.sender_name || '匿名'}
                      </span>
                      <span style="display:inline-block;">
                        <strong style="color:#2c3e50;">写信时间：</strong>${new Date(letter.created_at).toLocaleDateString('zh-CN')}
                      </span>
                    </div>
                    <div style="font-size:16px;line-height:1.9;color:#2c3e50;white-space:pre-wrap;padding:20px 0;border-top:1px dashed #e8e3dd;">
                      ${letter.content.replace(/\n/g, '<br>')}
                    </div>
                  </td>
                </tr>
                <tr>
                  <td style="padding:20px 40px 40px;text-align:center;">
                    <div style="font-size:12px;color:#bdc3c7;font-family:'Inter','Noto Sans SC',sans-serif;">
                      ——— 这是来自过去的时光胶囊 · 此刻已如约抵达 ———
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `,
  };
}

async function sendLetter(letter) {
  try {
    const mailOptions = buildLetterEmail(letter);
    const info = await transporter.sendMail(mailOptions);
    console.log(`[邮件] 发送成功 → ${letter.recipient_email} | 信件ID: ${letter.id} | 消息ID: ${info.messageId}`);
    return true;
  } catch (err) {
    console.error(`[邮件] 发送失败 → ${letter.recipient_email} | 信件ID: ${letter.id} | 错误:`, err.message);
    return false;
  }
}

async function verifyTransporter() {
  try {
    await transporter.verify();
    console.log('[邮件] SMTP 连接验证成功，邮件服务已就绪');
    return true;
  } catch (err) {
    console.error('[邮件] SMTP 连接验证失败:', err.message);
    return false;
  }
}

module.exports = { sendLetter, verifyTransporter };