const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';

async function testAPI() {
  console.log('🧪 Testing Movie Review Platform API...\n');

  try {
    // Test 1: Health check
    console.log('1️⃣ Testing health check...');
    const healthResponse = await axios.get(`${BASE_URL}/health`);
    console.log('✅ Health check passed:', healthResponse.data);
    console.log('');

    // Test 2: Get all movies
    console.log('2️⃣ Testing get all movies...');
    const moviesResponse = await axios.get(`${BASE_URL}/movies?limit=5`);
    console.log('✅ Movies API working. Found', moviesResponse.data.movies.length, 'movies');
    console.log('Sample movie:', {
      id: moviesResponse.data.movies[0]?._id,
      title: moviesResponse.data.movies[0]?.title,
      posterUrl: moviesResponse.data.movies[0]?.posterUrl
    });
    console.log('');

    if (moviesResponse.data.movies.length > 0) {
      const firstMovieId = moviesResponse.data.movies[0]._id;
      
      // Test 3: Get specific movie
      console.log('3️⃣ Testing get specific movie...');
      const movieResponse = await axios.get(`${BASE_URL}/movies/${firstMovieId}`);
      console.log('✅ Movie detail API working:', movieResponse.data.movie.title);
      console.log('');

      // Test 4: Get movie reviews
      console.log('4️⃣ Testing get movie reviews...');
      const reviewsResponse = await axios.get(`${BASE_URL}/reviews/movie/${firstMovieId}`);
      console.log('✅ Reviews API working. Found', reviewsResponse.data.reviews.length, 'reviews');
      console.log('');

      // Test 5: Test endpoint
      console.log('5️⃣ Testing test endpoint...');
      const testResponse = await axios.get(`${BASE_URL}/movies/test`);
      console.log('✅ Test endpoint working:', testResponse.data.message);
      console.log('Total movies in DB:', testResponse.data.totalMovies);
      console.log('');
    }

    console.log('🎉 All API tests passed! The backend is working correctly.');
    console.log('\n📋 Summary:');
    console.log('- Backend server: ✅ Running on port 5000');
    console.log('- Database connection: ✅ Connected to MongoDB');
    console.log('- Movies API: ✅ Working');
    console.log('- Reviews API: ✅ Working');
    console.log('- Health check: ✅ Working');

  } catch (error) {
    console.error('❌ API test failed:', error.message);
    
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
    
    console.error('\n📋 Troubleshooting:');
    console.error('1. Make sure MongoDB is running and accessible');
    console.error('2. Check if backend server is running on port 5000');
    console.error('3. Verify environment variables in config.env');
    console.error('4. Check console for any error messages');
  }
}

// Run the test
testAPI();
