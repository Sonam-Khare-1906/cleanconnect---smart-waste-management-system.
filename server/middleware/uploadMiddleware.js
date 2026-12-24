const path = require('path');
const multer = require('multer');
const ApiError = require('../utils/ApiError');

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB per image
const MAX_FILES_PER_UPLOAD = 5;
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png']);
const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png']);

/**
 * Verifies the actual file signature (magic bytes) so renamed non-image files are rejected.
 */
function hasValidImageSignature(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 8) return false;

  // JPEG starts with FF D8 FF
  const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  if (isJpeg) return true;

  // PNG starts with 89 50 4E 47 0D 0A 1A 0A
  const isPng =
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a;
  return isPng;
}

const storage = multer.memoryStorage();

function fileFilter(_req, file, cb) {
  const ext = path.extname(file.originalname || '').toLowerCase();
  if (!ALLOWED_MIME_TYPES.has(file.mimetype) || !ALLOWED_EXTENSIONS.has(ext)) {
    return cb(new ApiError(400, 'Only JPG, JPEG, and PNG images are allowed.'));
  }
  return cb(null, true);
}

const uploader = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
    files: MAX_FILES_PER_UPLOAD,
  },
});

function validateUploadedSignatures(req, _res, next) {
  const files = Array.isArray(req.files) ? req.files : [];
  for (const file of files) {
    if (!hasValidImageSignature(file.buffer)) {
      return next(
        new ApiError(
          400,
          `Invalid image content in "${file.originalname}". Only genuine JPG and PNG files are accepted.`
        )
      );
    }
  }
  return next();
}

function createImageUploadMiddleware(fieldName) {
  const multerMiddleware = uploader.array(fieldName, MAX_FILES_PER_UPLOAD);
  return (req, res, next) => {
    multerMiddleware(req, res, (err) => {
      if (err) {
        if (err instanceof multer.MulterError) {
          if (err.code === 'LIMIT_FILE_SIZE') {
            return next(new ApiError(400, 'Each image must be 5 MB or smaller.'));
          }
          if (err.code === 'LIMIT_FILE_COUNT') {
            return next(new ApiError(400, `You can upload at most ${MAX_FILES_PER_UPLOAD} images at a time.`));
          }
          if (err.code === 'LIMIT_UNEXPECTED_FILE') {
            return next(
              new ApiError(400, `Unexpected upload field. Use "${fieldName}" for these photographs.`)
            );
          }
          return next(new ApiError(400, err.message));
        }
        return next(err);
      }
      return validateUploadedSignatures(req, res, next);
    });
  };
}

/**
 * Only runs multipart parsing when Content-Type is multipart/form-data;
 * otherwise passes JSON requests straight through to the controller.
 */
function optionalImageUpload(fieldName) {
  const uploadHandler = createImageUploadMiddleware(fieldName);
  return (req, res, next) => {
    if (req.is('multipart/form-data')) {
      return uploadHandler(req, res, next);
    }
    return next();
  };
}

module.exports = {
  MAX_FILE_SIZE_BYTES,
  MAX_FILES_PER_UPLOAD,
  hasValidImageSignature,
  uploadBeforeImages: optionalImageUpload('beforeImages'),
  uploadAfterImages: createImageUploadMiddleware('afterImages'),
  uploadBeforeImagesRequired: createImageUploadMiddleware('beforeImages'),
};
