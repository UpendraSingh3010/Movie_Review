# 🔍 Watchlist Data Loading Troubleshooting Guide

## 🚨 **Issue: Watchlist data is not loading**

### **🔍 Step-by-Step Debugging:**

#### **1. Check Backend Server Status**
```bash
cd backend
npm start
```
- Ensure the backend server is running on port 5000
- Check for any error messages in the terminal

#### **2. Test Backend Endpoints**
```bash
cd backend
node test-data-loading.js
```
This will test:
- ✅ Health check
- ✅ Movies endpoint
- ✅ User watchlist endpoint
- ✅ Database connectivity

#### **3. Check Frontend Console**
1. Open browser developer tools (F12)
2. Go to Console tab
3. Navigate to `/watchlist` page
4. Look for debug messages starting with 🔍

**Expected Console Output:**
```
🔍 Watchlist useEffect triggered
isAuthenticated: true
user: {_id: "...", username: "..."}
getWatchlist function: function
✅ Calling getWatchlist with userId: ...
🔍 MovieContext: getWatchlist called with userId: ...
✅ MovieContext: Setting loading state and making API call
✅ MovieContext: API response received: {...}
✅ MovieContext: Setting loading to false
```

#### **4. Check Authentication Status**
- Ensure you are logged in
- Check if `user` object exists in AuthContext
- Verify `isAuthenticated` is `true`

#### **5. Check Network Tab**
1. Open browser developer tools (F12)
2. Go to Network tab
3. Navigate to `/watchlist` page
4. Look for API calls to `/api/users/:userId/watchlist`
5. Check response status and data

#### **6. Common Issues & Solutions:**

| Issue | Symptom | Solution |
|-------|---------|----------|
| **Backend not running** | Console shows "ECONNREFUSED" | Start backend: `npm start` |
| **Not logged in** | Console shows "❌ Not calling getWatchlist" | Login first |
| **Invalid user ID** | API returns 404 | Check user authentication |
| **Database connection** | API returns 500 | Check MongoDB connection |
| **Route not found** | API returns 404 | Check backend route configuration |

#### **7. Database Check**
```bash
# Check if watchlist data exists
cd backend
node -e "
const mongoose = require('mongoose');
const Watchlist = require('./models/Watchlist');
require('dotenv').config();

mongoose.connect(process.env.MONGODB_URI)
  .then(async () => {
    const count = await Watchlist.countDocuments();
    console.log('Total watchlist items:', count);
    
    const sample = await Watchlist.findOne().populate('movie');
    console.log('Sample watchlist item:', sample);
    
    process.exit(0);
  })
  .catch(err => {
    console.error('Database error:', err);
    process.exit(1);
  });
"
```

#### **8. Frontend State Check**
Add this to your Watchlist component temporarily:
```javascript
console.log('🔍 Current state:');
console.log('watchlist:', watchlist);
console.log('loading:', loading);
console.log('error:', error);
console.log('filteredWatchlist:', filteredWatchlist);
```

#### **9. Quick Fixes to Try:**

1. **Clear browser cache and reload**
2. **Logout and login again**
3. **Check if you have any movies in your watchlist**
4. **Verify the backend server is running**
5. **Check MongoDB connection string in `config.env`**

#### **10. Expected Behavior:**

- **Loading State**: Shows spinner while fetching data
- **Success State**: Displays watchlist movies in grid
- **Empty State**: Shows "Your watchlist is empty" message
- **Error State**: Shows error message with retry button

### **📞 Still Having Issues?**

If the problem persists after following these steps:

1. **Check backend logs** for any error messages
2. **Verify MongoDB connection** in `config.env`
3. **Ensure all routes are properly registered** in `server.js`
4. **Check if the user has any watchlist items** in the database

### **🔧 Debug Commands:**

```bash
# Test backend health
curl http://localhost:5000/api/health

# Test watchlist endpoint (replace USER_ID with actual ID)
curl http://localhost:5000/api/users/USER_ID/watchlist

# Check backend server status
netstat -an | grep :5000
```

---

**💡 Pro Tip:** Most watchlist loading issues are caused by either the backend not running or authentication problems. Start with the backend server and work your way up to the frontend.
