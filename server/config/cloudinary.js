const cloudinary = require('cloudinary').v2;
const env = require('./env');
const ApiError = require('../utils/ApiError');

const isConfigured = Boolean(
  env.cloudinary.cloudName && env.cloudinary.apiKey && env.cloudinary.apiSecret
);

if (isConfigured) {
  cloudinary.config({
    cloud_name: env.cloudinary.cloudName,
    api_key: env.cloudinary.apiKey,
    api_secret: env.cloudinary.apiSecret,
    secure: true,
  });
}

function isCloudinaryConfigured() {
  return isConfigured;
}

/**
 * Streams a validated image buffer directly to Cloudinary inside an isolated folder.
 * Never writes untrusted files to local disk and never stores binary data in MongoDB.
 */
function uploadImageBuffer(buffer, { folder = 'cleanconnect/complaints/before' } = {}) {
  if (!isConfigured) {
    throw new ApiError(
      503,
      'Image storage is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in server/.env.'
    );
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        allowed_formats: ['jpg', 'jpeg', 'png'],
        transformation: [{ width: 1600, height: 1600, crop: 'limit', quality: 'auto:good' }],
      },
      (error, result) => {
        if (error) {
          return reject(new ApiError(502, 'Failed to upload image to cloud storage.'));
        }
        return resolve({
          secureUrl: result.secure_url,
          publicId: result.public_id,
          bytes: result.bytes,
          format: result.format,
        });
      }
    );
    stream.end(buffer);
  });
}

/**
 * Best-effort cleanup of an uploaded image when a subsequent database write fails.
 */
async function deleteImage(publicId) {
  if (!isConfigured || !publicId) return;
  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
  } catch (err) {
    console.warn(`[Cloudinary] Cleanup failed for ${publicId}: ${err.message}`);
  }
}

module.exports = {
  isCloudinaryConfigured,
  uploadImageBuffer,
  deleteImage,
};
