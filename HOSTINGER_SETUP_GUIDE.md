# Chitra Crop Science — Hostinger Deployment & Setup Guide

This ZIP package contains:
- `public_html/` — Complete production React/Vite website (all 147 products, images, videos, SEO, sitemap, robots.txt, `.htaccess`, and `/admin` dashboard).
- `backend/` — Django + DRF backend & admin API (`passenger_wsgi.py`, `.env.example`, `requirements.txt`).

---

## Step 1 — Upload the Frontend (`public_html/`)
1. Log in to **Hostinger hPanel → Websites → File Manager**.
2. Open your domain's `public_html/` folder.
3. Upload **all contents inside `public_html/`** from this ZIP (including `.htaccess`, `index.html`, `assets/`, `products/`, `gallery/`, `videos/`, `images/`, `sitemap.xml`, `robots.txt`).
4. Verify your website opens at `https://chitracropscience.in` and `/products`, `/contact`, `/admin` load cleanly (handled by `.htaccess`).

---

## Step 2 — Deploy the Django Backend (`backend/`)
*(Supported on Hostinger VPS, Cloud Hosting, or Python/WSGI App)*

1. Upload `backend/` to a directory outside `public_html/` (e.g., `/home/<user>/chitra-backend/`).
2. Create a Python virtual environment and install dependencies:
   ```bash
   python3 -m venv venv
   source venv/bin/activate
   pip install -r requirements.txt
   ```
3. Copy `.env.example` to `.env` and fill in real values:
   - Generate a strong `DJANGO_SECRET_KEY`.
   - Set `DJANGO_DEBUG=False`.
   - Set `DJANGO_ALLOWED_HOSTS` and `CORS_ALLOWED_ORIGINS` to your domain.
   - Set `INITIAL_ADMIN_USERNAME=chitracrop` and a temporary `INITIAL_ADMIN_PASSWORD` (min 10 characters).
4. Run migrations and import the 147 products & company data:
   ```bash
   python manage.py migrate
   python manage.py collectstatic --noinput
   python manage.py import_initial_data
   ```
5. Create the initial `chitracrop` admin account securely from environment variables:
   ```bash
   python manage.py setup_initial_admin
   ```
   *(Or omit `INITIAL_ADMIN_PASSWORD` and run `python manage.py setup_initial_admin --generate` to generate a one-time temporary password in your terminal.)*
6. Remove `INITIAL_ADMIN_PASSWORD` from `.env` after setup.

---

## Step 3 — First-Time Admin Login (`/admin`)
1. Visit `https://chitracropscience.in/admin`.
2. Enter your **Django API Server URL** (e.g., `https://api.chitracropscience.in`).
3. Sign in with username **`chitracrop`** and your temporary initial password.
4. On first login, the dashboard will **require you to set a new strong password** (min 10 characters) before unlocking Products, Categories, Videos, Gallery, Site Settings, and Enquiries.
