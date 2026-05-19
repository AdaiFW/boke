# Blog System

A modern, full-stack blog management system built with Vue 3, Express, and MySQL.

## Tech Stack

**Frontend:** Vue 3 + Vite + Vue Router + Pinia + Element Plus + SCSS + Axios
**Backend:** Node.js + Express + JWT + bcryptjs
**Database:** MySQL + mysql2

## Features

- User registration/login with JWT authentication
- Article CRUD with draft/publish workflow
- Rich text editor with Markdown support
- Category & tag management
- Nested comments with replies
- Article likes & collections
- Search & filter
- Dark mode
- Responsive design
- Admin dashboard

## Project Structure

```
blog-system/
├── frontend/           # Vue 3 frontend
│   ├── src/
│   │   ├── api/        # API modules
│   │   ├── assets/     # Styles & images
│   │   ├── components/ # Reusable components
│   │   ├── router/     # Vue Router config
│   │   ├── store/      # Pinia stores
│   │   ├── utils/      # Utilities (axios, etc.)
│   │   └── views/      # Page components
│   └── package.json
├── backend/            # Express backend
│   ├── src/
│   │   ├── config/     # Database config
│   │   ├── controllers/# Route controllers
│   │   ├── middleware/  # Auth, upload, error handling
│   │   ├── routes/     # API routes
│   │   └── utils/      # Helpers
│   ├── uploads/        # Uploaded files
│   └── package.json
└── database/
    └── init.sql        # Database schema & seed data
```

## Quick Start

### Prerequisites

- Node.js >= 18
- MySQL >= 8.0

### 1. Database Setup

```bash
mysql -u root -p < database/init.sql
```

### 2. Backend Setup

```bash
cd backend
cp .env.example .env   # Edit database credentials
npm install
npm run dev             # Starts on http://localhost:3000
```

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev             # Starts on http://localhost:5173
```

### Environment Variables (backend/.env)

```env
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=blog_system
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=7d
```

## Default Account

- Username: `admin`
- Password: `admin123`
- Role: Administrator

## API Endpoints

### Users
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | /api/users/register | No | Register |
| POST | /api/users/login | No | Login |
| GET | /api/users/profile | Yes | Get profile |
| PUT | /api/users/profile | Yes | Update profile |

### Articles
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | /api/articles | No | List articles |
| GET | /api/articles/hot | No | Hot articles |
| GET | /api/articles/:id | No | Article detail |
| POST | /api/articles | Yes | Create article |
| PUT | /api/articles/:id | Yes | Update article |
| DELETE | /api/articles/:id | Yes | Delete article |
| POST | /api/articles/:id/like | Yes | Like/unlike |
| POST | /api/articles/:id/collect | Yes | Collect/uncollect |

### Categories & Tags
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET/POST | /api/categories | * | List/Create |
| PUT/DELETE | /api/categories/:id | Yes | Update/Delete |
| GET/POST | /api/tags | * | List/Create |
| PUT/DELETE | /api/tags/:id | Yes | Update/Delete |

### Comments
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | /api/comments/article/:id | No | List comments |
| POST | /api/comments/article/:id | Yes | Create comment |
| DELETE | /api/comments/:id | Yes | Delete comment |
| POST | /api/comments/:id/like | Yes | Like comment |

## License

MIT
