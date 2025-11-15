#!/usr/bin/env pwsh
# MongoDB Setup Helper for Windows

Write-Host "==================================" -ForegroundColor Cyan
Write-Host "MongoDB Setup Helper" -ForegroundColor Cyan
Write-Host "==================================" -ForegroundColor Cyan
Write-Host ""

$options = @(
    "MongoDB Atlas (Cloud - Recommended)",
    "Install Local MongoDB",
    "Use Docker",
    "Cancel"
)

for ($i = 0; $i -lt $options.Count; $i++) {
    Write-Host "$($i+1). $($options[$i])"
}

$choice = Read-Host "Select an option (1-4)"

switch ($choice) {
    "1" {
        Write-Host ""
        Write-Host "MongoDB Atlas Setup" -ForegroundColor Green
        Write-Host "==================" -ForegroundColor Green
        Write-Host ""
        Write-Host "1. Go to: https://www.mongodb.com/cloud/atlas"
        Write-Host "2. Sign up for FREE account"
        Write-Host "3. Create a free M0 cluster"
        Write-Host "4. Click 'Connect' on your cluster"
        Write-Host "5. Choose 'Connect Your Application'"
        Write-Host "6. Copy the connection string"
        Write-Host "7. Replace 'password' and 'dbname' in the string"
        Write-Host ""
        $connectionString = Read-Host "Paste your MongoDB Atlas connection string"
        
        $envContent = @"
# MongoDB Configuration
MONGODB_URI=$connectionString

# Server Configuration
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=7d

# Feature Flags
ENABLE_DEMO_DATA=true
ENABLE_RATE_LIMITING=true
ENABLE_SENTIMENT_ANALYSIS=true
"@
        
        Set-Content -Path ".env" -Value $envContent
        Write-Host "✅ .env file updated with MongoDB Atlas connection" -ForegroundColor Green
    }
    
    "2" {
        Write-Host ""
        Write-Host "Local MongoDB Installation" -ForegroundColor Green
        Write-Host "=========================" -ForegroundColor Green
        Write-Host ""
        Write-Host "Downloading MongoDB Community Edition..."
        Write-Host "Download URL: https://www.mongodb.com/try/download/community"
        Write-Host ""
        Write-Host "After installation:"
        Write-Host "1. MongoDB will start automatically as a Windows Service"
        Write-Host "2. Connection string: mongodb://localhost:27017/brand-tracker"
        Write-Host "3. Restart the backend: npm run dev"
        Write-Host ""
        Start-Process "https://www.mongodb.com/try/download/community"
    }
    
    "3" {
        Write-Host ""
        Write-Host "Docker Setup" -ForegroundColor Green
        Write-Host "============" -ForegroundColor Green
        Write-Host ""
        Write-Host "Download Docker Desktop: https://www.docker.com/products/docker-desktop"
        Write-Host "After installation, run:"
        Write-Host ""
        Write-Host "  docker run -d --name mongodb -p 27017:27017 -v mongodb-data:/data/db mongo:latest"
        Write-Host ""
        Write-Host "Then connection string: mongodb://localhost:27017/brand-tracker"
    }
    
    "4" {
        Write-Host "Cancelled" -ForegroundColor Yellow
        exit
    }
    
    default {
        Write-Host "Invalid option" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "Setup complete! Now start your servers:" -ForegroundColor Green
Write-Host ""
Write-Host "Backend: cd backend && npm run dev"
Write-Host "Frontend: cd frontend && npm run dev"
Write-Host ""
