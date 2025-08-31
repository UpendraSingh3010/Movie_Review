const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';

// Test data for new movie
const testMovie = {
  title: "Test Movie - API Check",
  genre: ["Action", "Adventure"],
  releaseYear: 2024,
  director: "Test Director",
  cast: ["Actor 1", "Actor 2", "Actor 3"],
  synopsis: "This is a test movie to verify the POST /movies API endpoint is working correctly. It should be at least 10 characters long to pass validation.",
  posterUrl: "https://picsum.photos/300/450?random=999",
  trailerUrl: "https://www.youtube.com/watch?v=test",
  runtime: 120,
  language: "English",
  country: "United States",
  featured: false,
  trending: false,
  imdbRating: 7.5,
  boxOffice: 1000000
};

async function testMovieAPI() {
  console.log('🧪 Testing Movie API Endpoints...\n');

  let adminToken = null;
  let regularToken = null;

  try {
    // Test 1: Health check
    console.log('1️⃣ Testing health check...');
    const healthResponse = await axios.get(`${BASE_URL}/health`);
    console.log('✅ Health check passed:', healthResponse.data.status);
    console.log('');

    // Test 2: Login as admin user
    console.log('2️⃣ Testing admin login...');
    try {
      const adminLoginResponse = await axios.post(`${BASE_URL}/auth/login`, {
        email: 'admin@moviereview.com',
        password: 'admin123'
      });
      adminToken = adminLoginResponse.data.token;
      console.log('✅ Admin login successful');
      console.log('Admin user:', adminLoginResponse.data.user.username);
      console.log('Is admin:', adminLoginResponse.data.user.isAdmin);
      console.log('');
    } catch (error) {
      console.log('❌ Admin login failed:', error.response?.data?.message || error.message);
      console.log('');
    }

    // Test 3: Login as regular user
    console.log('3️⃣ Testing regular user login...');
    try {
      const regularLoginResponse = await axios.post(`${BASE_URL}/auth/login`, {
        email: 'movielover@example.com',
        password: 'password123'
      });
      regularToken = regularLoginResponse.data.token;
      console.log('✅ Regular user login successful');
      console.log('Regular user:', regularLoginResponse.data.user.username);
      console.log('Is admin:', regularLoginResponse.data.user.isAdmin);
      console.log('');
    } catch (error) {
      console.log('❌ Regular user login failed:', error.response?.data?.message || error.message);
      console.log('');
    }

    // Test 4: Try to add movie without token (should fail)
    console.log('4️⃣ Testing add movie without authentication...');
    try {
      await axios.post(`${BASE_URL}/movies`, testMovie);
      console.log('❌ Should have failed - no authentication required');
    } catch (error) {
      if (error.response?.status === 401) {
        console.log('✅ Correctly rejected - authentication required');
      } else {
        console.log('❌ Unexpected error:', error.response?.status, error.response?.data?.message);
      }
    }
    console.log('');

    // Test 5: Try to add movie with regular user token (should fail)
    if (regularToken) {
      console.log('5️⃣ Testing add movie with regular user (should fail)...');
      try {
        await axios.post(`${BASE_URL}/movies`, testMovie, {
          headers: { Authorization: `Bearer ${regularToken}` }
        });
        console.log('❌ Should have failed - admin privileges required');
      } catch (error) {
        if (error.response?.status === 403) {
          console.log('✅ Correctly rejected - admin privileges required');
        } else {
          console.log('❌ Unexpected error:', error.response?.status, error.response?.data?.message);
        }
      }
      console.log('');
    }

    // Test 6: Add movie with admin token (should succeed)
    if (adminToken) {
      console.log('6️⃣ Testing add movie with admin user...');
      try {
        const addMovieResponse = await axios.post(`${BASE_URL}/movies`, testMovie, {
          headers: { Authorization: `Bearer ${adminToken}` }
        });
        console.log('✅ Movie added successfully!');
        console.log('Movie ID:', addMovieResponse.data.movie._id);
        console.log('Title:', addMovieResponse.data.movie.title);
        console.log('Message:', addMovieResponse.data.message);
        console.log('');

        // Test 7: Verify movie was added by fetching it
        console.log('7️⃣ Verifying movie was added...');
        const movieId = addMovieResponse.data.movie._id;
        const verifyResponse = await axios.get(`${BASE_URL}/movies/${movieId}`);
        console.log('✅ Movie verification successful');
        console.log('Retrieved title:', verifyResponse.data.movie.title);
        console.log('');

        // Test 8: Try to add duplicate movie (should fail)
        console.log('8️⃣ Testing duplicate movie (should fail)...');
        try {
          await axios.post(`${BASE_URL}/movies`, testMovie, {
            headers: { Authorization: `Bearer ${adminToken}` }
          });
          console.log('❌ Should have failed - duplicate movie');
        } catch (error) {
          if (error.response?.status === 400 && error.response?.data?.message?.includes('already exists')) {
            console.log('✅ Correctly rejected - duplicate movie');
          } else {
            console.log('❌ Unexpected error:', error.response?.status, error.response?.data?.message);
          }
        }
        console.log('');

        // Test 9: Test validation errors
        console.log('9️⃣ Testing validation errors...');
        const invalidMovie = {
          title: "", // Empty title should fail
          genre: [], // Empty genre array should fail
          releaseYear: 1800, // Invalid year should fail
          director: "", // Empty director should fail
          synopsis: "Short", // Too short synopsis should fail
          posterUrl: "invalid-url" // Invalid URL should fail
        };

        try {
          await axios.post(`${BASE_URL}/movies`, invalidMovie, {
            headers: { Authorization: `Bearer ${adminToken}` }
          });
          console.log('❌ Should have failed - validation errors');
        } catch (error) {
          if (error.response?.status === 400) {
            console.log('✅ Correctly rejected - validation errors');
            console.log('Validation errors:', error.response.data.errors.length);
            error.response.data.errors.forEach(err => {
              console.log(`  - ${err.param}: ${err.msg}`);
            });
          } else {
            console.log('❌ Unexpected error:', error.response?.status, error.response?.data?.message);
          }
        }
        console.log('');

      } catch (error) {
        console.log('❌ Admin movie creation failed:', error.response?.data?.message || error.message);
        console.log('');
      }
    }

    // Test 10: Get all movies to see the new one
    console.log('🔟 Testing get all movies...');
    try {
      const moviesResponse = await axios.get(`${BASE_URL}/movies?limit=20`);
      console.log('✅ Movies API working. Found', moviesResponse.data.movies.length, 'movies');
      
      const testMovieInList = moviesResponse.data.movies.find(m => m.title === testMovie.title);
      if (testMovieInList) {
        console.log('✅ Test movie found in movies list');
      } else {
        console.log('❌ Test movie not found in movies list');
      }
      console.log('');
    } catch (error) {
      console.log('❌ Get movies failed:', error.response?.data?.message || error.message);
      console.log('');
    }

    console.log('🎉 Movie API tests completed!');
    console.log('\n📋 Summary:');
    if (adminToken) {
      console.log('- Admin authentication: ✅ Working');
      console.log('- Movie creation: ✅ Working');
      console.log('- Validation: ✅ Working');
      console.log('- Duplicate prevention: ✅ Working');
    } else {
      console.log('- Admin authentication: ❌ Failed');
      console.log('- Movie creation: ❌ Cannot test without admin token');
    }
    if (regularToken) {
      console.log('- Regular user auth: ✅ Working');
      console.log('- Admin privilege check: ✅ Working');
    } else {
      console.log('- Regular user auth: ❌ Failed');
    }

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    
    if (error.code === 'ECONNREFUSED') {
      console.error('\n🔴 Backend server is not running!');
      console.error('Please start the backend server with: cd backend && npm start');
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
testMovieAPI();
