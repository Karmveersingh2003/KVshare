const express = require('express');
const { getMessages, deleteMessage, deleteMessages } = require('../controllers/messageController');
const router = express.Router();

router.get('/:roomId', getMessages);
router.delete('/:messageId', deleteMessage);
router.post('/batch-delete', deleteMessages);

module.exports = router;
