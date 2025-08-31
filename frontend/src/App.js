import React, { useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { useMovie } from './contexts/MovieContext';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import Home from './pages/Home';
import Movies from './pages/Movies';
import MovieDetail from './pages/MovieDetail';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import Watchlist from './pages/Watchlist';
import AdminPanel from './components/admin/AdminPanel';
import NotFound from './pages/NotFound';
import ProtectedRoute from './components/auth/ProtectedRoute';
import DebugInfo from './components/common/DebugInfo';

function App() {
  const { getFeaturedMovies, getTrendingMovies } = useMovie();

  useEffect(() => {
    // Fetch featured and trending movies on app mount
    getFeaturedMovies();
    getTrendingMovies();
  }, [getFeaturedMovies, getTrendingMovies]);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-grow">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/movies" element={<Movies />} />
          <Route path="/movies/:movieId" element={<MovieDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route 
            path="/profile" 
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/watchlist" 
            element={
              <ProtectedRoute>
                <Watchlist />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin" 
            element={
              <ProtectedRoute>
                <AdminPanel />
              </ProtectedRoute>
            } 
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      
      {/* Debug component for development */}
      {process.env.NODE_ENV === 'development' && <DebugInfo />}
    </div>
  );
}

export default App;
