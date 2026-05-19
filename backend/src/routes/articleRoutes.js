const express = require('express');
const router = express.Router();
const articleController = require('../controllers/articleController');
const { auth, optionalAuth } = require('../middleware/auth');

router.get('/', articleController.list);
router.get('/hot', articleController.hot);
router.get('/:id', optionalAuth, articleController.detail);
router.post('/', auth, articleController.create);
router.put('/:id', auth, articleController.update);
router.delete('/:id', auth, articleController.remove);
router.post('/:id/like', auth, articleController.like);
router.post('/:id/collect', auth, articleController.collect);

module.exports = router;
