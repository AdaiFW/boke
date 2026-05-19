const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const ApiResponse = require('../utils/response');

const userController = {
  // Register
  async register(req, res, next) {
    try {
      const { username, email, password } = req.body;

      const [existing] = await pool.query(
        'SELECT id FROM users WHERE username = ? OR email = ?',
        [username, email]
      );
      if (existing.length > 0) {
        return res.status(409).json(ApiResponse.error('Username or email already exists', 409));
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const [result] = await pool.query(
        'INSERT INTO users (username, email, password) VALUES (?, ?, ?)',
        [username, email, hashedPassword]
      );

      const token = jwt.sign(
        { id: result.insertId, username, role: 'user' },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
      );

      res.status(201).json(ApiResponse.success({
        token,
        user: { id: result.insertId, username, email, avatar: null, role: 'user' }
      }, 'Registration successful', 201));
    } catch (err) {
      next(err);
    }
  },

  // Login
  async login(req, res, next) {
    try {
      const account = req.body.account || req.body.username;
      const { password } = req.body;

      const [users] = await pool.query(
        'SELECT * FROM users WHERE username = ? OR email = ?',
        [account, account]
      );

      if (users.length === 0) {
        return res.status(401).json(ApiResponse.error('Invalid credentials', 401));
      }

      const user = users[0];
      if (user.status === 0) {
        return res.status(403).json(ApiResponse.error('Account disabled', 403));
      }

      const isValid = await bcrypt.compare(password, user.password);
      if (!isValid) {
        return res.status(401).json(ApiResponse.error('Invalid credentials', 401));
      }

      const token = jwt.sign(
        { id: user.id, username: user.username, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
      );

      res.json(ApiResponse.success({
        token,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          avatar: user.avatar,
          bio: user.bio,
          role: user.role
        }
      }, 'Login successful'));
    } catch (err) {
      next(err);
    }
  },

  // Get current user profile
  async getProfile(req, res, next) {
    try {
      const [users] = await pool.query(
        'SELECT id, username, email, avatar, bio, role, created_at FROM users WHERE id = ?',
        [req.user.id]
      );
      if (users.length === 0) {
        return res.status(404).json(ApiResponse.error('User not found', 404));
      }
      res.json(ApiResponse.success(users[0]));
    } catch (err) {
      next(err);
    }
  },

  // Update profile
  async updateProfile(req, res, next) {
    try {
      const { username, bio, avatar } = req.body;
      const [users] = await pool.query('SELECT * FROM users WHERE id = ?', [req.user.id]);
      if (users.length === 0) {
        return res.status(404).json(ApiResponse.error('User not found', 404));
      }

      const updates = {};
      if (username !== undefined) updates.username = username;
      if (bio !== undefined) updates.bio = bio;
      if (avatar !== undefined) updates.avatar = avatar;

      if (Object.keys(updates).length > 0) {
        const fields = Object.keys(updates).map(k => `${k} = ?`).join(', ');
        const values = Object.values(updates);
        values.push(req.user.id);
        await pool.query(`UPDATE users SET ${fields} WHERE id = ?`, values);
      }

      const [updated] = await pool.query(
        'SELECT id, username, email, avatar, bio, role FROM users WHERE id = ?',
        [req.user.id]
      );

      res.json(ApiResponse.success(updated[0], 'Profile updated'));
    } catch (err) {
      next(err);
    }
  },

  // Get user's articles
  async getMyArticles(req, res, next) {
    try {
      const { status, page = 1, pageSize = 10 } = req.query;
      const offset = (page - 1) * pageSize;

      let whereClause = 'WHERE a.author_id = ?';
      const params = [req.user.id];

      if (status) {
        whereClause += ' AND a.status = ?';
        params.push(status);
      }

      const [countResult] = await pool.query(
        `SELECT COUNT(*) as total FROM articles a ${whereClause}`, params
      );
      const total = countResult[0].total;

      const [articles] = await pool.query(
        `SELECT a.*, c.name as category_name, u.username as author_name, u.avatar as author_avatar
         FROM articles a
         LEFT JOIN categories c ON a.category_id = c.id
         LEFT JOIN users u ON a.author_id = u.id
         ${whereClause}
         ORDER BY a.created_at DESC
         LIMIT ? OFFSET ?`,
        [...params, parseInt(pageSize), offset]
      );

      res.json(ApiResponse.paginate(articles, total, parseInt(page), parseInt(pageSize)));
    } catch (err) {
      next(err);
    }
  },

  // Get user's comments
  async getMyComments(req, res, next) {
    try {
      const { page = 1, pageSize = 10 } = req.query;
      const offset = (page - 1) * pageSize;

      const [countResult] = await pool.query(
        'SELECT COUNT(*) as total FROM comments WHERE user_id = ?', [req.user.id]
      );
      const total = countResult[0].total;

      const [comments] = await pool.query(
        `SELECT c.*, a.title as article_title, a.id as article_id
         FROM comments c
         LEFT JOIN articles a ON c.article_id = a.id
         WHERE c.user_id = ?
         ORDER BY c.created_at DESC
         LIMIT ? OFFSET ?`,
        [req.user.id, parseInt(pageSize), offset]
      );

      res.json(ApiResponse.paginate(comments, total, parseInt(page), parseInt(pageSize)));
    } catch (err) {
      next(err);
    }
  }
};

module.exports = userController;
