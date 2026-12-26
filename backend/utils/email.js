import nodemailer from 'nodemailer';

/** Escape user-controlled values before interpolating into HTML emails. */
const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[c]);

/**
 * Transactional email sender.
 * If SMTP env vars are configured it sends real email; otherwise (local
 * dev) it prints the message to the console so the flow stays testable.
 *
 * Required env for real delivery (e.g. Gmail app password or SendGrid):
 *   EMAIL_HOST, EMAIL_PORT, EMAIL_USER, EMAIL_PASS, EMAIL_FROM
 */
const isSmtpConfigured = () =>
  process.env.EMAIL_HOST && process.env.EMAIL_USER && process.env.EMAIL_PASS;

// Brevo transactional HTTP API — no IP allowlist needed (unlike SMTP relay)
const isApiConfigured = () => !!process.env.BREVO_API_KEY;

// created lazily — env vars aren't loaded yet when this module is first
// evaluated (ES imports run before server.js calls dotenv.config())
let transporter = null;
const getTransporter = () => {
  if (transporter === null && isSmtpConfigured()) {
    transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: Number(process.env.EMAIL_PORT) || 587,
      secure: Number(process.env.EMAIL_PORT) === 465,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  }
  return transporter;
};

const sendViaBrevoApi = async ({ to, subject, html }) => {
  const senderEmail = process.env.EMAIL_FROM?.match(/<(.+)>/)?.[1] ?? process.env.EMAIL_FROM;
  const senderName = process.env.EMAIL_FROM?.match(/^(.+?)\s*</)?.[1] ?? 'Furniro';

  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'api-key': process.env.BREVO_API_KEY,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      sender: { email: senderEmail, name: senderName },
      to: [{ email: to }],
      subject,
      htmlContent: html,
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Brevo API ${res.status}: ${body}`);
  }
};

const mailOptions = (to, subject, html) => ({
  from: process.env.EMAIL_FROM || 'Furniro <no-reply@furniro.com>',
  to,
  subject,
  html,
});

const deliver = async (options) => {
  // preferred path: Brevo HTTP API
  if (isApiConfigured()) {
    try {
      await sendViaBrevoApi(options);
      return { delivered: true };
    } catch (err) {
      // API rejected (e.g. IP allowlist) — fall through to SMTP if configured
      if (!getTransporter()) throw err;
      console.warn('Brevo API failed, falling back to SMTP:', err.message);
    }
  }

  const smtp = getTransporter();
  if (!smtp) {
    // dev fallback — no SMTP configured, log instead of sending
    console.log('\n📧 [dev] Email (SMTP not configured)');
    console.log(`   To: ${options.to}`);
    console.log(`   Subject: ${options.subject}\n`);
    return { delivered: false };
  }
  await smtp.sendMail(options);
  return { delivered: true };
};

export const sendWelcomeEmail = async (email, name) => {
  const firstName = esc((name || 'there').split(' ')[0]);
  return deliver(
    mailOptions(
      email,
      'Welcome to Furniro — your account is ready',
      `
      <div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto">
        <h2 style="color:#b88e2f">Welcome aboard, ${firstName}! 🛋️</h2>
        <p>Your Furniro account is all set. You can now:</p>
        <ul>
          <li>Track your orders in real time</li>
          <li>Write reviews and rate products</li>
          <li>Check out faster with saved details</li>
        </ul>
        <p style="margin:28px 0">
          <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/shop"
             style="background:#b88e2f;color:#fff;padding:12px 28px;
                    text-decoration:none;border-radius:6px;display:inline-block">
            Start shopping
          </a>
        </p>
        <p style="color:#666;font-size:13px">Happy furnishing,<br>The Furniro team</p>
      </div>`,
    ),
  );
};

export const sendEmailVerificationEmail = async (email, verifyUrl) => {
  return deliver(
    mailOptions(
      email,
      'Verify your Furniro email address',
      `
      <div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto">
        <h2 style="color:#b88e2f">Confirm your email</h2>
        <p>Thanks for joining Furniro! Please confirm this email address so we
        know it's really you. This link expires in <strong>10 minutes</strong>.</p>
        <p style="margin:28px 0">
          <a href="${verifyUrl}"
             style="background:#b88e2f;color:#fff;padding:12px 28px;
                    text-decoration:none;border-radius:6px;display:inline-block">
            Verify email
          </a>
        </p>
        <p style="color:#999;font-size:12px">Or paste this link: ${verifyUrl}</p>
      </div>`,
    ),
  );
};

export const sendPasswordResetEmail = async (email, resetUrl) => {
  const html = `
    <div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto">
      <h2 style="color:#b88e2f">Reset your Furniro password</h2>
      <p>We received a request to reset your password. Click the button below
      to choose a new one. This link expires in <strong>10 minutes</strong>.</p>
      <p style="margin:28px 0">
        <a href="${resetUrl}"
           style="background:#b88e2f;color:#fff;padding:12px 28px;
                  text-decoration:none;border-radius:6px;display:inline-block">
          Reset password
        </a>
      </p>
      <p style="color:#666;font-size:13px">If you didn't request this, you can
      safely ignore this email — your password stays unchanged.</p>
      <p style="color:#999;font-size:12px">Or paste this link: ${resetUrl}</p>
    </div>`;

  if (!getTransporter() && !process.env.BREVO_API_KEY) {
    console.log(`\n   Link: ${resetUrl}\n`);
  }

  return deliver(
    mailOptions(email, 'Reset your Furniro password', html),
  );
};

export const sendOrderConfirmationEmail = async (email, name, order) => {
  const firstName = esc((name || 'there').split(' ')[0]);
  const orderNo = order._id.toString().slice(-6).toUpperCase();
  const money = (n) => `${esc(order.currency || 'USD')} ${Number(n).toFixed(2)}`;

  const rows = (order.items || [])
    .map(
      (i) => `<tr>
        <td style="padding:6px 0">${esc(i.name)}</td>
        <td style="padding:6px 12px;text-align:center">×${i.qty}</td>
        <td style="padding:6px 0;text-align:right">${money(i.price * i.qty)}</td>
      </tr>`,
    )
    .join('');

  return deliver(
    mailOptions(
      email,
      `Order #${orderNo} confirmed — Furniro`,
      `
      <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto">
        <h2 style="color:#b88e2f">Thanks, ${firstName}! 🎉</h2>
        <p>Your order <strong>#${orderNo}</strong> has been confirmed.</p>
        <table style="width:100%;border-collapse:collapse;margin:16px 0;font-size:14px">
          ${rows}
          <tr>
            <td colspan="2" style="padding:10px 0;border-top:1px solid #ddd;text-align:right"><strong>Total</strong></td>
            <td style="padding:10px 0;border-top:1px solid #ddd;text-align:right"><strong>${money(order.total)}</strong></td>
          </tr>
        </table>
        <p style="font-size:13px;color:#666">
          Payment: <strong>${esc(order.paymentMethod)}</strong>${order.paymentStatus === 'paid' ? ' (paid)' : ''}<br>
          Shipping to: ${esc(order.shipping?.fullName)}, ${esc(order.shipping?.address)}, ${esc(order.shipping?.city)}, ${esc(order.shipping?.country)}
        </p>
        <p style="margin:24px 0">
          <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/account"
             style="background:#b88e2f;color:#fff;padding:12px 28px;
                    text-decoration:none;border-radius:6px;display:inline-block">
            Track your order
          </a>
        </p>
        <p style="color:#666;font-size:13px">Happy furnishing,<br>The Furniro team</p>
      </div>`,
    ),
  );
};
