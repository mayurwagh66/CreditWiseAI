const cron = require('node-cron');
const nodemailer = require('nodemailer');
const EMI = require('../models/EMI');
const User = require('../models/User');

let smtpTransporter = null;
let etherealTransporter = null;
let etherealAccount = null;

const isSmtpConfigured = () =>
  Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

const getTransporter = async () => {
  if (isSmtpConfigured()) {
    if (!smtpTransporter) {
      smtpTransporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT) || 587,
        secure: Number(process.env.SMTP_PORT) === 465,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });
    }
    return { transporter: smtpTransporter, mode: 'smtp' };
  }

  // Fallback to Nodemailer Ethereal test inbox so alert emails can be previewed live in dev
  try {
    if (!etherealTransporter) {
      etherealAccount = await nodemailer.createTestAccount();
      etherealTransporter = nodemailer.createTransport({
        host: etherealAccount.smtp.host,
        port: etherealAccount.smtp.port,
        secure: etherealAccount.smtp.secure,
        auth: {
          user: etherealAccount.user,
          pass: etherealAccount.pass,
        },
      });
      console.log(`Ethereal test email inbox ready (${etherealAccount.user}).`);
    }
    return { transporter: etherealTransporter, mode: 'ethereal_preview' };
  } catch (err) {
    console.warn('Ethereal unavailable, falling back to console dry-run:', err.message);
    return { transporter: null, mode: 'dry_run' };
  }
};

const getEmailStatus = () => ({
  configured: isSmtpConfigured(),
  mode: isSmtpConfigured() ? 'smtp' : 'ethereal_preview',
  host: isSmtpConfigured() ? process.env.SMTP_HOST : 'Ethereal Test Preview Inbox',
  from: process.env.SMTP_FROM || 'CreditWise AI <alerts@creditwise.ai>',
});

const wrapBrandedEmail = ({ accentColor = '#5b3df5', badgeText, title, userName, bodyHtml }) => `
  <div style="background:#f3f5fc;padding:28px 16px;font-family:'Segoe UI',Inter,Arial,sans-serif;">
    <div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:18px;border:1px solid #e2e8f0;overflow:hidden;box-shadow:0 8px 24px rgba(15,23,66,0.06);">
      <div style="background:linear-gradient(135deg,#0f163b,#1b2460);padding:20px 24px;color:#ffffff;">
        <div style="font-size:18px;font-weight:800;letter-spacing:-0.02em;">CreditWise <span style="color:#19e8e8;">AI</span></div>
        <div style="font-size:11px;color:#cbd5e1;margin-top:2px;">Smart Credit Health Alerts</div>
      </div>
      <div style="padding:24px;">
        <span style="display:inline-block;padding:4px 10px;border-radius:999px;font-size:11px;font-weight:700;background:${accentColor}1A;color:${accentColor};margin-bottom:10px;">
          ${badgeText}
        </span>
        <h2 style="margin:0 0 8px;color:#080d24;font-size:20px;font-weight:800;">${title}</h2>
        <p style="margin:0 0 16px;color:#475569;font-size:14px;line-height:1.5;">Hi <strong>${userName}</strong>,</p>
        ${bodyHtml}
        <div style="margin-top:22px;">
          <a href="${process.env.CLIENT_URL || 'http://127.0.0.1:5173'}/emi-reminders" style="display:inline-block;padding:11px 20px;border-radius:10px;background:${accentColor};color:#ffffff;text-decoration:none;font-size:13px;font-weight:700;">
            Open CreditWise AI →
          </a>
        </div>
        <p style="margin-top:20px;padding-top:14px;border-top:1px solid #e2e8f0;color:#94a3b8;font-size:11.5px;line-height:1.5;">
          CreditWise AI never auto-marks payments as paid without your explicit confirmation and never asks for PAN, Aadhaar, card PINs, or banking passwords.
        </p>
      </div>
    </div>
  </div>
`;

const dispatchEmail = async ({ to, subject, html }) => {
  const { transporter, mode } = await getTransporter();
  if (!transporter) {
    console.log(`[Email Alert DRY-RUN] To: ${to} | Subject: ${subject}`);
    return { sent: true, mode: 'dry_run', previewUrl: null };
  }

  const info = await transporter.sendMail({
    from: process.env.SMTP_FROM || 'CreditWise AI <alerts@creditwise.ai>',
    to,
    subject,
    html,
  });

  const previewUrl =
    mode === 'ethereal_preview' ? nodemailer.getTestMessageUrl(info) || null : null;

  if (previewUrl) {
    console.log(`[Email Preview] To: ${to} | Subject: ${subject} | URL: ${previewUrl}`);
  } else {
    console.log(`[Email Sent via SMTP] To: ${to} | Subject: ${subject}`);
  }

  return { sent: true, mode, previewUrl, messageId: info.messageId };
};

