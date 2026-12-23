const cron = require('node-cron');
const nodemailer = require('nodemailer');
const EMI = require('../models/EMI');
const User = require('../models/User');

let transporter = null;

const getTransporter = () => {
  if (transporter) return transporter;
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    return null;
  }
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
  return transporter;
};

const sendReminderEmail = async ({ to, userName, emi }) => {
  const dueStr = new Date(emi.dueDate).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  const subject = `CreditWise AI Reminder: ${emi.paymentName} due on ${dueStr}`;
  const html = `
    <div style="font-family:Inter,Arial,sans-serif;max-width:520px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:16px;">
      <h2 style="color:#0d1333;margin:0 0 8px;">Upcoming Payment Reminder</h2>
      <p style="color:#475569;margin:0 0 16px;">Hi ${userName}, here is your scheduled reminder from <strong>CreditWise AI</strong>.</p>
      <div style="background:#f3f5fc;padding:16px;border-radius:12px;margin-bottom:16px;">
        <p style="margin:4px 0;"><strong>Payment:</strong> ${emi.paymentName}</p>
        <p style="margin:4px 0;"><strong>Amount:</strong> ₹${Number(emi.amount).toLocaleString('en-IN')}</p>
        <p style="margin:4px 0;"><strong>Due Date:</strong> ${dueStr}</p>
        <p style="margin:4px 0;"><strong>Status:</strong> Pending confirmation</p>
      </div>
      <p style="color:#64748b;font-size:12px;">Once paid, please log in to CreditWise AI to confirm and mark this payment as completed. We never auto-mark payments without your confirmation.</p>
    </div>
  `;

  const mailer = getTransporter();
  if (!mailer) {
    console.log(`[Reminder DRY-RUN] Would send email to ${to} -> ${subject}`);
    return { sent: true, mode: 'dry_run' };
  }

  await mailer.sendMail({
    from: process.env.SMTP_FROM || 'CreditWise AI <noreply@creditwise.ai>',
    to,
    subject,
    html,
  });
  return { sent: true, mode: 'smtp' };
};

/**
 * Checks pending EMIs due soon or past due and sends reminders without ever
 * auto-marking a payment as paid.
 */
const runReminderSweep = async () => {
  try {
    const now = new Date();
    const pendingEmis = await EMI.find({ status: { $in: ['pending', 'overdue'] } }).lean();

    for (const emi of pendingEmis) {
      const due = new Date(emi.dueDate);
      const diffDays = Math.ceil((due - now) / (1000 * 60 * 60 * 24));

      // Flag overdue for visibility (never mark as paid)
      if (diffDays < 0 && emi.status === 'pending') {
        await EMI.updateOne({ _id: emi._id }, { $set: { status: 'overdue' } });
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
        }
      }
    }
  } catch (error) {
    console.error('Reminder sweep error:', error.message);
  }
};

const startReminderScheduler = () => {
  // Runs daily at 09:00 AM server time
  cron.schedule('0 9 * * *', () => {
    console.log('Running scheduled EMI reminder sweep...');
    runReminderSweep();
  });
  console.log('EMI reminder scheduler initialized (daily 09:00).');
};

module.exports = { sendReminderEmail, runReminderSweep, startReminderScheduler };
