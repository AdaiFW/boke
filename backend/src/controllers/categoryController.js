const pool = require('../config/db');
const ApiResponse = require('../utils/response');

const categoryController = {
  async list(req, res, next) {
    try {
      const [categories] = await pool.query(
        'SELECT * FROM categories ORDER BY sort_order ASC, id ASC'
      );
      res.json(ApiResponse.success(categories));
    } catch (err) {
      next(err);
    }
  },

  async create(req, res, next) {
    try {
      const { name, description, color, sort_order } = req.body;
      const [result] = await pool.query(
        'INSERT INTO categories (name, description, color, sort_order) VALUES (?, ?, ?, ?)',
        [name, description || null, color || '#409EFF', sort_order || 0]
      );
      res.status(201).json(ApiResponse.success({ id: result.insertId }, 'Category created', 201));
    } catch (err) {
      next(err);
    }
  },

  async update(req, res, next) {
    try {
      const { id } = req.params;
      const { name, description, color, sort_order } = req.body;

      const updates = {};
      if (name !== undefined) updates.name = name;
      if (description !== undefined) updates.description = description;
      if (color !== undefined) updates.color = color;
      if (sort_order !== undefined) updates.sort_order = sort_order;

      if (Object.keys(updates).length > 0) {
        const fields = Object.keys(updates).map(k => `${k} = ?`).join(', ');
        const values = Object.values(updates);
        values.push(id);
        await pool.query(`UPDATE categories SET ${fields} WHERE id = ?`, values);
      }

      res.json(ApiResponse.success({ id: parseInt(id) }, 'Category updated'));
    } catch (err) {
      next(err);
    }
  },

  async remove(req, res, next) {
    try {
      const { id } = req.params;
      await pool.query('UPDATE articles SET category_id = NULL WHERE category_id = ?', [id]);
      await pool.query('DELETE FROM categories WHERE id = ?', [id]);
      res.json(ApiResponse.success(null, 'Category deleted'));
    } catch (err) {
      next(err);
    }
  }
};

module.exports = categoryController;
