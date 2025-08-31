import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useMovie } from '../contexts/MovieContext';
import { useAuth } from '../contexts/AuthContext';
import MovieCard from '../components/common/MovieCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { FaPlay, FaStar, FaArrowRight, FaFilm, FaUsers, FaChartLine } from 'react-icons/fa';

const Home = () => {
  const { 
    featuredMovies, 
    trendingMovies, 
    loading, 
    getFeaturedMovies, 
    getTrendingMovies 
  } = useMovie();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (!featuredMovies.length) {
      getFeaturedMovies();
    }
    if (!trendingMovies.length) {
      getTrendingMovies();
    }
  }, [getFeaturedMovies, getTrendingMovies, featuredMovies.length, trendingMovies.length]);

  const stats = [
    {
      icon: FaFilm,
      label: 'Movies',
      value: '1000+',
      description: 'Curated collection'
    },
    {
      icon: FaUsers,
      label: 'Users',
      value: '50K+',
      description: 'Active reviewers'
    },
    {
      icon: FaChartLine,
      label: 'Reviews',
      value: '100K+',
      description: 'Community insights'
    }
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-primary-900 via-primary-800 to-primary-700 text-white py-20">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6 text-shadow">
            Discover Your Next
            <span className="block text-accent-400">Favorite Movie</span>
          </h1>
          <p className="text-xl md:text-2xl text-gray-200 mb-8 max-w-3xl mx-auto">
            Join thousands of movie enthusiasts in exploring, reviewing, and rating films. 
            From blockbusters to hidden gems, find your perfect watch.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/movies"
              className="btn-primary text-lg px-8 py-3 flex items-center justify-center space-x-2"
            >
              <FaPlay />
              <span>Browse Movies</span>
            </Link>
            {!isAuthenticated && (
              <Link
                to="/register"
                className="btn-outline text-lg px-8 py-3 border-white text-white hover:bg-white hover:text-primary-700 flex items-center justify-center space-x-2"
              >
                <FaUsers />
                <span>Join Community</span>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-100 text-primary-600 rounded-full mb-4">
                  <stat.icon className="text-2xl" />
                </div>
                <h3 className="text-3xl font-bold text-gray-900 mb-2">{stat.value}</h3>
                <p className="text-lg font-medium text-gray-700 mb-1">{stat.label}</p>
                <p className="text-gray-500">{stat.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Movies Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Featured Movies</h2>
              <p className="text-gray-600">Handpicked films that deserve your attention</p>
            </div>
            <Link
              to="/movies?featured=true"
              className="btn-outline flex items-center space-x-2"
            >
              <span>View All</span>
              <FaArrowRight />
            </Link>
          </div>
          
          {loading ? (
            <div className="flex justify-center py-12">
              <LoadingSpinner />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {featuredMovies.slice(0, 4).map((movie) => (
                <MovieCard key={movie._id} movie={movie} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Trending Movies Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Trending Now</h2>
              <p className="text-gray-600">Movies that are generating buzz in the community</p>
            </div>
            <Link
              to="/movies?trending=true"
              className="btn-outline flex items-center space-x-2"
            >
              <span>View All</span>
              <FaArrowRight />
            </Link>
          </div>
          
          {loading ? (
            <div className="flex justify-center py-12">
              <LoadingSpinner />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {trendingMovies.slice(0, 4).map((movie) => (
                <MovieCard key={movie._id} movie={movie} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            Ready to Share Your Movie Experience?
          </h2>
          <p className="text-xl text-primary-100 mb-8 max-w-2xl mx-auto">
            Join our community of movie lovers and start reviewing your favorite films. 
            Your opinion matters and helps others discover great movies.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {!isAuthenticated ? (
              <>
                <Link to="/register" className="btn-primary text-lg px-8 py-3 bg-white text-primary-700 hover:bg-gray-100">
                  Get Started
                </Link>
                <Link to="/login" className="btn-outline text-lg px-8 py-3 border-white text-white hover:bg-white hover:text-primary-700">
                  Sign In
                </Link>
              </>
            ) : (
              <Link to="/movies" className="btn-primary text-lg px-8 py-3 bg-white text-primary-700 hover:bg-gray-100">
                Start Reviewing
              </Link>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
