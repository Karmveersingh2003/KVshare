const express = require('express');
const { createRoom, joinRoom, getRoom, deleteRoom } = require('../controllers/roomController');
const router = express.Router();

router.post('/create', createRoom);
router.post('/join', joinRoom);
router.get('/:roomId', getRoom);
router.delete('/:roomId', deleteRoom);

module.exports = router;
