// backend/src/middleware/upload.js
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const tmpDir = path.join(__dirname, '../../uploads/tmp');
fs.mkdirSync(tmpDir, { recursive: true });

const tmpStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, tmpDir),
  filename: (_req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});

exports.csvUpload = multer({
  storage: tmpStorage,
  fileFilter: (_req, file, cb) => {
    const allowed = ['.csv', '.xlsx', '.xls'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) cb(null, true);
    else cb(new Error(`Only CSV/Excel files allowed, got ${ext}`));
  },
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
});

exports.zipUpload = multer({
  storage: tmpStorage,
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === 'application/zip' || path.extname(file.originalname) === '.zip')
      cb(null, true);
    else cb(new Error('Only ZIP files allowed'));
  },
  limits: { fileSize: 200 * 1024 * 1024 }, // 200 MB
});

exports.photoUpload = multer({
  storage: tmpStorage,
  fileFilter: (_req, file, cb) => {
    const allowed = ['.jpg', '.jpeg', '.png'];
    if (allowed.includes(path.extname(file.originalname).toLowerCase())) cb(null, true);
    else cb(new Error('Only image files (jpg, jpeg, png) allowed'));
  },
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
});
