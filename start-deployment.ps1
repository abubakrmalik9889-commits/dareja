#!/usr/bin/env powershell
# Darija AI - Deploy to GitHub, Vercel & Render

Write-Host "
╔════════════════════════════════════════╗
║  Darija AI - Complete Deployment Guide ║
╚════════════════════════════════════════╝
" -ForegroundColor Cyan

# Configuration
$github_username = "abubakrmalik9889-commits"
$repo_name = "dareja"
$github_url = "https://github.com/$github_username/$repo_name.git"

Write-Host "
═══════════════════════════════════════════════════════════
STEP 1: Create GitHub Repository
═══════════════════════════════════════════════════════════
" -ForegroundColor Yellow

Write-Host "
1. Go to: https://github.com/new
2. Repository name: $repo_name
3. Description: Moroccan Localization Engine
4. Visibility: Public
5. Click 'Create repository'
6. DO NOT initialize with README (we already have one)

Press Enter when done..."  -ForegroundColor White
Read-Host

# Push to GitHub
Write-Host "`n📤 Pushing code to GitHub..." -ForegroundColor Cyan

try {
    git remote remove origin 2>$null
    git remote add origin $github_url
    git branch -M main
    git push -u origin main --force
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Successfully pushed to GitHub!" -ForegroundColor Green
        Write-Host "📍 Repository: $github_url" -ForegroundColor White
    } else {
        throw "Push failed"
    }
} catch {
    Write-Host "⚠️  Push may require authentication" -ForegroundColor Yellow
    Write-Host "If prompted, use:" -ForegroundColor White
    Write-Host "  - Username: $github_username" -ForegroundColor Gray
    Write-Host "  - Password: Your Personal Access Token (PAT)" -ForegroundColor Gray
    Write-Host "  - Generate PAT at: https://github.com/settings/tokens" -ForegroundColor Gray
}

Write-Host "
═══════════════════════════════════════════════════════════
STEP 2: Deploy Frontend on Vercel
═══════════════════════════════════════════════════════════
" -ForegroundColor Yellow

Write-Host "
1. Go to: https://vercel.com/new
2. Sign in with GitHub
3. Find and select the '$repo_name' repository
4. Framework Preset: Next.js (auto-detected)
5. Environment Variables - Add:
   Key: NEXT_PUBLIC_API_URL
   Value: (leave blank for now, update after backend deploys)
6. Click 'Deploy'
7. Wait for deployment to complete...

Press Enter when Vercel deployment is complete..."  -ForegroundColor White
Read-Host

$frontend_url = Read-Host "Enter your Vercel URL (e.g., https://darija.vercel.app)"

Write-Host "
═══════════════════════════════════════════════════════════
STEP 3: Deploy Backend on Render
═══════════════════════════════════════════════════════════
" -ForegroundColor Yellow

Write-Host "
PART A: Create PostgreSQL Database
─────────────────────────────────────
1. Go to: https://dashboard.render.com
2. Sign in with GitHub
3. Click 'New +' → 'PostgreSQL'
4. Fill details:
   - Name: darija_ai_db
   - Database: darija_ai_db
   - User: darija_user
   - Region: (choose closest to your location)
5. Click 'Create Database'
6. ⚠️  COPY the connection string (you'll need this!)
   Format: postgresql://user:password@host:port/dbname

PART B: Deploy Web Service
──────────────────────────
1. Go to: https://dashboard.render.com
2. Click 'New +' → 'Web Service'
3. Connect repository: Choose '$repo_name'
4. Enter settings:
   - Name: darija-ai-backend
   - Environment: Python 3
   - Build Command: pip install -r backend/requirements.txt
   - Start Command: cd backend && uvicorn app.main:app --host 0.0.0.0 --port \$PORT
5. Environment Variables (Add these):
   Key: DATABASE_URL
   Value: (paste the PostgreSQL connection string from Part A)
   
   Key: SECRET_KEY
   Value: (generate at: https://lastpass.com/generatepassword.php)
   
   Key: ENVIRONMENT
   Value: production
   
6. Click 'Create Web Service'
7. Wait for deployment...

Press Enter when Render backend deployment is complete..."  -ForegroundColor White
Read-Host

$backend_url = Read-Host "Enter your Render backend URL (e.g., https://darija-ai-backend.onrender.com)"

Write-Host "
═══════════════════════════════════════════════════════════
STEP 4: Connect Frontend to Backend
═══════════════════════════════════════════════════════════
" -ForegroundColor Yellow

Write-Host "
Update Vercel Environment Variable:
1. Go to: $frontend_url/settings/environment-variables
2. Add or update variable:
   Key: NEXT_PUBLIC_API_URL
   Value: $backend_url
3. Go to Deployments
4. Click '...' on the latest deployment
5. Click 'Redeploy'
6. Wait for redeployment to complete

Press Enter when done..."  -ForegroundColor White
Read-Host

Write-Host "
═══════════════════════════════════════════════════════════
✅ DEPLOYMENT COMPLETE!
═══════════════════════════════════════════════════════════
" -ForegroundColor Green

Write-Host "
Your Live URLs:
───────────────
Frontend:  $frontend_url
Backend:   $backend_url
Repository: $github_url

Mobile Responsive: ✅ Black & White Theme: ✅

Test your application:
1. Visit: $frontend_url
2. Create an account
3. Test all features

Troubleshooting:
- Render backend takes 30-60 sec to start first time
- Check logs on Render dashboard for errors
- Ensure DATABASE_URL is set correctly on Render
- Ensure NEXT_PUBLIC_API_URL is set on Vercel

Happy coding! 🚀
" -ForegroundColor Cyan

Write-Host "Press Enter to exit..." -ForegroundColor White
Read-Host
