const express = require('express');
const router = express.Router();
const uploadController = require('../controllers/uploadController');
const upload = require('../middleware/upload');
const { auth } = require('../middleware/auth');

router.post('/image', auth, upload.single('image'), uploadController.image);
router.post('/avatar', auth, upload.single('avatar'), uploadController.avatar);

module.exports = router;
