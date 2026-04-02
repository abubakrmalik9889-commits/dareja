#!/usr/bin/env powershell
# Darija AI Deployment Script

Write-Host "🚀 Starting Darija AI Deployment..." -ForegroundColor Cyan

# Step 1: GitHub Setup
Write-Host "`n📦 Step 1: GitHub Repository Setup" -ForegroundColor Yellow
Write-Host "1. Go to https://github.com/new" -ForegroundColor White
Write-Host "2. Create repository named: darija" -ForegroundColor White
Write-Host "3. Choose: Public, no template" -ForegroundColor White
Write-Host "4. Copy HTTPS clone URL" -ForegroundColor White

$github_url = Read-Host "Enter your GitHub repo HTTPS URL (e.g., https://github.com/username/darija.git)"

# Step 2: Push to GitHub
Write-Host "`n📤 Step 2: Pushing code to GitHub..." -ForegroundColor Yellow
git remote add origin $github_url
git branch -M main
git push -u origin main

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Successfully pushed to GitHub!" -ForegroundColor Green
} else {
    Write-Host "❌ Failed to push. Check your URL and credentials." -ForegroundColor Red
    exit 1
}

# Step 3: Vercel Deployment
Write-Host "`n🌐 Step 3: Frontend Deployment (Vercel)" -ForegroundColor Yellow
Write-Host "1. Go to https://vercel.com" -ForegroundColor White
Write-Host "2. Sign in with GitHub" -ForegroundColor White
Write-Host "3. Click 'Add New...' > 'Project'" -ForegroundColor White
Write-Host "4. Import 'darija' repository" -ForegroundColor White
Write-Host "5. Leave all settings default" -ForegroundColor White
Write-Host "6. Click 'Deploy'" -ForegroundColor White

$vercel_url = Read-Host "`nEnter your Vercel frontend URL (e.g., https://darija.vercel.app)"

# Step 4: Render Backend Deployment
Write-Host "`n⚙️  Step 4: Backend Deployment (Render)" -ForegroundColor Yellow
Write-Host "1. Go to https://dashboard.render.com" -ForegroundColor White
Write-Host "2. Sign in with GitHub" -ForegroundColor White
Write-Host "3. Click 'New +' > 'PostgreSQL'" -ForegroundColor White
Write-Host "4. Name: darija_ai_db, Region: closest to you" -ForegroundColor White
Write-Host "5. Click 'Create Database'" -ForegroundColor White
Write-Host "6. Copy the connection string (DATABASE_URL)" -ForegroundColor White

$database_url = Read-Host "`nPaste your Render PostgreSQL connection string"

Write-Host "7. Click 'New +' > 'Web Service'" -ForegroundColor White
Write-Host "8. Connect your GitHub 'darija' repository" -ForegroundColor White
Write-Host "9. Set these values:" -ForegroundColor White
Write-Host "   - Name: darija-ai-backend" -ForegroundColor White
Write-Host "   - Environment: Python 3" -ForegroundColor White
Write-Host "   - Build Command: pip install -r backend/requirements.txt" -ForegroundColor White
Write-Host "   - Start Command: cd backend && uvicorn app.main:app --host 0.0.0.0 --port `$PORT" -ForegroundColor White
Write-Host "10. Add these environment variables:" -ForegroundColor White
Write-Host "    - DATABASE_URL: <paste from step 6>" -ForegroundColor White
Write-Host "    - SECRET_KEY: (generate random string)" -ForegroundColor White
Write-Host "    - ENVIRONMENT: production" -ForegroundColor White
Write-Host "11. Click 'Create Web Service'" -ForegroundColor White

$render_url = Read-Host "`nEnter your Render backend URL (e.g., https://darija-ai-backend.onrender.com)"

# Step 5: Update Environment Variables
Write-Host "`n🔧 Step 5: Updating Environment Variables" -ForegroundColor Yellow

# Update Vercel environment
Write-Host "📝 On Vercel Dashboard:" -ForegroundColor White
Write-Host "1. Go to your project settings" -ForegroundColor White
Write-Host "2. Go to 'Environment Variables'" -ForegroundColor White
Write-Host "3. Add: NEXT_PUBLIC_API_URL = $render_url" -ForegroundColor White
Write-Host "4. Redeploy the project" -ForegroundColor White

# Summary
Write-Host "`n✅ Deployment Guide Complete!" -ForegroundColor Green
Write-Host "`nYour URLs:" -ForegroundColor Cyan
Write-Host "Frontend:  $vercel_url" -ForegroundColor White
Write-Host "Backend:   $render_url" -ForegroundColor White

Write-Host "`n📚 Documentation: See DEPLOYMENT.md" -ForegroundColor Yellow
