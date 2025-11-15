# Database Setup Guide

## Current Issue

MongoDB is not installed locally and Docker is not available.

## Solutions

### Solution 1: MongoDB Atlas (Cloud - RECOMMENDED)

**Easiest option for immediate development**

1. Go to https://www.mongodb.com/cloud/atlas
2. Sign up for a free account
3. Create a free cluster
4. Get your connection string
5. Update `.env` file:

```
MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/brand-tracker?retryWrites=true&w=majority
```

### Solution 2: Install MongoDB Local (Windows)

1. Download MongoDB Community Edition from: https://www.mongodb.com/try/download/community
2. Run the installer
3. Accept default settings (installs to C:\Program Files\MongoDB\Server\<version>)
4. MongoDB will automatically start as a service
5. Connection string remains: `mongodb://localhost:27017/brand-tracker`

### Solution 3: Use Docker Desktop

1. Install Docker Desktop from: https://www.docker.com/products/docker-desktop
2. Start Docker Desktop
3. Run: `docker run -d --name mongodb -p 27017:27017 -v mongodb-data:/data/db mongo:latest`
4. Connection string: `mongodb://localhost:27017/brand-tracker`

## Quick Test

Once MongoDB is running, the backend will log:

```
MongoDB Connected
Server running on port 5000
```

## Data Persistence

- **Local MongoDB**: Data saved in `C:\data\db` (Windows)
- **MongoDB Atlas**: Data saved in cloud (automatic backup)
- **Docker**: Data saved in named volume `mongodb-data`

## Environment Variables Needed

Copy the following to your `.env` file:

```
# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/brand-tracker

# Server
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=7d
```

## Next Steps

1. Set up one of the database solutions above
2. Start the backend: `cd backend && npm run dev`
3. Start the frontend: `cd frontend && npm run dev`
4. Visit http://localhost:5173
