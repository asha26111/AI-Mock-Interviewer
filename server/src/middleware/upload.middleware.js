import multer from 'multer';

const storage = multer.memoryStorage();

const pdfFilter = (req, file, cb) => {
  if (file.mimetype === 'application/pdf') {
    cb(null, true);
  } else {
    const err = new Error('Only PDF files are allowed.');
    err.statusCode = 400;
    cb(err, false);
  }
};

const audioFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('audio/') || file.mimetype === 'video/webm') {
    cb(null, true);
  } else {
    const err = new Error('Only audio files are allowed.');
    err.statusCode = 400;
    cb(err, false);
  }
};

export const uploadResume = multer({
  storage,
  fileFilter: pdfFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
}).single('resume');

export const uploadAudio = multer({
  storage,
  fileFilter: audioFilter,
  limits: { fileSize: 15 * 1024 * 1024 },
}).single('audio');
