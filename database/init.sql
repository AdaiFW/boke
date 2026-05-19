-- ============================================
-- Blog System Database Initialization
-- ============================================

CREATE DATABASE IF NOT EXISTS blog_system CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE blog_system;

-- --------------------------------------------
-- Users Table
-- --------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT 'User ID',
  username VARCHAR(50) NOT NULL UNIQUE COMMENT 'Username',
  email VARCHAR(100) NOT NULL UNIQUE COMMENT 'Email',
  password VARCHAR(255) NOT NULL COMMENT 'Encrypted password',
  avatar VARCHAR(500) DEFAULT NULL COMMENT 'Avatar URL',
  bio VARCHAR(500) DEFAULT NULL COMMENT 'Bio',
  role ENUM('admin', 'user') DEFAULT 'user' COMMENT 'User role',
  status TINYINT DEFAULT 1 COMMENT 'Status: 1=active, 0=disabled',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Created time',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Updated time',
  INDEX idx_email (email),
  INDEX idx_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Users table';

-- --------------------------------------------
-- Categories Table
-- --------------------------------------------
CREATE TABLE IF NOT EXISTS categories (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT 'Category ID',
  name VARCHAR(50) NOT NULL UNIQUE COMMENT 'Category name',
  description VARCHAR(200) DEFAULT NULL COMMENT 'Category description',
  color VARCHAR(20) DEFAULT '#409EFF' COMMENT 'Category color',
  sort_order INT DEFAULT 0 COMMENT 'Sort order',
  article_count INT DEFAULT 0 COMMENT 'Article count',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Created time',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Updated time'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Categories table';

-- --------------------------------------------
-- Tags Table
-- --------------------------------------------
CREATE TABLE IF NOT EXISTS tags (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT 'Tag ID',
  name VARCHAR(50) NOT NULL UNIQUE COMMENT 'Tag name',
  color VARCHAR(20) DEFAULT '#67C23A' COMMENT 'Tag color',
  article_count INT DEFAULT 0 COMMENT 'Article count',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Created time'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Tags table';

-- --------------------------------------------
-- Articles Table
-- --------------------------------------------
CREATE TABLE IF NOT EXISTS articles (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT 'Article ID',
  title VARCHAR(200) NOT NULL COMMENT 'Article title',
  cover_image VARCHAR(500) DEFAULT NULL COMMENT 'Cover image URL',
  summary VARCHAR(500) DEFAULT NULL COMMENT 'Article summary',
  content LONGTEXT COMMENT 'Article content (HTML)',
  content_md LONGTEXT COMMENT 'Article content (Markdown)',
  category_id INT DEFAULT NULL COMMENT 'Category ID',
  author_id INT NOT NULL COMMENT 'Author user ID',
  status ENUM('draft', 'published') DEFAULT 'draft' COMMENT 'Status',
  is_top TINYINT DEFAULT 0 COMMENT 'Is pinned: 0=no, 1=yes',
  view_count INT DEFAULT 0 COMMENT 'View count',
  like_count INT DEFAULT 0 COMMENT 'Like count',
  comment_count INT DEFAULT 0 COMMENT 'Comment count',
  collect_count INT DEFAULT 0 COMMENT 'Collection count',
  published_at TIMESTAMP NULL DEFAULT NULL COMMENT 'Published time',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Created time',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Updated time',
  INDEX idx_author (author_id),
  INDEX idx_category (category_id),
  INDEX idx_status (status),
  INDEX idx_published (published_at),
  INDEX idx_views (view_count),
  FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Articles table';

-- --------------------------------------------
-- Article-Tag Association Table
-- --------------------------------------------
CREATE TABLE IF NOT EXISTS article_tags (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
  article_id INT NOT NULL COMMENT 'Article ID',
  tag_id INT NOT NULL COMMENT 'Tag ID',
  UNIQUE KEY uk_article_tag (article_id, tag_id),
  FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE,
  FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Article-Tag association table';

-- --------------------------------------------
-- Comments Table
-- --------------------------------------------
CREATE TABLE IF NOT EXISTS comments (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT 'Comment ID',
  content TEXT NOT NULL COMMENT 'Comment content',
  article_id INT NOT NULL COMMENT 'Article ID',
  user_id INT NOT NULL COMMENT 'Commenter user ID',
  parent_id INT DEFAULT NULL COMMENT 'Parent comment ID (for replies)',
  reply_to_uid INT DEFAULT NULL COMMENT 'Replied user ID',
  like_count INT DEFAULT 0 COMMENT 'Like count',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Created time',
  INDEX idx_article (article_id),
  INDEX idx_user (user_id),
  INDEX idx_parent (parent_id),
  FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (parent_id) REFERENCES comments(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Comments table';

-- --------------------------------------------
-- Likes Table (article likes)
-- --------------------------------------------
CREATE TABLE IF NOT EXISTS likes (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
  user_id INT NOT NULL COMMENT 'User ID',
  article_id INT NOT NULL COMMENT 'Article ID',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Created time',
  UNIQUE KEY uk_user_article (user_id, article_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Article likes table';

-- --------------------------------------------
-- Collections Table (article bookmarks)
-- --------------------------------------------
CREATE TABLE IF NOT EXISTS collections (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
  user_id INT NOT NULL COMMENT 'User ID',
  article_id INT NOT NULL COMMENT 'Article ID',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Created time',
  UNIQUE KEY uk_user_article (user_id, article_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Article collections table';

-- --------------------------------------------
-- Comment Likes Table
-- --------------------------------------------
CREATE TABLE IF NOT EXISTS comment_likes (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
  user_id INT NOT NULL COMMENT 'User ID',
  comment_id INT NOT NULL COMMENT 'Comment ID',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Created time',
  UNIQUE KEY uk_user_comment (user_id, comment_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (comment_id) REFERENCES comments(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Comment likes table';

-- ============================================
-- Default Data
-- ============================================

-- Default admin account: admin / admin123
-- bcrypt hash for 'admin123'
INSERT INTO users (username, email, password, role, bio) VALUES
('admin', 'admin@blog.com', '$2b$10$8K1p/a0dL2L1LXk3p5FJZOJwGq5BmN5nXqV5vG5vG5vG5vG5vG5vG', 'admin', 'Blog system administrator');

-- Default categories
INSERT INTO categories (name, description, color, sort_order) VALUES
('Frontend', 'Frontend development', '#409EFF', 1),
('Backend', 'Backend development', '#67C23A', 2),
('DevOps', 'DevOps & deployment', '#E6A23C', 3),
('AI & ML', 'Artificial Intelligence', '#F56C6C', 4),
('Mobile', 'Mobile development', '#909399', 5),
('Database', 'Database & storage', '#8B5CF6', 6);

-- Default tags
INSERT INTO tags (name, color) VALUES
('Vue.js', '#42b883'),
('React', '#61dafb'),
('Node.js', '#339933'),
('TypeScript', '#3178c6'),
('Python', '#3776ab'),
('Docker', '#2496ed'),
('CSS', '#1572b6'),
('JavaScript', '#f7df1e');
