const nodemailer = require('nodemailer');

function getTransporter() {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    throw Object.assign(new Error('Email service is not configured'), { statusCode: 503 });
  }
  const port = Number(process.env.EMAIL_PORT || 587);
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port,
    secure: port === 465,
    requireTLS: port !== 465,
    auth: { user: process.env.EMAIL_USER.trim(), pass: process.env.EMAIL_PASS.trim() },
    tls: { minVersion: 'TLSv1.2' },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000
  });
}

async function sendVerificationEmail(user, token) {
  const configuredClientUrl = (process.env.CLIENT_URL || '').trim().replace(/\/+$/, '');
  const clientUrl = process.env.NODE_ENV === 'production'
    ? 'https://booki-project-ib87.vercel.app'
    : (configuredClientUrl || 'http://localhost:5173');
  const link = `${clientUrl}/verify-email?token=${encodeURIComponent(token)}`;
  const from = process.env.EMAIL_FROM || process.env.EMAIL_USER;
  await getTransporter().sendMail({
    from: `"Booki" <${from}>`,
    replyTo: process.env.EMAIL_REPLY_TO || process.env.EMAIL_USER,
    to: user.email,
    subject: 'Verify your BookStore email',
    text: `Verify your email by visiting: ${link}`,
    html: `<div style="font-family:Arial;max-width:600px;margin:auto"><h1>Welcome to BookStore!</h1><p>Please verify your email address to activate your account.</p><a href="${link}" style="display:inline-block;padding:12px 20px;background:#2563eb;color:#fff;text-decoration:none;border-radius:6px">Verify Email</a><p>This link expires in 24 hours.</p></div>`
  });
}

async function sendSubscriptionConfirmation(email) {
  await getTransporter().sendMail({
    from: `"Booki" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: 'Booki abunəliyiniz aktivləşdirildi',
    text: 'Artıq Booki abunəsisiniz. Yeni məhsullardan ilk siz xəbərdar olacaqsınız.',
    html: '<div style="font-family:Arial;max-width:600px;margin:auto"><h1>Booki-yə xoş gəlmisiniz!</h1><p>Artıq abunəsiniz və yeni məhsullardan ilk siz xəbərdar olacaqsınız.</p></div>'
  });
}

async function sendNewBookNotification(email, book) {
  await getTransporter().sendMail({
    from: `"Booki" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: `Booki-də yeni kitab: ${book.title}`,
    text: `Booki-də yeni məhsul əlavə edildi: ${book.title}. İndi kəşf edin.`,
    html: `<div style="font-family:Arial;max-width:600px;margin:auto"><h1>Yeni məhsul əlavə edildi</h1><h2>${book.title}</h2><p>${book.author}</p><p>Yeni kitabı Booki-də indi kəşf edin.</p></div>`
  });
}

async function sendOrderStatusEmail(email, order, statusLabel) {
  await getTransporter().sendMail({
    from: `"Booki" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: `Booki sifarişinizin statusu yeniləndi: ${statusLabel}`,
    text: `#${order._id.toString().slice(-8).toUpperCase()} nömrəli sifarişinizin yeni statusu: ${statusLabel}.`,
    html: `<div style="font-family:Arial;max-width:600px;margin:auto"><h1>Sifariş statusu yeniləndi</h1><p><strong>#${order._id.toString().slice(-8).toUpperCase()}</strong> nömrəli sifarişinizin yeni statusu:</p><h2>${statusLabel}</h2><p>Booki-dən alış etdiyiniz üçün təşəkkür edirik.</p></div>`
  });
}

module.exports = { sendVerificationEmail, sendSubscriptionConfirmation, sendNewBookNotification, sendOrderStatusEmail };
