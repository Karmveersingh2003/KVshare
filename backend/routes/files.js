const express = require('express');
const { uploadFile, getRoomFiles } = require('../controllers/fileController');
const upload = require('../middleware/upload');
const router = express.Router();

router.post('/upload/:roomId', upload.single('file'), uploadFile);
router.get('/:roomId', getRoomFiles);

module.exports = router;
