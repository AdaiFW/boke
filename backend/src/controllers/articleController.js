const pool = require('../config/db');
const ApiResponse = require('../utils/response');

const articleController = {
  // List articles (public)
  async list(req, res, next) {
    try {
      const { page = 1, pageSize = 10, categoryId, tagId, keyword, status, sort = 'latest', authorId } = req.query;
      const offset = (page - 1) * pageSize;

      let whereClause = '';
      const params = [];
      const conditions = [];

      if (categoryId) {
        conditions.push('a.category_id = ?');
        params.push(categoryId);
      }
      if (tagId) {
        conditions.push('a.id IN (SELECT article_id FROM article_tags WHERE tag_id = ?)');
        params.push(tagId);
      }
      if (keyword) {
        conditions.push('(a.title LIKE ? OR a.summary LIKE ?)');
        params.push(`%${keyword}%`, `%${keyword}%`);
      }
      if (authorId) {
        conditions.push('a.author_id = ?');
        params.push(authorId);
      }
      if (status) {
        conditions.push('a.status = ?');
        params.push(status);
      } else {
        conditions.push("a.status = 'published'");
      }

      if (conditions.length > 0) {
        whereClause = 'WHERE ' + conditions.join(' AND ');
      }

      let orderClause = 'ORDER BY a.created_at DESC';
      if (sort === 'hot') orderClause = 'ORDER BY a.view_count DESC';
      if (sort === 'liked') orderClause = 'ORDER BY a.like_count DESC';

      const [countResult] = await pool.query(
        `SELECT COUNT(*) as total FROM articles a ${whereClause}`, params
      );
      const total = countResult[0].total;

      const [articles] = await pool.query(
        `SELECT a.id, a.title, a.cover_image, a.summary, a.category_id, a.author_id,
                a.status, a.view_count, a.like_count, a.comment_count, a.collect_count,
                a.published_at, a.created_at, a.is_top,
                c.name as category_name, c.color as category_color,
                u.username as author_name, u.avatar as author_avatar
         FROM articles a
         LEFT JOIN categories c ON a.category_id = c.id
         LEFT JOIN users u ON a.author_id = u.id
         ${whereClause}
         ${orderClause}
         LIMIT ? OFFSET ?`,
        [...params, parseInt(pageSize), offset]
      );

      // Get tags for each article
      for (const article of articles) {
        const [tags] = await pool.query(
          `SELECT t.id, t.name, t.color FROM tags t
           INNER JOIN article_tags at ON t.id = at.tag_id
           WHERE at.article_id = ?`,
          [article.id]
        );
        article.tags = tags;
      }

      res.json(ApiResponse.paginate(articles, total, parseInt(page), parseInt(pageSize)));
    } catch (err) {
      next(err);
    }
  },

  // Get article detail
  async detail(req, res, next) {
    try {
      const { id } = req.params;

      const [articles] = await pool.query(
        `SELECT a.*, c.name as category_name, c.color as category_color,
                u.username as author_name, u.avatar as author_avatar, u.bio as author_bio
         FROM articles a
         LEFT JOIN categories c ON a.category_id = c.id
         LEFT JOIN users u ON a.author_id = u.id
         WHERE a.id = ?`,
        [id]
      );

      if (articles.length === 0) {
        return res.status(404).json(ApiResponse.error('Article not found', 404));
      }

      const article = articles[0];

      // Increment view count
      await pool.query('UPDATE articles SET view_count = view_count + 1 WHERE id = ?', [id]);
      article.view_count += 1;

      // Get tags
      const [tags] = await pool.query(
        `SELECT t.id, t.name, t.color FROM tags t
         INNER JOIN article_tags at ON t.id = at.tag_id
         WHERE at.article_id = ?`,
        [id]
      );
      article.tags = tags;

      // Check if current user liked/collected
      if (req.user) {
        const [likes] = await pool.query(
          'SELECT id FROM likes WHERE user_id = ? AND article_id = ?',
          [req.user.id, id]
        );
        article.is_liked = likes.length > 0;

        const [collections] = await pool.query(
          'SELECT id FROM collections WHERE user_id = ? AND article_id = ?',
          [req.user.id, id]
        );
        article.is_collected = collections.length > 0;
      } else {
        article.is_liked = false;
        article.is_collected = false;
      }

      res.json(ApiResponse.success(article));
    } catch (err) {
      next(err);
    }
  },

  // Create article
  async create(req, res, next) {
    try {
      const { title, cover_image, summary, content, content_md, category_id, tags, status } = req.body;

      const [result] = await pool.query(
        `INSERT INTO articles (title, cover_image, summary, content, content_md, category_id, author_id, status, published_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          title, cover_image || null, summary || null, content || '', content_md || '',
          category_id || null, req.user.id, status || 'draft',
          status === 'published' ? new Date() : null
        ]
      );

      const articleId = result.insertId;

      // Handle tags
      if (tags && tags.length > 0) {
        await handleArticleTags(articleId, tags);
      }

      // Update category article count
      if (category_id && status === 'published') {
        await pool.query('UPDATE categories SET article_count = article_count + 1 WHERE id = ?', [category_id]);
      }

      res.status(201).json(ApiResponse.success({ id: articleId }, 'Article created', 201));
    } catch (err) {
      next(err);
    }
  },

  // Update article
  async update(req, res, next) {
    try {
      const { id } = req.params;
      const { title, cover_image, summary, content, content_md, category_id, tags, status } = req.body;

      const [articles] = await pool.query('SELECT * FROM articles WHERE id = ?', [id]);
      if (articles.length === 0) {
        return res.status(404).json(ApiResponse.error('Article not found', 404));
      }

      const oldArticle = articles[0];
      if (oldArticle.author_id !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json(ApiResponse.error('Permission denied', 403));
      }

      const updates = {};
      if (title !== undefined) updates.title = title;
      if (cover_image !== undefined) updates.cover_image = cover_image;
      if (summary !== undefined) updates.summary = summary;
      if (content !== undefined) updates.content = content;
      if (content_md !== undefined) updates.content_md = content_md;
      if (category_id !== undefined) updates.category_id = category_id;
      if (status !== undefined) {
        updates.status = status;
        if (status === 'published' && oldArticle.status === 'draft') {
          updates.published_at = new Date();
        }
      }

      if (Object.keys(updates).length > 0) {
        const fields = Object.keys(updates).map(k => `${k} = ?`).join(', ');
        const values = Object.values(updates);
        values.push(id);
        await pool.query(`UPDATE articles SET ${fields} WHERE id = ?`, values);
      }

      // Handle tags
      if (tags !== undefined) {
        await pool.query('DELETE FROM article_tags WHERE article_id = ?', [id]);
        if (tags.length > 0) {
          await handleArticleTags(id, tags);
        }
      }

      // Update category counts
      if (status === 'published' && oldArticle.status === 'draft') {
        if (category_id) await pool.query('UPDATE categories SET article_count = article_count + 1 WHERE id = ?', [category_id]);
      }

      res.json(ApiResponse.success({ id: parseInt(id) }, 'Article updated'));
    } catch (err) {
      next(err);
    }
  },

  // Delete article
  async remove(req, res, next) {
    try {
      const { id } = req.params;

      const [articles] = await pool.query('SELECT * FROM articles WHERE id = ?', [id]);
      if (articles.length === 0) {
        return res.status(404).json(ApiResponse.error('Article not found', 404));
      }

      const article = articles[0];
      if (article.author_id !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json(ApiResponse.error('Permission denied', 403));
      }

      await pool.query('DELETE FROM articles WHERE id = ?', [id]);

      if (article.category_id && article.status === 'published') {
        await pool.query('UPDATE categories SET article_count = GREATEST(article_count - 1, 0) WHERE id = ?', [article.category_id]);
      }

      res.json(ApiResponse.success(null, 'Article deleted'));
    } catch (err) {
      next(err);
    }
  },

  // Like article
  async like(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user.id;

      const [existing] = await pool.query(
        'SELECT id FROM likes WHERE user_id = ? AND article_id = ?',
        [userId, id]
      );

      if (existing.length > 0) {
        await pool.query('DELETE FROM likes WHERE user_id = ? AND article_id = ?', [userId, id]);
        await pool.query('UPDATE articles SET like_count = GREATEST(like_count - 1, 0) WHERE id = ?', [id]);
        res.json(ApiResponse.success({ liked: false }, 'Unliked'));
      } else {
        await pool.query('INSERT INTO likes (user_id, article_id) VALUES (?, ?)', [userId, id]);
        await pool.query('UPDATE articles SET like_count = like_count + 1 WHERE id = ?', [id]);
        res.json(ApiResponse.success({ liked: true }, 'Liked'));
      }
    } catch (err) {
      next(err);
    }
  },

  // Collect article
  async collect(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user.id;

      const [existing] = await pool.query(
        'SELECT id FROM collections WHERE user_id = ? AND article_id = ?',
        [userId, id]
      );

      if (existing.length > 0) {
        await pool.query('DELETE FROM collections WHERE user_id = ? AND article_id = ?', [userId, id]);
        await pool.query('UPDATE articles SET collect_count = GREATEST(collect_count - 1, 0) WHERE id = ?', [id]);
        res.json(ApiResponse.success({ collected: false }, 'Removed from collection'));
      } else {
        await pool.query('INSERT INTO collections (user_id, article_id) VALUES (?, ?)', [userId, id]);
        await pool.query('UPDATE articles SET collect_count = collect_count + 1 WHERE id = ?', [id]);
        res.json(ApiResponse.success({ collected: true }, 'Collected'));
      }
    } catch (err) {
      next(err);
    }
  },

  // Hot articles
  async hot(req, res, next) {
    try {
      const [articles] = await pool.query(
        `SELECT a.id, a.title, a.cover_image, a.summary, a.view_count, a.like_count, a.comment_count, a.published_at,
                u.username as author_name, u.avatar as author_avatar,
                c.name as category_name
         FROM articles a
         LEFT JOIN users u ON a.author_id = u.id
         LEFT JOIN categories c ON a.category_id = c.id
         WHERE a.status = 'published'
         ORDER BY a.view_count DESC
         LIMIT 5`
      );
      res.json(ApiResponse.success(articles));
    } catch (err) {
      next(err);
    }
  }
};

// Helper: handle article tags
async function handleArticleTags(articleId, tags) {
  for (const tag of tags) {
    let tagId;
    if (typeof tag === 'number') {
      tagId = tag;
    } else if (typeof tag === 'object' && tag.id) {
      tagId = tag.id;
    } else if (typeof tag === 'string') {
      // Find or create tag
      const [existing] = await pool.query('SELECT id FROM tags WHERE name = ?', [tag]);
      if (existing.length > 0) {
        tagId = existing[0].id;
      } else {
        const [result] = await pool.query('INSERT INTO tags (name) VALUES (?)', [tag]);
        tagId = result.insertId;
      }
    }

    if (tagId) {
      try {
        await pool.query('INSERT INTO article_tags (article_id, tag_id) VALUES (?, ?)', [articleId, tagId]);
        await pool.query('UPDATE tags SET article_count = article_count + 1 WHERE id = ?', [tagId]);
      } catch (e) {
        // ignore duplicate
      }
    }
  }
}

module.exports = articleController;
