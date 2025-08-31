# 🚨 Movie Review Platform - Troubleshooting Guide

## 🔍 **Current Issue: GET /movies/:id API Not Working**

### **Problem Description**
The frontend is unable to fetch movie details when clicking on movie posters. The API endpoint `GET /movies/:id` is not responding properly.

---

## 🧪 **Step-by-Step Diagnosis**

### **1. Check Backend Server Status**
```bash
# Navigate to backend directory
cd backend

# Check if server is running
npm start

# Expected output:
# Server running on port 5000
# Connected to MongoDB
```

### **2. Test Backend API Endpoints**
```bash
# Run the test script
node test-api.js

# Expected output:
# 🧪 Testing Movie Review Platform API...
# ✅ Health check passed: { status: 'OK', timestamp: '...' }
# ✅ Movies API working. Found X movies
# ✅ Movie detail API working: [Movie Title]
# ✅ Reviews API working. Found X reviews
# ✅ Test endpoint working: Movies API is working
```

### **3. Check Frontend Console**
Open browser developer tools and look for:
- Network tab: API request/response details
- Console tab: Error messages and debug logs
- Check if proxy is working (requests should go to localhost:5000)

---

## 🚨 **Common Issues & Solutions**

### **Issue 1: Backend Server Not Running**
**Symptoms:**
- `ECONNREFUSED` errors
- "No response from server" messages
- Frontend shows loading indefinitely

**Solution:**
```bash
cd backend
npm install  # Install dependencies if needed
npm start    # Start the server
```

### **Issue 2: MongoDB Connection Failed**
**Symptoms:**
- Backend starts but shows "MongoDB connection error"
- API endpoints return 500 errors

**Solution:**
1. Check `backend/config.env` file
2. Verify MongoDB connection string
3. Ensure MongoDB Atlas is accessible
4. Check network connectivity

### **Issue 3: CORS Issues**
**Symptoms:**
- Browser console shows CORS errors
- API calls fail with preflight errors

**Solution:**
Backend is already configured with CORS for localhost:3000. If issues persist:
```javascript
// In backend/server.js, update CORS configuration
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
  credentials: true
}));
```

### **Issue 4: Proxy Configuration**
**Symptoms:**
- Frontend makes requests to wrong URL
- API calls go to localhost:3000 instead of localhost:5000

**Solution:**
Frontend `package.json` already has:
```json
{
  "proxy": "http://localhost:5000"
}
```

---

## 🔧 **Debug Tools Available**

### **1. Backend Test Script**
```bash
cd backend
node test-api.js
```

### **2. Frontend Debug Component**
- Look for the 🐛 button in bottom-right corner
- Shows API status and test results
- Available in development mode

### **3. Enhanced Logging**
- Backend routes have console.log statements
- Frontend MovieContext has detailed error logging
- Check both terminal and browser console

---

## 📋 **API Endpoints to Test**

### **Health Check**
```bash
GET http://localhost:5000/api/health
```

### **Get All Movies**
```bash
GET http://localhost:5000/api/movies?limit=5
```

### **Get Specific Movie**
```bash
GET http://localhost:5000/api/movies/[MOVIE_ID]
```

### **Get Movie Reviews**
```bash
GET http://localhost:5000/api/reviews/movie/[MOVIE_ID]
```

### **Test Endpoint**
```bash
GET http://localhost:5000/api/movies/test
```

---

## 🎯 **Quick Fix Checklist**

- [ ] Backend server running on port 5000
- [ ] MongoDB connection successful
- [ ] Frontend proxy configured correctly
- [ ] API endpoints responding
- [ ] No CORS errors in browser
- [ ] Movie data exists in database
- [ ] Frontend routes configured properly

---

## 📞 **If All Else Fails**

1. **Check the debug component** (🐛 button) for real-time API status
2. **Review console logs** in both terminal and browser
3. **Verify database** has sample data (run seed.js if needed)
4. **Test API endpoints** manually with curl or Postman
5. **Check network tab** in browser dev tools for request details

---

## 🔄 **Reset & Restart Process**

```bash
# 1. Stop all servers (Ctrl+C)

# 2. Clear any cached data
cd backend
rm -rf node_modules package-lock.json
npm install

cd ../frontend
rm -rf node_modules package-lock.json
npm install

# 3. Start backend first
cd backend
npm start

# 4. Start frontend in new terminal
cd frontend
npm start

# 5. Test API endpoints
cd backend
node test-api.js
```

---

## 📊 **Expected Behavior After Fix**

✅ **Backend:** Server running on port 5000 with MongoDB connected  
✅ **API:** All endpoints responding with proper data  
✅ **Frontend:** Movie posters clickable and navigating to detail pages  
✅ **Console:** No API errors, successful data fetching  
✅ **Navigation:** Smooth routing between movie list and detail views  

---

**Last Updated:** Current session  
**Status:** 🔴 Needs investigation  
**Priority:** High - Core functionality broken
