# 🚨 Database Configuration Required

## Problem

The application needs MongoDB to save data, but it's not currently set up.

## ✅ Quick Fixes

### Option 1: MongoDB Atlas (Cloud) - FASTEST ⭐

**No installation needed, instant data persistence**

```powershell
# 1. Go to https://www.mongodb.com/cloud/atlas
# 2. Sign up FREE (takes 2 minutes)
# 3. Create a M0 (free) cluster
# 4. Get connection string from "Connect Your Application"
# 5. Edit .env file and add connection string:

MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/brand-tracker?retryWrites=true&w=majority
```

### Option 2: Install MongoDB Locally

```powershell
# Download from: https://www.mongodb.com/try/download/community
# Run installer, MongoDB starts automatically as Windows Service
# .env stays as: MONGODB_URI=mongodb://localhost:27017/brand-tracker
```

### Option 3: Docker (if you have Docker Desktop)

```powershell
docker run -d --name mongodb -p 27017:27017 -v mongodb-data:/data/db mongo:latest
# Connection: mongodb://localhost:27017/brand-tracker
```

## What Happens After Setup

✅ All user data will be saved to MongoDB  
✅ Brands you create persist  
✅ Mentions are stored permanently  
✅ Alerts continue working  
✅ Demo data generation saves to database  
✅ Analytics calculations work with real data

## Start the Application

```powershell
# Terminal 1: Start Backend
cd backend
npm run dev

# Terminal 2: Start Frontend
cd frontend
npm run dev

# Then visit: http://localhost:5173
```

## Test It's Working

1. Log in or register
2. Create a brand
3. Generate demo data (Dashboard → "Generate Demo Data")
4. Check Analytics, Mentions, Alerts pages
5. **Data persists even after server restart** ✅

## Files Created

- `.env` - Configuration with MongoDB connection
- `DATABASE_SETUP.md` - Detailed setup guide
- `setup-mongodb.ps1` - Interactive setup helper

---

**⏰ Estimated time to fix: 2-5 minutes**

**Recommended: MongoDB Atlas (clouds option) - 2 minutes**
