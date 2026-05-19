const pool = require('../config/db');
const ApiResponse = require('../utils/response');

const tagController = {
  async list(req, res, next) {
    try {
      const [tags] = await pool.query(
        'SELECT * FROM tags ORDER BY article_count DESC, id ASC'
      );
      res.json(ApiResponse.success(tags));
    } catch (err) {
      next(err);
    }
  },

  async create(req, res, next) {
    try {
      const { name, color } = req.body;
      const [result] = await pool.query(
        'INSERT INTO tags (name, color) VALUES (?, ?)',
        [name, color || '#67C23A']
      );
      res.status(201).json(ApiResponse.success({ id: result.insertId }, 'Tag created', 201));
    } catch (err) {
      next(err);
    }
  },

  async update(req, res, next) {
    try {
      const { id } = req.params;
      const { name, color } = req.body;

      const updates = {};
      if (name !== undefined) updates.name = name;
      if (color !== undefined) updates.color = color;

      if (Object.keys(updates).length > 0) {
        const fields = Object.keys(updates).map(k => `${k} = ?`).join(', ');
        const values = Object.values(updates);
        values.push(id);
        await pool.query(`UPDATE tags SET ${fields} WHERE id = ?`, values);
      }

      res.json(ApiResponse.success({ id: parseInt(id) }, 'Tag updated'));
    } catch (err) {
      next(err);
    }
  },

  async remove(req, res, next) {
    try {
      const { id } = req.params;
      await pool.query('DELETE FROM article_tags WHERE tag_id = ?', [id]);
      await pool.query('DELETE FROM tags WHERE id = ?', [id]);
      res.json(ApiResponse.success(null, 'Tag deleted'));
    } catch (err) {
      next(err);
    }
  }
};

module.exports = tagController;
