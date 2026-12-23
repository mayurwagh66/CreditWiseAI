const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const isServerless = Boolean(process.env.VERCEL);
const uploadDir = isServerless ? '/tmp/creditwise_uploads' : path.join(__dirname, '..', 'uploads');

if (!isServerless && !fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// On Vercel Serverless, keep uploaded PDFs in RAM so they are parsed and discarded immediately
// without touching read-only filesystem paths.
const storage = isServerless
  ? multer.memoryStorage()
  : multer.diskStorage({
      destination: (req, file, cb) => cb(null, uploadDir),
      filename: (req, file, cb) => {
        const uniqueSuffix = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}`;
        cb(null, `report-${uniqueSuffix}.pdf`);
      },
    });

const fileFilter = (req, file, cb) => {
  const isPdfMime = file.mimetype === 'application/pdf';
  const isPdfExt = path.extname(file.originalname).toLowerCase() === '.pdf';
  if (isPdfMime && isPdfExt) {
    cb(null, true);
  } else {
    cb(new Error('Only PDF credit report files are allowed.'));
  }
};

const maxBytes = (Number(process.env.MAX_UPLOAD_MB) || (isServerless ? 4 : 10)) * 1024 * 1024;

const uploadReport = multer({
  storage,
  fileFilter,
  limits: { fileSize: maxBytes },
});

module.exports = { uploadReport, uploadDir, isServerless };
