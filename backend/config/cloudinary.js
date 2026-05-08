const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const storage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => {
    const isRaw = !file.mimetype.startsWith('image/') && !file.mimetype.startsWith('video/');
    return {
      folder: `kvshare/${req.params.roomId}`,
      resource_type: isRaw ? 'raw' : 'auto',
      public_id: `${Date.now()}-${file.originalname.replace(/\s+/g, '_')}`,
    };
  },
});

module.exports = { cloudinary, storage };