/**
 * Sends a single EMI / Credit Card payment reminder or overdue alert.
 */
const sendReminderEmail = async ({ to, userName, emi }) => {
  const due = new Date(emi.dueDate);
  const diffDays = Math.ceil((due - new Date()) / (1000 * 60 * 60 * 24));
  const isOverdue = emi.status === 'overdue' || diffDays < 0;
  const dueStr = due.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

  const subject = isOverdue
    ? `⚠️ Overdue Alert: ${emi.paymentName} (₹${Number(emi.amount).toLocaleString('en-IN')})`
    : `CreditWise AI Reminder: ${emi.paymentName} due on ${dueStr}`;

  const bodyHtml = `
    <p style="margin:0 0 14px;color:#334155;font-size:14px;line-height:1.5;">
      ${
        isOverdue
          ? 'This payment appears <strong>overdue</strong>. Please review and pay it promptly to help protect your repayment history.'
          : `You have an upcoming payment due ${diffDays === 0 ? '<strong>today</strong>' : `in <strong>${diffDays} day(s)</strong>`}.`
      }
    </p>
    <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:16px;font-size:13.5px;color:#0f172a;">
      <p style="margin:5px 0;"><strong>Payment:</strong> ${emi.paymentName}</p>
      <p style="margin:5px 0;"><strong>Amount:</strong> ₹${Number(emi.amount).toLocaleString('en-IN')}</p>
      <p style="margin:5px 0;"><strong>Due Date:</strong> ${dueStr}</p>
      <p style="margin:5px 0;"><strong>Status:</strong> ${isOverdue ? 'Overdue — Action Needed' : 'Pending Confirmation'}</p>
    </div>
  `;

  const html = wrapBrandedEmail({
    accentColor: isOverdue ? '#e11d48' : '#5b3df5',
    badgeText: isOverdue ? 'OVERDUE PAYMENT ALERT' : 'UPCOMING PAYMENT REMINDER',
    title: isOverdue ? 'Payment Past Due Date' : 'Upcoming EMI / Bill Reminder',
    userName,
    bodyHtml,
  });

  return dispatchEmail({ to, subject, html });
};

/**
 * Sends a digest summary email listing all pending & overdue payments.
 */
const sendSummaryDigestEmail = async ({ to, userName, emis }) => {
  const unpaid = emis.filter((e) => e.status !== 'paid');
  const overdueCount = unpaid.filter(
    (e) => e.status === 'overdue' || new Date(e.dueDate).getTime() < Date.now() - 86400000
  ).length;
  const totalUnpaid = unpaid.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);

  const rowsHtml =
    unpaid.length > 0
      ? unpaid
          .map((e) => {
            const isOd = e.status === 'overdue' || new Date(e.dueDate).getTime() < Date.now() - 86400000;
            const dStr = new Date(e.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
            return `
              <tr>
                <td style="padding:10px 8px;border-bottom:1px solid #e2e8f0;font-weight:600;color:#0f172a;">${e.paymentName}</td>
                <td style="padding:10px 8px;border-bottom:1px solid #e2e8f0;color:#475569;">${dStr}</td>
                <td style="padding:10px 8px;border-bottom:1px solid #e2e8f0;text-align:right;font-weight:700;">₹${Number(e.amount).toLocaleString('en-IN')}</td>
                <td style="padding:10px 8px;border-bottom:1px solid #e2e8f0;text-align:right;color:${isOd ? '#e11d48' : '#d97706'};font-weight:700;">${isOd ? 'Overdue' : 'Pending'}</td>
              </tr>`;
          })
          .join('')
      : `<tr><td colspan="4" style="padding:16px;text-align:center;color:#059669;font-weight:600;">All tracked payments are confirmed paid! 🎉</td></tr>`;

  const bodyHtml = `
    <p style="margin:0 0 14px;color:#334155;font-size:14px;">
      Here is your current payment alert snapshot: <strong>${unpaid.length} pending</strong> (${overdueCount} overdue) totaling <strong>₹${totalUnpaid.toLocaleString('en-IN')}</strong>.
    </p>
    <table style="width:100%;border-collapse:collapse;font-size:12.5px;background:#f8fafc;border-radius:10px;overflow:hidden;">
      <thead>
        <tr style="background:#eef2ff;color:#4328c9;text-align:left;">
          <th style="padding:9px 8px;">Payment</th>
          <th style="padding:9px 8px;">Due Date</th>
          <th style="padding:9px 8px;text-align:right;">Amount</th>
          <th style="padding:9px 8px;text-align:right;">Status</th>
        </tr>
      </thead>
      <tbody>${rowsHtml}</tbody>
    </table>
  `;

  const html = wrapBrandedEmail({
    accentColor: overdueCount > 0 ? '#e11d48' : '#5b3df5',
    badgeText: 'PAYMENT ALERT DIGEST',
    title: 'Your Upcoming EMIs & Card Bills',
    userName,
    bodyHtml,
  });

  const subject = `CreditWise AI Digest: ${unpaid.length} upcoming/pending payment(s)`;
  return dispatchEmail({ to, subject, html });
};

