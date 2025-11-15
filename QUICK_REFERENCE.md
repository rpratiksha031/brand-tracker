# Quick Reference Guide - Production Features

## 🚀 Quick Start

### Development

```bash
# Terminal 1: Backend
cd backend
node server.js

# Terminal 2: Frontend
cd frontend
npm run dev

# Access: http://localhost:5173
```

### Production (Docker)

```bash
docker-compose up -d
# Access: http://localhost:3000
```

---

## 🔑 Key Endpoints

### Mentions Analytics (NEW ENHANCED)

```
GET /api/mentions/analytics?brandId=xxx&days=7
```

**Response includes:**

- ✅ Trend direction (rising/declining/stable)
- ✅ Sentiment health score
- ✅ Anomalies detected
- ✅ Time series data
- ✅ Top topics

---

## 🛡️ Security Features

### Rate Limiting

- All API routes: 100 requests/15 min
- Auth routes: 5 attempts/15 min
- Returns 429 if exceeded

### Input Validation

- Email format validation
- String length checks
- URI validation
- Enum constraints

### Headers

- XSS Protection: On
- CSRF Protection: On
- CSP: Enabled
- HSTS: Enabled

---

## 📚 New Services

### Trend Analysis

```javascript
const trendAnalysis = require("./services/trendAnalysis");

// Calculate trend
trendAnalysis.calculateTrendDirection(timeSeriesData);
// { direction, changePercent, analysis }

// Sentiment analysis
trendAnalysis.calculateSentimentTrend(sentimentData);
// { positive, negative, neutral, healthScore, sentimentScore }

// Anomalies
trendAnalysis.detectAnomalies(timeSeriesData);
// [{ date, count, zScore, type }]
```

### Platform Services

```javascript
const {
  TwitterService,
  RedditService,
} = require("./services/platformServices");

// Twitter
const twitter = new TwitterService();
await twitter.searchMentions("Brand", ["keyword"]);

// Reddit
const reddit = new RedditService();
await reddit.searchMentions("Brand", ["keyword"]);
```

---

## 📊 Analytics Dashboard Updates

**Select a brand in Analytics page to see:**

1. **Sentiment Trends**

   - Date, mention count, average sentiment
   - Visualized in table format

2. **Top Topics** (NEW)

   - Topic name and mention count
   - Sorted by frequency

3. **Platform Breakdown** (NEW)

   - Platform distribution
   - Cards showing mention counts

4. **Trend Analysis** (NEW - in API response)
   - Direction: Rising/Declining/Stable
   - Change percentage
   - Analysis text

---

## 🔗 API Integration Ready

### Enable Twitter

1. Add to `.env`:

```env
TWITTER_API_KEY=your_key
TWITTER_API_SECRET=your_secret
TWITTER_ACCESS_TOKEN=your_token
TWITTER_ACCESS_SECRET=your_secret
```

2. Run:

```bash
npm install twitter-api-v2
```

3. Auto-integrates on next restart

### Enable Reddit

1. Add to `.env`:

```env
REDDIT_CLIENT_ID=your_id
REDDIT_CLIENT_SECRET=your_secret
REDDIT_USER_AGENT=BrandTracker/1.0
```

2. Run:

```bash
npm install snoowrap
```

3. Auto-integrates on next restart

---

## 🐳 Docker Commands

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Rebuild images
docker-compose build

# Check status
docker-compose ps

