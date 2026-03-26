# Deployment Guide

## Frontend Deployment (Vercel)

### Steps:
1. Push code to GitHub:
   ```bash
   git add .
   git commit -m "Initial commit with black/white theme and mobile responsive design"
   git remote add origin https://github.com/YOUR_USERNAME/dareja.git
   git branch -M main
   git push -u origin main
   ```

2. Deploy to Vercel:
   - Visit https://vercel.com
   - Click "New Project"
   - Import your GitHub repository
   - Set build command: `npm run build`
   - Set output directory: `.next`
   - Add environment variables:
     - `NEXT_PUBLIC_API_URL`: Your Render backend URL
   - Click "Deploy"

### Vercel Frontend URL
Once deployed, your frontend will be available at:
`https://YOUR_PROJECT_NAME.vercel.app`

---

## Backend Deployment (Render)

### Steps:
1. Create a Render account at https://render.com

2. Create a PostgreSQL database:
   - Click "New +"
   - Select "PostgreSQL"
   - Name: `darija_ai_db`
   - Region: Choose closest to you
   - Click "Create Database"

3. Deploy the backend:
   - Click "New +"
   - Select "Web Service"
   - Connect your GitHub repository
   - Name: `darija-ai-backend`
   - Environment: `Python 3`
   - Build Command: `pip install -r backend/requirements.txt`
   - Start Command: `cd backend && uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   - Add environment variable:
     - `DATABASE_URL`: Copy from your PostgreSQL service
     - `SECRET_KEY`: Generate a secure random string
     - `ENVIRONMENT`: `production`
   - Click "Create Web Service"

### Render Backend URL
Once deployed, your backend will be available at:
`https://YOUR_PROJECT_NAME.onrender.com`

---

## Environment Variables

### Frontend (.env.local)
```
NEXT_PUBLIC_API_URL=https://YOUR_BACKEND_URL.onrender.com
```

### Backend (.env)
```
DATABASE_URL=postgresql://user:password@render-db-host:5432/darija_ai_db
SECRET_KEY=your-secret-key-here
ENVIRONMENT=production
```

---

## Color Scheme
- **Light Theme**: White background (#ffffff) with black text (#000000)
- **Dark Theme**: Black background (#1a1a1a) with white text (#ffffff)

## Mobile Responsive
- Sidebar hides on mobile devices (max-width: 768px)
- Touch-friendly navigation with menu toggle
- Responsive grid layouts using Tailwind CSS breakpoints

