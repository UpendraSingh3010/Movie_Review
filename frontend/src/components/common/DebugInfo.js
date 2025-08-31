import React, { useState, useEffect } from 'react';
import axios from 'axios';

const DebugInfo = () => {
  const [apiStatus, setApiStatus] = useState('Checking...');
  const [testResults, setTestResults] = useState({});
  const [isVisible, setIsVisible] = useState(false);

  const testAPI = async () => {
    setApiStatus('Testing...');
    const results = {};

    try {
      // Test 1: Health check
      try {
        const healthResponse = await axios.get('/api/health');
        results.health = { status: '✅ Working', data: healthResponse.data };
      } catch (error) {
        results.health = { status: '❌ Failed', error: error.message };
      }

      // Test 2: Movies API
      try {
        const moviesResponse = await axios.get('/api/movies?limit=1');
        results.movies = { status: '✅ Working', count: moviesResponse.data.movies?.length || 0 };
      } catch (error) {
        results.movies = { status: '❌ Failed', error: error.message };
      }

      // Test 3: Test endpoint
      try {
        const testResponse = await axios.get('/api/movies/test');
        results.test = { status: '✅ Working', data: testResponse.data };
      } catch (error) {
        results.test = { status: '❌ Failed', error: error.message };
      }

      setTestResults(results);
      setApiStatus('Tests completed');
    } catch (error) {
      setApiStatus('Test failed');
      console.error('Debug test error:', error);
    }
  };

  useEffect(() => {
    testAPI();
  }, []);

  if (!isVisible) {
    return (
      <button
        onClick={() => setIsVisible(true)}
        className="fixed bottom-4 right-4 bg-red-500 text-white p-2 rounded-full shadow-lg hover:bg-red-600 transition-colors z-50"
        title="Show Debug Info"
      >
        🐛
      </button>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 bg-white border border-gray-300 rounded-lg shadow-lg p-4 max-w-md z-50">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-gray-900">🐛 Debug Info</h3>
        <button
          onClick={() => setIsVisible(false)}
          className="text-gray-500 hover:text-gray-700"
        >
          ✕
        </button>
      </div>
      
      <div className="space-y-2 text-xs">
        <div>
          <strong>API Status:</strong> {apiStatus}
        </div>
        
        {Object.entries(testResults).map(([key, result]) => (
          <div key={key} className="border-t pt-2">
            <strong className="capitalize">{key}:</strong> {result.status}
            {result.error && (
              <div className="text-red-600 mt-1">{result.error}</div>
            )}
            {result.data && (
              <div className="text-gray-600 mt-1">
                {key === 'health' && `Status: ${result.data.status}`}
                {key === 'movies' && `Movies: ${result.count}`}
                {key === 'test' && `Total: ${result.data.totalMovies}`}
              </div>
            )}
          </div>
        ))}
        
        <div className="border-t pt-2">
          <strong>Proxy:</strong> {process.env.NODE_ENV === 'development' ? 'http://localhost:5000' : 'Production'}
        </div>
        
        <div className="border-t pt-2">
          <strong>Current URL:</strong> {window.location.href}
        </div>
      </div>
      
      <button
        onClick={testAPI}
        className="mt-3 w-full bg-blue-500 text-white text-xs py-1 px-2 rounded hover:bg-blue-600 transition-colors"
      >
        🔄 Retest API
      </button>
    </div>
  );
};

export default DebugInfo;
