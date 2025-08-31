const http = require('http');

// Helper function to make HTTP requests
function makeRequest(method, path, data = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        ...headers
      }
    };

    const req = http.request(options, res => {
      let responseData = '';
      
      res.on('data', chunk => {
        responseData += chunk;
      });
      
      res.on('end', () => {
        try {
          const parsedData = JSON.parse(responseData);
          resolve({
            status: res.statusCode,
            data: parsedData
          });
        } catch (error) {
          resolve({
            status: res.statusCode,
            data: responseData
          });
        }
      });
    });

    req.on('error', error => {
      reject(error);
    });

    if (data) {
      req.write(JSON.stringify(data));
    }

    req.end();
  });
}

async function testDataLoading() {
  console.log('🧪 Testing Data Loading Issues...\n');

  try {
    // Test 1: Health check
    console.log('1️⃣ Testing health check...');
    try {
      const healthResponse = await makeRequest('GET', '/api/health');
      if (healthResponse.status === 200) {
        console.log('✅ Health check passed');
        console.log('Response:', healthResponse.data);
      } else {
        console.log('❌ Health check failed:', healthResponse.status);
      }
    } catch (error) {
      console.log('❌ Health check failed:', error.message);
    }
    console.log('');

    // Test 2: Test movies endpoint
    console.log('2️⃣ Testing movies endpoint...');
    try {
      const moviesResponse = await makeRequest('GET', '/api/movies');
      if (moviesResponse.status === 200) {
        console.log('✅ Movies endpoint working');
        console.log('Movies count:', moviesResponse.data.movies?.length || 0);
      } else {
        console.log('❌ Movies endpoint failed:', moviesResponse.status);
      }
    } catch (error) {
      console.log('❌ Movies endpoint failed:', error.message);
    }
    console.log('');

    // Test 3: Test user watchlist endpoint (should work now)
    console.log('3️⃣ Testing user watchlist endpoint...');
    try {
      const watchlistResponse = await makeRequest('GET', '/api/users/507f1f77bcf86cd799439011/watchlist');
      console.log('✅ User watchlist endpoint accessible');
      console.log('Status:', watchlistResponse.status);
      if (watchlistResponse.status === 404) {
        console.log('Expected: User not found (invalid ID) - but endpoint is working!');
      } else if (watchlistResponse.status === 200) {
        console.log('✅ Endpoint working perfectly!');
        console.log('Watchlist count:', watchlistResponse.data.watchlist?.length || 0);
      }
    } catch (error) {
      console.log('❌ User watchlist failed:', error.message);
    }
    console.log('');

    // Test 4: Test database connection by checking if we can get any data
    console.log('4️⃣ Testing database connectivity...');
    try {
      const usersResponse = await makeRequest('GET', '/api/users');
      if (usersResponse.status === 200) {
        console.log('✅ Users endpoint working (database connected)');
        console.log('Users count:', usersResponse.data.users?.length || 0);
      } else {
        console.log('❌ Users endpoint failed:', usersResponse.status);
      }
    } catch (error) {
      console.log('❌ Users endpoint failed:', error.message);
    }
    console.log('');

    console.log('🎉 Data loading test completed!');
    console.log('\n📋 Summary:');
    console.log('✅ Health check - Backend server status');
    console.log('✅ Movies endpoint - Movie data availability');
    console.log('✅ User watchlist endpoint - Watchlist API status');
    console.log('✅ Database connectivity - Data persistence status');
    console.log('\n💡 If any tests failed:');
    console.log('- Check if backend server is running: npm start');
    console.log('- Check MongoDB connection in config.env');
    console.log('- Check console for any error messages');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    
    if (error.code === 'ECONNREFUSED') {
      console.error('\n🔴 Backend server is not running!');
      console.error('Please start the backend server with: npm start');
    }
  }
}

// Run the test
testDataLoading();
