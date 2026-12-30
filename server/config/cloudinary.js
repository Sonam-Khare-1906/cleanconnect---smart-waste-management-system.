
const cloudinary = require('cloudinary').v2;
const env = require('./env');
const ApiError = require('../utils/ApiError');

// Safe diagnostic check: never print actual credentials
console.log('[Cloudinary Check]', {
  cloudNameLoaded: Boolean(env.cloudinary.cloudName),
  apiKeyLoaded: Boolean(env.cloudinary.apiKey),
  apiSecretLoaded: Boolean(env.cloudinary.apiSecret),
});

const isConfigured = Boolean(
  env.cloudinary.cloudName &&
  env.cloudinary.apiKey &&
  env.cloudinary.apiSecret
);

if (isConfigured) {
  cloudinary.config({
    cloud_name: env.cloudinary.cloudName,
    api_key: env.cloudinary.apiKey,
    api_secret: env.cloudinary.apiSecret,
    secure: true,
  });

  console.log('[Cloudinary] Configuration loaded successfully.');
} else {
  console.error('[Cloudinary] Configuration is incomplete.');
}

function isCloudinaryConfigured() {
  return isConfigured;
}

/**
 * Upload validated image buffer directly to Cloudinary.
 */
function uploadImageBuffer(
  buffer,
  { folder = 'cleanconnect/complaints/before' } = {}
) {
  if (!isConfigured) {
    throw new ApiError(
      503,
      'Image storage is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in Render Environment Variables.'
    );
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        allowed_formats: ['jpg', 'jpeg', 'png'],
        transformation: [
          {
            width: 1600,
            height: 1600,
            crop: 'limit',
            quality: 'auto:good',
          },
        ],
      },
      (error, result) => {
        if (error) {
          console.error('[Cloudinary] Upload failed:', error.message);

          return reject(
            new ApiError(502, 'Failed to upload image to cloud storage.')
          );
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
 * Best-effort cleanup if a database write fails.
 */
async function deleteImage(publicId) {
  if (!isConfigured || !publicId) return;

  try {
    await cloudinary.uploader.destroy(publicId, {
      resource_type: 'image',
    });
  } catch (err) {
    console.warn(
      `[Cloudinary] Cleanup failed for ${publicId}: ${err.message}`
    );
  }
}

module.exports = {
  isCloudinaryConfigured,
  uploadImageBuffer,
  deleteImage,
};
