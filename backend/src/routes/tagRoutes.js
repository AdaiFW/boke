const express = require('express');
const router = express.Router();
const tagController = require('../controllers/tagController');
const { auth } = require('../middleware/auth');

router.get('/', tagController.list);
router.post('/', auth, tagController.create);
router.put('/:id', auth, tagController.update);
router.delete('/:id', auth, tagController.remove);

module.exports = router;
