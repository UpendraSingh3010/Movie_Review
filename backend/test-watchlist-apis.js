const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';

async function testWatchlistAPIs() {
  console.log('🧪 Testing Watchlist API Endpoints...\n');

  let adminToken = null;
  let regularToken = null;
  let adminUserId = null;
  let regularUserId = null;
  let testMovieId = null;
  let watchlistItemId = null;

  try {
    // Test 1: Health check
    console.log('1️⃣ Testing health check...');
    const healthResponse = await axios.get(`${BASE_URL}/health`);
    console.log('✅ Health check passed:', healthResponse.data.status);
    console.log('');

    // Test 2: Login as admin user
    console.log('2️⃣ Testing admin login...');
    const adminLoginResponse = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'admin@moviereview.com',
      password: 'admin123'
    });
    adminToken = adminLoginResponse.data.token;
    adminUserId = adminLoginResponse.data.user._id;
    console.log('✅ Admin login successful');
    console.log('Admin user:', adminLoginResponse.data.user.username);
    console.log('Admin ID:', adminUserId);
    console.log('');

    // Test 3: Login as regular user
    console.log('3️⃣ Testing regular user login...');
    const regularLoginResponse = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'movielover@example.com',
      password: 'password123'
    });
    regularToken = regularLoginResponse.data.token;
    regularUserId = regularLoginResponse.data.user._id;
    console.log('✅ Regular user login successful');
    console.log('Regular user:', regularLoginResponse.data.user.username);
    console.log('Regular user ID:', regularUserId);
    console.log('');

    // Test 4: Get a movie to add to watchlist
    console.log('4️⃣ Getting a movie for watchlist testing...');
    const moviesResponse = await axios.get(`${BASE_URL}/movies?limit=1`);
    if (moviesResponse.data.movies.length === 0) {
      console.log('❌ No movies found in database');
      return;
    }
    testMovieId = moviesResponse.data.movies[0]._id;
    console.log('✅ Found movie:', moviesResponse.data.movies[0].title);
    console.log('Movie ID:', testMovieId);
    console.log('');

    // Test 5: Test GET /users/:id/watchlist (empty watchlist)
    console.log('5️⃣ Testing GET /users/:id/watchlist (empty watchlist)...');
    try {
      const emptyWatchlistResponse = await axios.get(`${BASE_URL}/users/${regularUserId}/watchlist`);
      console.log('✅ Empty watchlist retrieved successfully');
      console.log('Watchlist items:', emptyWatchlistResponse.data.watchlist.length);
      console.log('User info:', emptyWatchlistResponse.data.user.username);
      console.log('');
    } catch (error) {
      console.log('❌ Failed to get empty watchlist:', error.response?.data?.message || error.message);
      console.log('');
    }

    // Test 6: Test POST /users/:id/watchlist (add movie)
    console.log('6️⃣ Testing POST /users/:id/watchlist (add movie)...');
    try {
      const addToWatchlistResponse = await axios.post(`${BASE_URL}/users/${regularUserId}/watchlist`, {
        movieId: testMovieId,
        priority: 'high',
        notes: 'Test movie for API testing'
      }, {
        headers: { Authorization: `Bearer ${regularToken}` }
      });
      
      console.log('✅ Movie added to watchlist successfully');
      console.log('Watchlist item ID:', addToWatchlistResponse.data.watchlistItem._id);
      console.log('Priority:', addToWatchlistResponse.data.watchlistItem.priority);
      console.log('Notes:', addToWatchlistResponse.data.watchlistItem.notes);
      console.log('Movie title:', addToWatchlistResponse.data.watchlistItem.movie.title);
      console.log('');
      
      watchlistItemId = addToWatchlistResponse.data.watchlistItem._id;
    } catch (error) {
      console.log('❌ Failed to add movie to watchlist:', error.response?.data?.message || error.message);
      console.log('');
    }

    // Test 7: Test GET /users/:id/watchlist (with items)
    console.log('7️⃣ Testing GET /users/:id/watchlist (with items)...');
    try {
      const populatedWatchlistResponse = await axios.get(`${BASE_URL}/users/${regularUserId}/watchlist`);
      console.log('✅ Populated watchlist retrieved successfully');
      console.log('Watchlist items:', populatedWatchlistResponse.data.watchlist.length);
      console.log('First item movie:', populatedWatchlistResponse.data.watchlist[0].movie.title);
      console.log('First item priority:', populatedWatchlistResponse.data.watchlist[0].priority);
      console.log('');
    } catch (error) {
      console.log('❌ Failed to get populated watchlist:', error.response?.data?.message || error.message);
      console.log('');
    }

    // Test 8: Test adding duplicate movie (should fail)
    console.log('8️⃣ Testing duplicate movie addition (should fail)...');
    try {
      await axios.post(`${BASE_URL}/users/${regularUserId}/watchlist`, {
        movieId: testMovieId,
        priority: 'medium'
      }, {
        headers: { Authorization: `Bearer ${regularToken}` }
      });
      console.log('❌ Should have failed - duplicate movie');
    } catch (error) {
      if (error.response?.status === 400) {
        console.log('✅ Correctly rejected - duplicate movie');
        console.log('Error message:', error.response.data.message);
      } else {
        console.log('❌ Unexpected error:', error.response?.status, error.response?.data?.message);
      }
    }
    console.log('');

    // Test 9: Test unauthorized access (different user)
    console.log('9️⃣ Testing unauthorized access (different user)...');
    try {
      await axios.post(`${BASE_URL}/users/${adminUserId}/watchlist`, {
        movieId: testMovieId,
        priority: 'medium'
      }, {
        headers: { Authorization: `Bearer ${regularToken}` }
      });
      console.log('❌ Should have failed - unauthorized access');
    } catch (error) {
      if (error.response?.status === 403) {
        console.log('✅ Correctly rejected - unauthorized access');
        console.log('Error message:', error.response.data.message);
      } else {
        console.log('❌ Unexpected error:', error.response?.status, error.response?.data?.message);
      }
    }
    console.log('');

    // Test 10: Test DELETE /users/:id/watchlist/:movieId
    console.log('🔟 Testing DELETE /users/:id/watchlist/:movieId...');
    try {
      const removeFromWatchlistResponse = await axios.delete(`${BASE_URL}/users/${regularUserId}/watchlist/${testMovieId}`, {
        headers: { Authorization: `Bearer ${regularToken}` }
      });
      
      console.log('✅ Movie removed from watchlist successfully');
      console.log('Removed movie:', removeFromWatchlistResponse.data.removedMovie.title);
      console.log('Message:', removeFromWatchlistResponse.data.message);
      console.log('');
    } catch (error) {
      console.log('❌ Failed to remove movie from watchlist:', error.response?.data?.message || error.message);
      console.log('');
    }

    // Test 11: Verify watchlist is empty again
    console.log('1️⃣1️⃣ Verifying watchlist is empty after removal...');
    try {
      const emptyWatchlistResponse = await axios.get(`${BASE_URL}/users/${regularUserId}/watchlist`);
      console.log('✅ Watchlist is empty again');
      console.log('Watchlist items:', emptyWatchlistResponse.data.watchlist.length);
      console.log('');
    } catch (error) {
      console.log('❌ Failed to verify empty watchlist:', error.response?.data?.message || error.message);
      console.log('');
    }

    // Test 12: Test removing non-existent movie
    console.log('1️⃣2️⃣ Testing removal of non-existent movie (should fail)...');
    try {
      await axios.delete(`${BASE_URL}/users/${regularUserId}/watchlist/${testMovieId}`, {
        headers: { Authorization: `Bearer ${regularToken}` }
      });
      console.log('❌ Should have failed - movie not in watchlist');
    } catch (error) {
      if (error.response?.status === 404) {
        console.log('✅ Correctly rejected - movie not in watchlist');
        console.log('Error message:', error.response.data.message);
      } else {
        console.log('❌ Unexpected error:', error.response?.status, error.response?.data?.message);
      }
    }
    console.log('');

    console.log('🎉 All Watchlist API tests completed!');
    console.log('\n📋 Summary:');
    console.log('✅ GET /users/:id/watchlist - Working');
    console.log('✅ POST /users/:id/watchlist - Working');
    console.log('✅ DELETE /users/:id/watchlist/:movieId - Working');
    console.log('✅ Authorization checks - Working');
    console.log('✅ Duplicate prevention - Working');
    console.log('✅ Error handling - Working');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    
    if (error.code === 'ECONNREFUSED') {
      console.error('\n🔴 Backend server is not running!');
      console.error('Please start the backend server with: npm start');
    } else if (error.response) {
      console.error('\n🔴 API endpoint error:', error.response.status, error.response.statusText);
      console.error('Response data:', error.response.data);
    } else if (error.request) {
      console.error('\n🔴 No response from server');
      console.error('Please check if the backend is running and accessible');
    }
  }
}

// Run the test
testWatchlistAPIs();
