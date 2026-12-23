const connectDB = require('../backend/config/db');
const app = require('../backend/server');

module.exports = async (req, res) => {
  try {
    await connectDB();
    return app(req, res);
  } catch (error) {
    console.error('Serverless startup error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Database connection unavailable. Please check MONGODB_URI and Atlas network access.',
    });
  }
};
