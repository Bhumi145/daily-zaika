# Daily Zaika — Homemade Tiffin Service (Spring Boot + React + MySQL)

Full-stack web application for **Daily Zaika**, a homemade vegetarian tiffin service in Bhopal.

## Tech Stack

- **Backend (`backend/`)**: Java 21, Spring Boot 3.4, Spring Web, Spring Data JPA, Bean Validation, MySQL Connector/J
- **Frontend (`frontend/`)**: React 19, TypeScript, Vite, Tailwind CSS v4, React Router, Lucide Icons
- **Database**: MySQL 8 (`daily_zaika` database, auto-created on startup)

## Features

- **Landing Page (`/`)**: Monthly plans (₹999 / ₹3,999 / ₹4,999 Best Value) with per-plan WhatsApp enquiry buttons, rotational Breakfast/Lunch/Dinner menu, live top customer dish suggestions with voting, referral offer, payment & cancellation policy, and contact details.
- **Dish Suggestions (`/suggest`)**: Customers suggest dishes/sabzis for Breakfast, Lunch, or Dinner and upvote others' suggestions.
- **Feedback (`/feedback`)**: 1–5 star rating, category, comment, and recent customer reviews (phone numbers stay private).
- **Admin Dashboard (`/admin`)**: Password-protected dashboard with summary stats, full suggestions table (with customer phone numbers, status updates `PENDING` / `PLANNED` / `ADDED`, and delete), and feedback management.

## Run Locally

### 1. MySQL Setup

Make sure MySQL is running on `localhost:3306`. The `daily_zaika` database and tables are created automatically by Spring Boot (`createDatabaseIfNotExist=true` + Hibernate `ddl-auto=update`), or you can run `backend/sql/schema.sql` manually.

### 2. Run Spring Boot Backend

Copy `backend/src/main/resources/application-local.properties.example` to `backend/src/main/resources/application-local.properties` (this file is gitignored so your password is never pushed to GitHub) and fill in your local MySQL password and admin password:

```properties
spring.datasource.username=root
spring.datasource.password=YOUR_MYSQL_PASSWORD
app.admin.password=YOUR_ADMIN_PASSWORD
```

Then start the backend:

```bash
cd backend
mvn spring-boot:run -Dspring-boot.run.profiles=local
```

Or pass environment variables directly:

```bash
cd backend
DB_USERNAME=root DB_PASSWORD="YOUR_MYSQL_PASSWORD" ADMIN_PASSWORD="YOUR_ADMIN_PASSWORD" mvn spring-boot:run
```

Backend runs on `http://localhost:8080`.

### 3. Run React Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on `http://localhost:5173` and proxies `/api/*` requests to `http://localhost:8080`.

## Push a Clean Repo to Your GitHub Account (`Bhumi145/daily-zaika`)

To make sure your GitHub repo starts with a completely fresh git history under your own GitHub account:

1. Create an empty repository named `daily-zaika` at `https://github.com/new` under `Bhumi145`.
2. Open the downloaded/copied project folder on your computer, remove any existing `.git` folder, and initialize a fresh git repository with your own name and email:

```bash
rm -rf .git
git init -b main
git config user.name "Bhumi145"
git config user.email "your-github-email@example.com"
git add .
git commit -m "Initial commit: Daily Zaika (Spring Boot + React + MySQL)"
git remote add origin https://github.com/Bhumi145/daily-zaika.git
git push -u origin main
```

## Free Hosting Setup (No Cursor Hosting)

- **Frontend (React)**: Deploy `frontend/` on **Vercel** or **Netlify** (free). Set `VITE_API_BASE_URL` to your deployed backend URL.
- **Database (MySQL)**: Create a free MySQL database on **Aiven** (free MySQL tier) or **TiDB Cloud Serverless** (MySQL-compatible free tier).
- **Backend (Spring Boot)**: Deploy `backend/` using the included `backend/Dockerfile` on **Render** (free Web Service) or **Koyeb** (free tier). Set these environment variables:
  - `DB_URL` (JDBC URL from your cloud MySQL provider)
  - `DB_USERNAME`
  - `DB_PASSWORD`
  - `ADMIN_PASSWORD`
  - `ALLOWED_ORIGINS` (your Vercel/Netlify URL, e.g. `https://daily-zaika.vercel.app`)
  - `COOKIE_SECURE=true`
