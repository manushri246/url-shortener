# TinyLink - Premium Full-Stack URL Shortener Service

TinyLink is a production-ready, full-stack URL shortener application. It features an Express + MySQL API backend using Sequelize for data integrity, a premium dark-themed React + Vite client using Recharts for real-time analytics graphs, and a complete automated Postman integration test suite.

---

## Technical Stack

- **Frontend:** React (Vite), React Router v6, Axios, Recharts (data plotting), React-Toastify (toasts), Lucide-React (icons)
- **Backend:** Node.js, Express.js, Sequelize ORM, Connection Pooling (`mysql2`), `nanoid` (Base62 short codes), `express-validator` (sanitization), `express-rate-limit` (abuse protection), `morgan` (logging)
- **Database:** MySQL
- **Testing:** Postman Collection with automated test scripts

---

## Repository Directory Structure

```text
url-shortener/
├── backend/                  # Node.js + Express API Backend
│   ├── src/                  # Backend source files (models, controllers, routes, etc.)
│   ├── .env.example          # Template environment config
│   ├── package.json          # Dependencies & npm run scripts
│   └── README.md
├── frontend/                 # Vite + React Client
│   ├── src/                  # Frontend source code (pages, components, styles)
│   ├── .env.example          # Vite environment template
│   ├── package.json          # Library dependencies
│   └── README.md
├── schema.sql                 # MySQL Database initialization schema
├── url-shortener.postman_collection.json    # Postman test collection
├── url-shortener.postman_environment.json   # Postman local variables
└── README.md                  # This documentation guide
```

---

## 1. Database Setup

1. Start your local MySQL server.
2. Log in to the MySQL terminal and run the schema query to initialize the database:
   ```sql
   SOURCE C:/Users/manus/.gemini/antigravity/scratch/url-shortener/schema.sql;
   ```
   *Alternatively, import `schema.sql` using tools like MySQL Workbench, phpMyAdmin, or the command line:*
   ```bash
   mysql -u root -p < schema.sql
   ```

---

## 2. Backend API Setup

1. Open a terminal inside the `backend` folder:
   ```bash
   cd backend
   ```
2. Install npm dependencies:
   ```bash
   npm install
   ```
3. Copy the template `.env.example` to `.env` and fill in your database credentials:
   ```bash
   cp .env.example .env
   ```
4. Start the server (runs on port 5000 by default):
   ```bash
   npm run dev
   ```

### Backend Environmental Variables (`backend/.env`):
- `PORT`: Server port number (default: `5000`)
- `DB_HOST`: Host address of the MySQL database (default: `127.0.0.1`)
- `DB_USER`: Username for MySQL connection (default: `root`)
- `DB_PASSWORD`: Password for MySQL connection (default: ``)
- `DB_NAME`: Database schema name (default: `url_shortener`)
- `BASE_URL`: Public-facing domain for redirects (default: `http://localhost:5000`)

---

## 3. Frontend Client Setup

1. Open a new terminal inside the `frontend` folder:
   ```bash
   cd frontend
   ```
2. Install npm dependencies:
   ```bash
   npm install --legacy-peer-deps
   ```
3. Copy the template `.env.example` to `.env` to configure the API pointer:
   ```bash
   cp .env.example .env
   ```
4. Spin up the Vite development server:
   ```bash
   npm run dev
   ```
5. Open your browser and navigate to the local host address shown (default: `http://localhost:5173`).

### Frontend Environmental Variables (`frontend/.env`):
- `VITE_API_BASE_URL`: Pointer to the Express API server (default: `http://localhost:5000`)

---

## 4. Postman Integration Tests

The repository contains an automated Postman test collection with scripts verifying response payloads and HTTP status codes.

### Importing & Running:
1. Launch **Postman**.
2. Click **Import** in the upper-left panel.
3. Drag and drop both configuration files:
   - `url-shortener.postman_collection.json`
   - `url-shortener.postman_environment.json`
4. Select the imported environment **URL Shortener Environment** from the environment dropdown at the top-right.
5. Open the collection **URL Shortener API Tests**, click **Run Collection**, and verify that all test assertions execute and pass successfully.
