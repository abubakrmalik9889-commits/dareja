# DEPLOYMENT GUIDE - Darija AI

## Quick Links
- GitHub: https://github.com/new
- Vercel: https://vercel.com/new
- Render: https://dashboard.render.com

---

## STEP 1: Push to GitHub

Run these commands in order:

```powershell
# Create repo first at github.com/new
# Then run these:

git remote add origin https://github.com/YOUR_USERNAME/dareja.git
git branch -M main
git push -u origin main
```

**If you get auth error:**
- Go to: https://github.com/settings/tokens
- Click "Generate new token (classic)"
- Select: repo (full control)
- Copy the token
- Use token as password when git prompts

---

## STEP 2: Deploy Frontend on Vercel

1. Go to: https://vercel.com/new
2. Click "Import Git Repository"
3. Select your `dareja` repo
4. Click "Import"
5. **Framework**: Next.js (auto-detected) ✅
6. **Environment Variable** - Add:
   - Key: `NEXT_PUBLIC_API_URL`
   - Value: (leave empty for now)
7. Click "Deploy"
8. Wait 2-3 minutes...
9. ✅ Copy your Vercel URL (e.g., https://darija.vercel.app)

---

## STEP 3: Deploy Backend on Render

### Part A: Create Database

1. Go to: https://dashboard.render.com
2. Sign in with GitHub
3. Click **"New +"** → **"PostgreSQL"**
4. Database name: `darija_ai_db`
5. User: `darija_user`
6. Region: (choose closest)
7. Click "Create Database"
8. ⚠️ **COPY the Internal Database URL** - you need this!

### Part B: Deploy Backend Service

1. Go to: https://dashboard.render.com
2. Click **"New +"** → **"Web Service"**
3. Select your `dareja` repo
4. **Name**: `darija-ai-backend`
5. **Environment**: Python 3
6. **Build Command**: 
   ```
   pip install -r backend/requirements.txt
   ```
7. **Start Command**: 
   ```
   cd backend && uvicorn app.main:app --host 0.0.0.0 --port $PORT
   ```
8. **Environment Variables** - Add these:
   
   | Key | Value |
   |-----|-------|
   | `DATABASE_URL` | Paste from Part A (Internal URL) |
   | `SECRET_KEY` | Generate: https://lastpass.com/generatepassword.php |
   | `ENVIRONMENT` | `production` |

9. Click "Create Web Service"
10. Wait 3-5 minutes for deployment
11. ✅ Copy your Render URL (e.g., https://darija-ai-backend.onrender.com)

---

## STEP 4: Connect Frontend to Backend

1. Go to your Vercel project dashboard
2. Click **"Settings"** → **"Environment Variables"**
3. Update `NEXT_PUBLIC_API_URL`:
   - Value: Your Render URL (e.g., https://darija-ai-backend.onrender.com)
4. Click **"Deployments"**
5. Find latest deployment
6. Click **"..."** → **"Redeploy"**
7. Wait for redeploy to complete

---

## DONE! 🎉

Your app is now live:

| Service | URL |
|---------|-----|
| **Frontend** | https://darija.vercel.app |
| **Backend** | https://darija-ai-backend.onrender.com |
| **Repository** | https://github.com/abubakrmalik9889-commits/dareja |

### Test It
1. Visit your Vercel URL
2. Create account
3. Check all features work
4. Render backend takes 30-60 sec on first request (cold start)

### Issues?
- Check Render logs: Dashboard → Service → Logs
- Check Vercel logs: Deployments → click deployment
- Ensure DATABASE_URL is correct on Render
- Ensure NEXT_PUBLIC_API_URL is set on Vercel

**Mobile Responsive**: ✅
**Black & White Theme**: ✅
**Production Ready**: ✅

