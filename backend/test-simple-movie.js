const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';

// Simple test movie data
const testMovie = {
  title: "Test Movie - Fixed Validation",
  genre: ["Action"],
  releaseYear: 2024,
  director: "Test Director",
  cast: ["Actor 1"],
  synopsis: "This is a test movie to verify the fixed validation is working correctly.",
  posterUrl: "https://picsum.photos/300/450?random=999",
  runtime: 120,
  language: "English",
  country: "United States"
};

async function testSimpleMovie() {
  console.log('🧪 Testing Simple Movie Creation...\n');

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
    
    const adminToken = adminLoginResponse.data.token;
    console.log('✅ Admin login successful');
    console.log('Admin user:', adminLoginResponse.data.user.username);
    console.log('Is admin:', adminLoginResponse.data.user.isAdmin);
    console.log('');

    // Test 3: Create movie with admin token
    console.log('3️⃣ Testing movie creation...');
    console.log('Movie data:', JSON.stringify(testMovie, null, 2));
    
    const addMovieResponse = await axios.post(`${BASE_URL}/movies`, testMovie, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    
    console.log('✅ Movie created successfully!');
    console.log('Movie ID:', addMovieResponse.data.movie._id);
    console.log('Title:', addMovieResponse.data.movie.title);
    console.log('Message:', addMovieResponse.data.message);
    console.log('');

    // Test 4: Verify movie was added
    console.log('4️⃣ Verifying movie was added...');
    const movieId = addMovieResponse.data.movie._id;
    const verifyResponse = await axios.get(`${BASE_URL}/movies/${movieId}`);
    console.log('✅ Movie verification successful');
    console.log('Retrieved title:', verifyResponse.data.movie.title);
    console.log('Genre:', verifyResponse.data.movie.genre);
    console.log('Cast:', verifyResponse.data.movie.cast);
    console.log('');

    console.log('🎉 Simple movie creation test passed!');
    console.log('✅ Validation is working correctly');
    console.log('✅ Movie was saved to database');
    console.log('✅ Movie can be retrieved');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
      
      if (error.response.data.errors) {
        console.error('\nValidation errors:');
        error.response.data.errors.forEach(err => {
          console.error(`  - ${err.field}: ${err.message}`);
        });
      }
    } else if (error.code === 'ECONNREFUSED') {
      console.error('\n🔴 Backend server is not running!');
      console.error('Please start the backend server with: npm start');
    }
  }
}

// Run the test
testSimpleMovie();
