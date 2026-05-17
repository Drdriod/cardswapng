import nodemailer from 'nodemailer'

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 587),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
})

export async function sendPasswordResetEmail(email: string, name: string, resetUrl: string) {
  await transporter.sendMail({
    from: process.env.SMTP_FROM || 'CardSwapNG <noreply@cardswapng.com>',
    to: email,
    subject: 'Reset your CardSwapNG password',
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:0 auto;background:#0f1612;color:#e2ede8;padding:40px;border-radius:16px;">
        <div style="text-align:center;margin-bottom:32px;">
          <div style="display:inline-flex;align-items:center;gap:8px;">
            <div style="width:36px;height:36px;background:#00e87a;border-radius:8px;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:18px;color:#000;">₮</div>
            <span style="font-size:22px;font-weight:800;color:#fff;">CardSwap<span style="color:#00e87a;">NG</span></span>
          </div>
        </div>
        <h2 style="color:#fff;font-size:24px;margin-bottom:12px;">Hey ${name},</h2>
        <p style="color:#5a7a68;line-height:1.7;margin-bottom:28px;">We received a request to reset your password. Click the button below to create a new one. This link expires in 1 hour.</p>
        <a href="${resetUrl}" style="display:block;text-align:center;background:#00e87a;color:#000;padding:16px 24px;border-radius:12px;font-weight:700;text-decoration:none;font-size:16px;margin-bottom:28px;">Reset Password</a>
        <p style="color:#3a5444;font-size:13px;line-height:1.7;">If you didn't request this, you can safely ignore this email. Your password will not change.</p>
      </div>
    `,
  })
}

export async function sendOrderUpdateEmail(
  email: string,
  name: string,
  orderId: string,
  status: string,
  note?: string
) {
  const statusMessages: Record<string, { subject: string; message: string; color: string }> = {
    REVIEWING: {
      subject: '🔍 Your order is under review — CardSwapNG',
      message: 'Our team is currently reviewing your gift card. This usually takes 5–15 minutes.',
      color: '#54a0ff',
    },
    APPROVED: {
      subject: '✅ Order approved — payment processing — CardSwapNG',
      message: 'Your gift card has been verified! We are processing your USDT payment now.',
      color: '#00e87a',
    },
    PAID: {
      subject: '💸 USDT Sent! — CardSwapNG',
      message: 'Your USDT has been sent to your wallet. Check your wallet for the transaction.',
      color: '#00e87a',
    },
    REJECTED: {
      subject: '❌ Order rejected — CardSwapNG',
      message: 'Unfortunately we could not process your gift card.',
      color: '#ff4444',
    },
  }

  const meta = statusMessages[status]
  if (!meta) return

  await transporter.sendMail({
    from: process.env.SMTP_FROM || 'CardSwapNG <noreply@cardswapng.com>',
    to: email,
    subject: meta.subject,
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:0 auto;background:#0f1612;color:#e2ede8;padding:40px;border-radius:16px;">
        <div style="text-align:center;margin-bottom:32px;">
          <div style="width:36px;height:36px;background:#00e87a;border-radius:8px;display:inline-flex;align-items:center;justify-content:center;font-weight:800;font-size:18px;color:#000;">₮</div>
        </div>
        <h2 style="color:#fff;font-size:22px;margin-bottom:12px;">Hi ${name},</h2>
        <p style="color:#5a7a68;line-height:1.7;margin-bottom:16px;">${meta.message}</p>
        ${note ? `<div style="background:#141f18;border:1px solid #1c2e22;border-radius:10px;padding:14px 18px;margin-bottom:16px;color:#5a7a68;font-size:14px;"><strong style="color:#e2ede8;">Note from admin:</strong> ${note}</div>` : ''}
        <div style="background:#141f18;border:1px solid #1c2e22;border-radius:10px;padding:14px 18px;margin-bottom:24px;">
          <span style="color:#5a7a68;font-size:13px;">Order ID</span><br/>
          <span style="font-family:monospace;color:#00e87a;font-size:15px;">${orderId}</span>
        </div>
        <a href="${process.env.NEXT_PUBLIC_APP_URL}/orders" style="display:block;text-align:center;background:#141f18;border:1px solid #1c2e22;color:#e2ede8;padding:14px 24px;border-radius:12px;font-weight:600;text-decoration:none;font-size:15px;">View Order →</a>
      </div>
    `,
  })
}
