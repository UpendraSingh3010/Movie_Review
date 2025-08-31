const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';

// Test movie with Hindi language
const testMovieHindi = {
  title: "Test Movie - Hindi Language",
  genre: ["Action"],
  releaseYear: 2024,
  director: "Test Director",
  cast: ["Actor 1"],
  synopsis: "This is a test movie to verify the language override fix is working correctly.",
  posterUrl: "https://picsum.photos/300/450?random=999",
  runtime: 120,
  language: "Hindi",
  country: "India"
};

// Test movie with English language
const testMovieEnglish = {
  title: "Test Movie - English Language",
  genre: ["Drama"],
  releaseYear: 2024,
  director: "Test Director",
  cast: ["Actor 2"],
  synopsis: "This is a test movie to verify the language override fix is working correctly.",
  posterUrl: "https://picsum.photos/300/450?random=998",
  runtime: 120,
  language: "English",
  country: "United States"
};

async function testLanguageFix() {
  console.log('🧪 Testing Language Override Fix...\n');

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

    // Test 3: Create movie with Hindi language
    console.log('3️⃣ Testing movie creation with Hindi language...');
    console.log('Movie data:', JSON.stringify(testMovieHindi, null, 2));
    
    const addMovieHindiResponse = await axios.post(`${BASE_URL}/movies`, testMovieHindi, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    
    console.log('✅ Hindi movie created successfully!');
    console.log('Movie ID:', addMovieHindiResponse.data.movie._id);
    console.log('Language:', addMovieHindiResponse.data.movie.language);
    console.log('');

    // Test 4: Create movie with English language
    console.log('4️⃣ Testing movie creation with English language...');
    console.log('Movie data:', JSON.stringify(testMovieEnglish, null, 2));
    
    const addMovieEnglishResponse = await axios.post(`${BASE_URL}/movies`, testMovieEnglish, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    
    console.log('✅ English movie created successfully!');
    console.log('Movie ID:', addMovieEnglishResponse.data.movie._id);
    console.log('Language:', addMovieEnglishResponse.data.movie.language);
    console.log('');

    // Test 5: Verify both movies were added
    console.log('5️⃣ Verifying both movies were added...');
    
    const hindiMovieId = addMovieHindiResponse.data.movie._id;
    const englishMovieId = addMovieEnglishResponse.data.movie._id;
    
    const verifyHindiResponse = await axios.get(`${BASE_URL}/movies/${hindiMovieId}`);
    const verifyEnglishResponse = await axios.get(`${BASE_URL}/movies/${englishMovieId}`);
    
    console.log('✅ Hindi movie verification successful');
    console.log('Title:', verifyHindiResponse.data.movie.title);
    console.log('Language:', verifyHindiResponse.data.movie.language);
    console.log('Country:', verifyHindiResponse.data.movie.country);
    
    console.log('✅ English movie verification successful');
    console.log('Title:', verifyEnglishResponse.data.movie.title);
    console.log('Language:', verifyEnglishResponse.data.movie.language);
    console.log('Country:', verifyEnglishResponse.data.movie.country);
    console.log('');

    // Test 6: Test search functionality
    console.log('6️⃣ Testing search functionality...');
    const searchResponse = await axios.get(`${BASE_URL}/movies?search=Test Movie`);
    console.log('✅ Search working. Found', searchResponse.data.movies.length, 'movies');
    console.log('');

    console.log('🎉 Language override fix test passed!');
    console.log('✅ No more MongoDB error 17262');
    console.log('✅ Movies can be created with different languages');
    console.log('✅ Search functionality working');
    console.log('✅ Both movies saved to database');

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
testLanguageFix();
