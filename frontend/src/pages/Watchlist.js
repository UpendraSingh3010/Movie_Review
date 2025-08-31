import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useMovie } from '../contexts/MovieContext';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { 
  FaBookmark, FaTrash, FaStar, FaClock, FaCalendar, 
  FaPlay, FaEye, FaTimes 
} from 'react-icons/fa';
import toast from 'react-hot-toast';

const Watchlist = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { 
    watchlist, 
    loading, 
    error, 
    getWatchlist, 
    removeFromUserWatchlist,
    setError,
    clearError 
  } = useMovie();

  const [filteredWatchlist, setFilteredWatchlist] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [sortBy, setSortBy] = useState('dateAdded');

  // Fetch watchlist when component mounts
  useEffect(() => {
    console.log('🔍 Watchlist useEffect triggered');
    console.log('isAuthenticated:', isAuthenticated);
    console.log('user:', user);
    console.log('getWatchlist function:', getWatchlist);
    
    if (isAuthenticated && user) {
      console.log('✅ Calling getWatchlist with userId:', user._id);
      getWatchlist(user._id);
    } else {
      console.log('❌ Not calling getWatchlist - missing auth or user');
    }
  }, [isAuthenticated, user, getWatchlist]);

  // Filter and sort watchlist
  useEffect(() => {
    let filtered = [...watchlist];

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(item => 
        item.movie?.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.movie?.director?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.movie?.genre?.some(g => g.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Apply priority filter
    if (priorityFilter !== 'all') {
      filtered = filtered.filter(item => item.priority === priorityFilter);
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'title':
          return (a.movie?.title || '').localeCompare(b.movie?.title || '');
        case 'rating':
          return (b.movie?.averageRating || 0) - (a.movie?.averageRating || 0);
        case 'year':
          return (b.movie?.releaseYear || 0) - (a.movie?.releaseYear || 0);
        case 'priority':
          const priorityOrder = { high: 3, medium: 2, low: 1 };
          return priorityOrder[b.priority] - priorityOrder[a.priority];
        case 'dateAdded':
        default:
          return new Date(b.dateAdded) - new Date(a.dateAdded);
      }
    });

    setFilteredWatchlist(filtered);
  }, [watchlist, searchTerm, priorityFilter, sortBy]);

  const handleRemoveFromWatchlist = async (watchlistItemId, movieTitle) => {
    if (window.confirm(`Are you sure you want to remove "${movieTitle}" from your watchlist?`)) {
      try {
        // Find the watchlist item to get the movie ID
        const watchlistItem = watchlist.find(item => item._id === watchlistItemId);
        if (watchlistItem && watchlistItem.movie) {
          const result = await removeFromUserWatchlist(user._id, watchlistItem.movie._id);
          if (result.success) {
            toast.success('Movie removed from watchlist!');
          }
        }
      } catch (error) {
        toast.error('Failed to remove movie from watchlist');
      }
    }
  };

  const handleMovieClick = (movieId) => {
    navigate(`/movies/${movieId}`);
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800 border-red-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getPriorityIcon = (priority) => {
    switch (priority) {
      case 'high': return '🔥';
      case 'medium': return '⚡';
      case 'low': return '🌱';
      default: return '📌';
    }
  };

  // Redirect if not authenticated
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <FaBookmark className="mx-auto h-24 w-24 text-gray-400 mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
          <p className="text-gray-600 mb-6">Please login to view your watchlist.</p>
          <button
            onClick={() => navigate('/login')}
            className="btn-primary"
          >
            Login
          </button>
        </div>
      </div>
    );
  }

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <LoadingSpinner size="xl" />
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <FaTimes className="mx-auto h-24 w-24 text-red-400 mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Error Loading Watchlist</h1>
          <p className="text-gray-600 mb-6">{error}</p>
          <div className="space-x-4">
            <button
              onClick={() => {
                clearError();
                getWatchlist();
              }}
              className="btn-primary"
            >
              Try Again
            </button>
            <button
              onClick={() => navigate('/movies')}
              className="btn-outline"
            >
              Browse Movies
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <FaBookmark className="h-8 w-8 text-primary-600" />
              <h1 className="text-3xl font-bold text-gray-900">My Watchlist</h1>
              <span className="bg-primary-100 text-primary-800 text-sm font-medium px-3 py-1 rounded-full">
                {watchlist.length} movies
              </span>
            </div>
            
            <button
              onClick={() => navigate('/movies')}
              className="btn-outline flex items-center space-x-2"
            >
              <FaEye className="w-4 h-4" />
              <span>Browse Movies</span>
            </button>
          </div>

          {/* Filters and Search */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {/* Search */}
              <div className="md:col-span-2">
                <input
                  type="text"
                  placeholder="Search movies, directors, or genres..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
              </div>

              {/* Priority Filter */}
              <div>
                <select
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="all">All Priorities</option>
                  <option value="high">High Priority</option>
                  <option value="medium">Medium Priority</option>
                  <option value="low">Low Priority</option>
                </select>
              </div>

              {/* Sort By */}
              <div>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="dateAdded">Date Added</option>
                  <option value="title">Title</option>
                  <option value="rating">Rating</option>
                  <option value="year">Release Year</option>
                  <option value="priority">Priority</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Watchlist Content */}
        {filteredWatchlist.length === 0 ? (
          <div className="text-center py-12">
            {searchTerm || priorityFilter !== 'all' ? (
              <>
                <FaBookmark className="mx-auto h-24 w-24 text-gray-300 mb-4" />
                <h2 className="text-xl font-semibold text-gray-900 mb-2">No movies found</h2>
                <p className="text-gray-600 mb-6">
                  Try adjusting your search or filters to find more movies.
                </p>
                <button
                  onClick={() => {
                    setSearchTerm('');
                    setPriorityFilter('all');
                  }}
                  className="btn-outline"
                >
                  Clear Filters
                </button>
              </>
            ) : (
              <>
                <FaBookmark className="mx-auto h-24 w-24 text-gray-300 mb-4" />
                <h2 className="text-xl font-semibold text-gray-900 mb-2">Your watchlist is empty</h2>
                <p className="text-gray-600 mb-6">
                  Start building your watchlist by adding movies you want to watch later.
                </p>
                <button
                  onClick={() => navigate('/movies')}
                  className="btn-primary"
                >
                  Browse Movies
                </button>
              </>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredWatchlist.map((item) => (
              <div
                key={item._id}
                className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow duration-200"
              >
                {/* Movie Poster */}
                <div className="relative">
                  <img
                    src={item.movie?.posterUrl}
                    alt={item.movie?.title}
                    className="w-full h-64 object-cover cursor-pointer"
                    onClick={() => handleMovieClick(item.movie._id)}
                    onError={(e) => {
                      e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjQwMCIgdmlld0JveD0iMCAwIDMwMCA0MDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIzMDAiIGhlaWdodD0iNDAwIiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik0xNTAgMjAwQzE2Ni41NDkgMjAwIDE4MCAxODYuNTQ5IDE4MCAxNzBDMTgwIDE1My40NTEgMTY2LjU0OSAxNDAgMTUwIDE0MEMxMzMuNDUxIDE0MCAxMjAgMTUzLjQ1MSAxMjAgMTcwQzEyMCAxODYuNTQ5IDEzMy40NTEgMjAwIDE1MCAyMDBaIiBmaWxsPSIjOUI5QkEwIi8+CjxwYXRoIGQ9Ik0xNTAgMjgwQzE4MC4xNzIgMjgwIDIwNSAyNTUuMTcyIDIwNSAyMjVWMjAwSDE5NUMyMDAgMjEwIDE5MCAyMjAgMTgwIDIyMEMxNzAgMjIwIDE2MCAyMTAgMTU1IDIwMEgxNDVDMTQwIDIxMCAxMzAgMjIwIDEyMCAyMjBDMTEwIDIyMCAxMDAgMjEwIDk1IDIwMEg4NUM4MCAyMTAgNzAgMjIwIDYwIDIyMEM1MCAyMjAgNDAgMjEwIDM1IDIwMEgyNUMzMCAyMTAgMjAgMjIwIDEwIDIyMEMwIDIyMCAwIDIxMCAwIDIwMFYyMjVDMCAyNTUuMTcyIDI0LjgyOCAyODAgNTUgMjgwSDE1MFoiIGZpbGw9IiM5QjlCQTAiLz4KPC9zdmc+';
                    }}
                  />
                  
                  {/* Priority Badge */}
                  <div className="absolute top-2 left-2">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getPriorityColor(item.priority)}`}>
                      <span className="mr-1">{getPriorityIcon(item.priority)}</span>
                      {item.priority}
                    </span>
                  </div>

                  {/* Remove Button */}
                  <button
                    onClick={() => handleRemoveFromWatchlist(item._id, item.movie?.title)}
                    className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white p-2 rounded-full transition-colors duration-200"
                    title="Remove from watchlist"
                  >
                    <FaTrash className="w-3 h-3" />
                  </button>

                  {/* Play Button Overlay */}
                  <div className="absolute inset-0 bg-black bg-opacity-0 hover:bg-opacity-30 transition-all duration-200 flex items-center justify-center opacity-0 hover:opacity-100">
                    <button
                      onClick={() => handleMovieClick(item.movie._id)}
                      className="bg-white text-gray-900 p-3 rounded-full hover:bg-gray-100 transition-colors duration-200"
                      title="View movie details"
                    >
                      <FaPlay className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                {/* Movie Info */}
                <div className="p-4">
                  <h3 
                    className="text-lg font-semibold text-gray-900 mb-2 cursor-pointer hover:text-primary-600 transition-colors duration-200"
                    onClick={() => handleMovieClick(item.movie._id)}
                  >
                    {item.movie?.title}
                  </h3>
                  
                  <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
                    <span className="flex items-center space-x-1">
                      <FaCalendar className="w-3 h-3" />
                      <span>{item.movie?.releaseYear}</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <FaClock className="w-3 h-3" />
                      <span>{item.movie?.runtime ? `${Math.floor(item.movie.runtime / 60)}h ${item.movie.runtime % 60}m` : 'N/A'}</span>
                    </span>
                  </div>

                  {/* Rating */}
                  <div className="flex items-center space-x-2 mb-3">
                    <FaStar className="text-yellow-400 w-4 h-4" />
                    <span className="text-sm font-medium text-gray-900">
                      {item.movie?.averageRating ? item.movie.averageRating.toFixed(1) : 'N/A'}
                    </span>
                    <span className="text-sm text-gray-500">
                      ({item.movie?.totalReviews || 0} reviews)
                    </span>
                  </div>

                  {/* Genre Tags */}
                  <div className="flex flex-wrap gap-1 mb-3">
                    {item.movie?.genre?.slice(0, 3).map((genre, index) => (
                      <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
                        {genre}
                      </span>
                    ))}
                    {item.movie?.genre?.length > 3 && (
                      <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
                        +{item.movie.genre.length - 3} more
                      </span>
                    )}
                  </div>

                  {/* Notes */}
                  {item.notes && (
                    <div className="mt-3 p-2 bg-blue-50 border border-blue-200 rounded text-sm text-blue-800">
                      <span className="font-medium">Notes:</span> {item.notes}
                    </div>
                  )}

                  {/* Date Added */}
                  <div className="mt-3 text-xs text-gray-500">
                    Added {new Date(item.dateAdded).toLocaleDateString()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Watchlist;