/**
 * Sends a high credit utilization alert email when a newly analyzed report exceeds 50%.
 */
const sendHighUtilizationAlertEmail = async ({ to, userName, utilization, outstandingBalance, creditLimit }) => {
  const targetBal = Math.round(creditLimit * 0.3);
  const bodyHtml = `
    <p style="margin:0 0 14px;color:#334155;font-size:14px;line-height:1.5;">
      Your latest analyzed credit report shows <strong>${utilization}% credit utilization</strong>, which is above the commonly recommended 30% benchmark.
    </p>
    <div style="background:#fff1f2;border:1px solid #fecdd3;border-radius:12px;padding:16px;font-size:13.5px;color:#881337;">
      <p style="margin:4px 0;"><strong>Current Used Balance:</strong> ₹${Number(outstandingBalance).toLocaleString('en-IN')}</p>
      <p style="margin:4px 0;"><strong>Credit Limit:</strong> ₹${Number(creditLimit).toLocaleString('en-IN')}</p>
      <p style="margin:4px 0;"><strong>30% Target Balance:</strong> ≤ ₹${targetBal.toLocaleString('en-IN')}</p>
    </div>
  `;

  const html = wrapBrandedEmail({
    accentColor: '#e11d48',
    badgeText: 'HIGH UTILIZATION ALERT',
    title: `Credit Utilization Reached ${utilization}%`,
    userName,
    bodyHtml,
  });

  return dispatchEmail({
    to,
    subject: `CreditWise AI Alert: High Credit Utilization (${utilization}%)`,
    html,
  });
};

/**
 * Checks pending EMIs due soon or past due and sends reminders without ever
 * auto-marking a payment as paid.
 */
const runReminderSweep = async () => {
  const results = { checked: 0, flaggedOverdue: 0, emailsSent: 0 };
  try {
    const now = new Date();
    const pendingEmis = await EMI.find({ status: { $in: ['pending', 'overdue'] } }).lean();
    results.checked = pendingEmis.length;

    for (const emi of pendingEmis) {
      const due = new Date(emi.dueDate);
      const diffDays = Math.ceil((due - now) / (1000 * 60 * 60 * 24));

      // Flag overdue for visibility (never mark as paid)
      if (diffDays < 0 && emi.status === 'pending') {
        await EMI.updateOne({ _id: emi._id }, { $set: { status: 'overdue' } });
        results.flaggedOverdue += 1;
      }

      const remindWindow = emi.reminderSettings?.daysBefore ?? 3;
      const alreadySentToday =
        emi.reminderSettings?.lastReminderSentAt &&
        Date.now() - new Date(emi.reminderSettings.lastReminderSentAt).getTime() < 20 * 60 * 60 * 1000;

      if (emi.reminderSettings?.emailEnabled && diffDays <= remindWindow && diffDays >= -7 && !alreadySentToday) {
        const user = await User.findById(emi.userId).select('name email emailRemindersEnabled').lean();
        if (user && user.emailRemindersEnabled) {
          await sendReminderEmail({ to: user.email, userName: user.name, emi });
          await EMI.updateOne(
            { _id: emi._id },
            { $set: { 'reminderSettings.lastReminderSentAt': new Date() } }
          );
          results.emailsSent += 1;
        }
      }
    }
  } catch (error) {
    console.error('Reminder sweep error:', error.message);
  }
  return results;
};

const startReminderScheduler = () => {
  // Runs daily at 09:00 AM server time
  cron.schedule('0 9 * * *', () => {
    console.log('Running scheduled EMI reminder sweep...');
    runReminderSweep();
  });
  console.log('EMI reminder scheduler initialized (daily 09:00).');
};

module.exports = {
  getEmailStatus,
  sendReminderEmail,
  sendSummaryDigestEmail,
  sendHighUtilizationAlertEmail,
  runReminderSweep,
  startReminderScheduler,
};
