const pool = require('../config/db');
const ApiResponse = require('../utils/response');

const commentController = {
  // Get comments for an article (tree structure)
  async list(req, res, next) {
    try {
      const { articleId } = req.params;
      const { page = 1, pageSize = 10 } = req.query;
      const offset = (page - 1) * pageSize;

      const [countResult] = await pool.query(
        'SELECT COUNT(*) as total FROM comments WHERE article_id = ? AND parent_id IS NULL',
        [articleId]
      );
      const total = countResult[0].total;

      const [comments] = await pool.query(
        `SELECT c.*, u.username, u.avatar,
                ru.username as reply_to_username
         FROM comments c
         LEFT JOIN users u ON c.user_id = u.id
         LEFT JOIN users ru ON c.reply_to_uid = ru.id
         WHERE c.article_id = ? AND c.parent_id IS NULL
         ORDER BY c.created_at DESC
         LIMIT ? OFFSET ?`,
        [articleId, parseInt(pageSize), offset]
      );

      // Get replies for each comment
      for (const comment of comments) {
        const [replies] = await pool.query(
          `SELECT c.*, u.username, u.avatar,
                  ru.username as reply_to_username
           FROM comments c
           LEFT JOIN users u ON c.user_id = u.id
           LEFT JOIN users ru ON c.reply_to_uid = ru.id
           WHERE c.parent_id = ?
           ORDER BY c.created_at ASC`,
          [comment.id]
        );
        comment.replies = replies;
      }

      res.json(ApiResponse.paginate(comments, total, parseInt(page), parseInt(pageSize)));
    } catch (err) {
      next(err);
    }
  },

  // Create comment
  async create(req, res, next) {
    try {
      const { articleId } = req.params;
      const { content, parent_id, reply_to_uid } = req.body;

      const [result] = await pool.query(
        'INSERT INTO comments (content, article_id, user_id, parent_id, reply_to_uid) VALUES (?, ?, ?, ?, ?)',
        [content, articleId, req.user.id, parent_id || null, reply_to_uid || null]
      );

      // Update article comment count
      await pool.query(
        'UPDATE articles SET comment_count = comment_count + 1 WHERE id = ?',
        [articleId]
      );

      // Fetch created comment with user info
      const [comments] = await pool.query(
        `SELECT c.*, u.username, u.avatar
         FROM comments c
         LEFT JOIN users u ON c.user_id = u.id
         WHERE c.id = ?`,
        [result.insertId]
      );

      res.status(201).json(ApiResponse.success(comments[0], 'Comment created', 201));
    } catch (err) {
      next(err);
    }
  },

  // Delete comment
  async remove(req, res, next) {
    try {
      const { id } = req.params;

      const [comments] = await pool.query('SELECT * FROM comments WHERE id = ?', [id]);
      if (comments.length === 0) {
        return res.status(404).json(ApiResponse.error('Comment not found', 404));
      }

      const comment = comments[0];
      if (comment.user_id !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json(ApiResponse.error('Permission denied', 403));
      }

      // Count replies
      const [replies] = await pool.query(
        'SELECT COUNT(*) as count FROM comments WHERE parent_id = ?', [id]
      );
      const deleteCount = 1 + replies[0].count;

      await pool.query('DELETE FROM comments WHERE id = ? OR parent_id = ?', [id, id]);

      await pool.query(
        'UPDATE articles SET comment_count = GREATEST(comment_count - ?, 0) WHERE id = ?',
        [deleteCount, comment.article_id]
      );

      res.json(ApiResponse.success(null, 'Comment deleted'));
    } catch (err) {
      next(err);
    }
  },

  // Like comment
  async like(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user.id;

      const [existing] = await pool.query(
        'SELECT id FROM comment_likes WHERE user_id = ? AND comment_id = ?',
        [userId, id]
      );

      if (existing.length > 0) {
        await pool.query('DELETE FROM comment_likes WHERE user_id = ? AND comment_id = ?', [userId, id]);
        await pool.query('UPDATE comments SET like_count = GREATEST(like_count - 1, 0) WHERE id = ?', [id]);
        res.json(ApiResponse.success({ liked: false }, 'Unliked'));
      } else {
        await pool.query('INSERT INTO comment_likes (user_id, comment_id) VALUES (?, ?)', [userId, id]);
        await pool.query('UPDATE comments SET like_count = like_count + 1 WHERE id = ?', [id]);
        res.json(ApiResponse.success({ liked: true }, 'Liked'));
      }
    } catch (err) {
      next(err);
    }
  }
};

module.exports = commentController;