# Access MongoDB
docker-compose exec mongodb mongosh
```

---

## 📝 Environment Variables

### Required

```env
JWT_SECRET=your-secret-key
MONGODB_URI=mongodb://localhost:27017/brand-tracker
```

### Optional (APIs)

```env
TWITTER_API_KEY=xxx
TWITTER_API_SECRET=xxx
REDDIT_CLIENT_ID=xxx
REDDIT_CLIENT_SECRET=xxx
```

### Frontend

```env
VITE_API_URL=http://localhost:5000/api
VITE_SERVER_URL=http://localhost:5000
```

---

## 🧪 Testing Features (Built-in)

### Generate Demo Data

1. Login to app
2. Go to Dashboard
3. Click "Generate Demo Data"
4. Instantly creates:
   - 3 sample brands
   - 90 mentions
   - 6 alerts

### Verify Analytics

1. Go to Analytics
2. Select a brand
3. Choose time period (7, 30, 90 days)
4. View trends, topics, platforms

---

## ⚠️ Common Issues & Solutions

### Rate Limit Error (429)

**Problem:** Too many requests
**Solution:** Wait 15 minutes or use different IP

### Validation Error (400)

**Problem:** Invalid input data
**Solution:** Check email format, string lengths, required fields

### Analytics Empty

**Problem:** No data for brand
**Solution:** Generate demo data or create mentions

### Port Already in Use

**Problem:** Port 5000/5173 in use
**Solution:**

```bash
# Kill process
Get-Process | Where-Object {$_.Name -eq "node"} | Stop-Process -Force

# Or change port in .env
```

---

## 📈 Performance Tips

1. **Use Time Periods**

   - Don't query all-time data
   - Use 7, 30, or 90 day windows

2. **Platform Filtering**

   - Filter by platform if possible
   - Reduces query size

3. **Sentiment Filtering**

   - Filter by sentiment type
   - Faster than full result set

4. **Caching** (Future)
   - Redis integration coming
   - Will cache analytics for 5 minutes

---

## 🎯 Feature Comparison

| Feature           | Before          | After                 |
| ----------------- | --------------- | --------------------- |
| Rate Limiting     | ❌ None         | ✅ 100 req/15min      |
| Input Validation  | ❌ Basic        | ✅ Comprehensive      |
| Analytics         | ✅ Basic        | ✅ Advanced + Trends  |
| Anomaly Detection | ❌ None         | ✅ Z-score based      |
| Real APIs         | ❌ Stub only    | ✅ Ready to integrate |
| Docker            | ❌ Manual setup | ✅ One command        |
| Trend Analysis    | ❌ None         | ✅ Rising/Declining   |
| Health Score      | ❌ None         | ✅ Excellent-Critical |

---

## 📚 File Locations

**New Files:**

- `backend/middleware/security.js` - Rate limiting & validation
- `backend/services/trendAnalysis.js` - Trend detection
- `backend/services/platformServices.js` - API stubs
- `backend/Dockerfile` - Backend image
- `frontend/Dockerfile` - Frontend image
- `docker-compose.yml` - Docker orchestration
- `PRODUCTION_ENHANCEMENTS.md` - Full documentation
- `ENHANCEMENT_SUMMARY.md` - This guide

**Modified Files:**

- `backend/routes/auth.js` - Added security
- `backend/server.js` - Added rate limiting
- `backend/controllers/mentionController.js` - Added trend analysis
- `frontend/src/pages/Analytics.jsx` - Updated UI

---

## 🎓 Learning Resources

1. **Trend Analysis Examples**

   - See: `backend/services/trendAnalysis.js`
   - Methods: calculateTrendDirection, calculateSentimentTrend, detectAnomalies

2. **API Integration Examples**

   - See: `backend/services/platformServices.js`
   - Classes: TwitterService, RedditService, GoogleNewsService

3. **Security Implementation**

   - See: `backend/middleware/security.js`
   - Patterns: Rate limiting, validation, error handling

4. **Docker Deployment**
   - See: `docker-compose.yml`
   - Commands: docker-compose up/down/logs/ps

---

## ✅ Production Checklist

Before deploying to production:

- [ ] Set JWT_SECRET to strong value
- [ ] Set NODE_ENV=production
- [ ] Configure MongoDB URL
- [ ] Add API keys if using real APIs
- [ ] Enable HTTPS
- [ ] Set up monitoring
- [ ] Configure backups
- [ ] Test rate limiting
- [ ] Run security audit
- [ ] Set up logging

---

## 📞 Quick Links

- **Main App:** http://localhost:5173
- **API Base:** http://localhost:5000/api
- **Health Check:** http://localhost:5000/health
- **Backend Logs:** `docker-compose logs backend`
- **Database:** MongoDB on port 27017

---

**Last Updated:** November 14, 2025
**Status:** ✅ Production Ready
