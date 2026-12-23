require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');
const { getDummyCreditReport } = require('./services/dummyCreditAPI');
const { startReminderScheduler } = require('./services/reminderService');

const authRoutes = require('./routes/authRoutes');
const creditRoutes = require('./routes/creditRoutes');
const simulatorRoutes = require('./routes/simulatorRoutes');
const riskRoutes = require('./routes/riskRoutes');
const repaymentRoutes = require('./routes/repaymentRoutes');
const loanReadinessRoutes = require('./routes/loanReadinessRoutes');
const goalRoutes = require('./routes/goalRoutes');
const emiRoutes = require('./routes/emiRoutes');
const aiRoutes = require('./routes/aiRoutes');
const challengeRoutes = require('./routes/challengeRoutes');

const app = express();

// Security headers & CORS
app.use(helmet({ crossOriginResourcePolicy: false }));
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((s) => s.trim());

app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin || allowedOrigins.includes(origin) || origin.startsWith('http://localhost:')) {
        return cb(null, true);
      }
      return cb(new Error('Origin not allowed by CORS policy.'));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    service: 'CreditWise AI API',
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

// Simulated Credit Bureau API endpoint (clearly labeled demo data)
app.get('/api/dummy-credit-report/:id', (req, res) => {
  const report = getDummyCreditReport(req.params.id);
  res.json({
    ...report,
    disclaimer:
      'SIMULATED_DEMO data only. This is not a genuine CIBIL, Experian, Equifax, or CRIF report.',
  });
});

// Core REST API routes
app.use('/api/auth', authRoutes);
app.use('/api/credit', creditRoutes);
app.use('/api/simulator', simulatorRoutes);
app.use('/api/risk', riskRoutes);
app.use('/api/repayment', repaymentRoutes);
app.use('/api/loan-readiness', loanReadinessRoutes);
app.use('/api/goals', goalRoutes);
app.use('/api/emi', emiRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/challenges', challengeRoutes);

// Error handling
app.use(notFound);
app.use(errorHandler);

const PORT = Number(process.env.PORT) || 5000;

const startServer = async () => {
  await connectDB();
  startReminderScheduler();
  app.listen(PORT, () => {
    console.log(`CreditWise AI backend running on http://localhost:${PORT}`);
  });
};

if (require.main === module) {
  startServer();
}

module.exports = app;
