import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useMovie } from '../contexts/MovieContext';
import { useAuth } from '../contexts/AuthContext';
import LoadingSpinner from '../components/common/LoadingSpinner';
import StarRating from '../components/common/StarRating';
import { 
  FaStar, FaClock, FaCalendar, FaGlobe, FaLanguage, 
  FaDollarSign, FaPlay, FaHeart, FaShare, FaEdit, FaTrash, FaCheck 
} from 'react-icons/fa';
import toast from 'react-hot-toast';

const MovieDetail = () => {
  const { movieId } = useParams();
  const navigate = useNavigate();
  const { currentMovie, reviews, loading, error, getMovieById, getMovieReviews, submitReview, updateReview, deleteReview, checkCurrentMovieWatchlistStatus, addToUserWatchlist, removeFromUserWatchlist, currentMovieWatchlistStatus, watchlistLoading } = useMovie();
  const { user, isAuthenticated } = useAuth();
  
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewForm, setReviewForm] = useState({
    rating: 0,
    reviewText: '',
    spoiler: false
  });
  const [editingReview, setEditingReview] = useState(null);

  // Debug logging
  useEffect(() => {
    console.log('MovieDetail component mounted');
    console.log('Movie ID from params:', movieId);
    console.log('Current movie:', currentMovie);
    console.log('Reviews:', reviews);
    console.log('Loading:', loading);
    console.log('Error:', error);
  }, [movieId, currentMovie, reviews, loading, error]);

  useEffect(() => {
    if (movieId) {
      console.log('Fetching movie with ID:', movieId);
      getMovieById(movieId);
      getMovieReviews(movieId);
    }
  }, [movieId, getMovieById, getMovieReviews]);

  // Check if movie is in user's watchlist
  useEffect(() => {
    if (isAuthenticated && user && movieId) {
      checkCurrentMovieWatchlistStatus(movieId, user._id);
    }
  }, [isAuthenticated, user, movieId, checkCurrentMovieWatchlistStatus]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    
    if (!isAuthenticated) {
      toast.error('Please login to submit a review');
      return;
    }

    if (reviewForm.rating === 0) {
      toast.error('Please select a rating');
      return;
    }

    if (reviewForm.reviewText.trim().length < 10) {
      toast.error('Review must be at least 10 characters long');
      return;
    }

    try {
      const reviewData = {
        movieId,
        rating: reviewForm.rating,
        reviewText: reviewForm.reviewText.trim(),
        spoiler: reviewForm.spoiler
      };

      if (editingReview) {
        await updateReview(editingReview._id, reviewData);
        toast.success('Review updated successfully!');
        setEditingReview(null);
      } else {
        await submitReview(reviewData);
        toast.success('Review submitted successfully!');
      }

      setReviewForm({ rating: 0, reviewText: '', spoiler: false });
      setShowReviewForm(false);
    } catch (error) {
      toast.error('Failed to submit review');
    }
  };

  const handleEditReview = (review) => {
    setEditingReview(review);
    setReviewForm({
      rating: review.rating,
      reviewText: review.reviewText,
      spoiler: review.spoiler
    });
    setShowReviewForm(true);
  };

  const handleDeleteReview = async (reviewId) => {
    if (window.confirm('Are you sure you want to delete this review?')) {
      try {
        await deleteReview(reviewId);
        toast.success('Review deleted successfully!');
      } catch (error) {
        toast.error('Failed to delete review');
      }
    }
  };

  const handleAddToWatchlist = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to add to watchlist');
      return;
    }

    if (!user) {
      toast.error('User information not available');
      return;
    }

    try {
      if (currentMovieWatchlistStatus) {
        const result = await removeFromUserWatchlist(user._id, movieId);
        if (result.success) {
          toast.success('Movie removed from watchlist!');
        }
      } else {
        const result = await addToUserWatchlist(user._id, movieId, 'medium', '');
        if (result.success) {
          toast.success('Movie added to watchlist!');
        }
      }
    } catch (error) {
      toast.error('Failed to update watchlist');
    }
  };

  const formatRuntime = (runtime) => {
    if (!runtime) return 'N/A';
    const hours = Math.floor(runtime / 60);
    const minutes = runtime % 60;
    return `${hours}h ${minutes}m`;
  };

  const formatBoxOffice = (amount) => {
    if (!amount) return 'N/A';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <LoadingSpinner size="xl" />
      </div>
    );
  }

  if (error || !currentMovie) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Movie Not Found</h1>
          <p className="text-gray-600 mb-6">The movie you're looking for doesn't exist.</p>
          <p className="text-sm text-gray-500 mb-4">Movie ID: {movieId}</p>
          <p className="text-sm text-gray-500 mb-4">Error: {error || 'No movie data'}</p>
          <button
            onClick={() => navigate('/movies')}
            className="btn-primary"
          >
            Back to Movies
          </button>
        </div>
      </div>
    );
  }

  const userReview = reviews.find(review => review.user._id === user?._id);

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Button */}
        <button
          onClick={() => navigate('/movies')}
          className="mb-6 text-primary-600 hover:text-primary-700 flex items-center space-x-2"
        >
          <span>←</span>
          <span>Back to Movies</span>
        </button>

        {/* Movie Header */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden mb-8">
          <div className="md:flex">
            {/* Movie Poster */}
            <div className="md:w-1/3">
              <img
                src={currentMovie.posterUrl}
                alt={currentMovie.title}
                className="w-full h-96 md:h-full object-cover"
                onError={(e) => {
                  e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjQ1MCIgdmlld0JveD0iMCAwIDMwMCA0NTAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIzMDAiIGhlaWdodD0iNDUwIiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik0xNTAgMjAwQzE2Ni41NDkgMjAwIDE4MCAxODYuNTQ5IDE4MCAxNzBDMTgwIDE1My40NTEgMTY2LjU0OSAxNDAgMTUwIDE0MEMxMzMuNDUxIDE0MCAxMjAgMTUzLjQ1MSAxMjAgMTcwQzEyMCAxODYuNTQ5IDEzMy40NTEgMjAwIDE1MCAyMDBaIiBmaWxsPSIjOUI5QkEwIi8+CjxwYXRoIGQ9Ik0xNTAgMjgwQzE4MC4xNzIgMjgwIDIwNSAyNTUuMTcyIDIwNSAyMjVWMjAwSDE5NUMyMDAgMjEwIDE5MCAyMjAgMTgwIDIyMEMxNzAgMjIwIDE2MCAyMTAgMTU1IDIwMEgxNDVDMTQwIDIxMCAxMzAgMjIwIDEyMCAyMjBDMTEwIDIyMCAxMDAgMjEwIDk1IDIwMEg4NUM4MCAyMTAgNzAgMjIwIDYwIDIyMEM1MCAyMjAgNDAgMjEwIDM1IDIwMEgyNUMzMCAyMTAgMjAgMjIwIDEwIDIyMEMwIDIyMCAwIDIxMCAwIDIwMFYyMjVDMCAyNTUuMTcyIDI0LjgyOCAyODAgNTUgMjgwSDE1MFoiIGZpbGw9IiM5QjlCQTAiLz4KPC9zdmc+';
                }}
              />
            </div>

            {/* Movie Info */}
            <div className="md:w-2/3 p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">{currentMovie.title}</h1>
                  <div className="flex items-center space-x-4 text-gray-600 mb-4">
                    <span>{currentMovie.releaseYear}</span>
                    <span>•</span>
                    <span>{formatRuntime(currentMovie.runtime)}</span>
                    <span>•</span>
                    <span>{currentMovie.language}</span>
                  </div>
                </div>
                
                {/* Rating */}
                <div className="text-right">
                  <div className="flex items-center space-x-2 mb-2">
                    <FaStar className="text-yellow-400 w-5 h-5" />
                    <span className="text-2xl font-bold text-gray-900">
                      {currentMovie.averageRating ? currentMovie.averageRating.toFixed(1) : 'N/A'}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600">
                    {currentMovie.totalReviews || 0} reviews
                  </p>
                </div>
              </div>

              {/* Genre Tags */}
              <div className="flex flex-wrap gap-2 mb-4">
                {currentMovie.genre?.map((genre, index) => (
                  <span key={index} className="genre-tag">
                    {genre}
                  </span>
                ))}
              </div>

              {/* Synopsis */}
              <p className="text-gray-700 mb-6 leading-relaxed">
                {currentMovie.synopsis}
              </p>

              {/* Movie Details Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div className="flex items-center space-x-3">
                  <FaPlay className="text-primary-600 w-4 h-4" />
                  <span className="text-gray-600">Director:</span>
                  <span className="font-medium">{currentMovie.director}</span>
                </div>
                
                <div className="flex items-center space-x-3">
                  <FaGlobe className="text-primary-600 w-4 h-4" />
                  <span className="text-gray-600">Country:</span>
                  <span className="font-medium">{currentMovie.country}</span>
                </div>
                
                <div className="flex items-center space-x-3">
                  <FaDollarSign className="text-primary-600 w-4 h-4" />
                  <span className="text-gray-600">Box Office:</span>
                  <span className="font-medium">{formatBoxOffice(currentMovie.boxOffice)}</span>
                </div>
                
                <div className="flex items-center space-x-3">
                  <FaStar className="text-primary-600 w-4 h-4" />
                  <span className="text-gray-600">IMDB Rating:</span>
                  <span className="font-medium">{currentMovie.imdbRating || 'N/A'}</span>
                </div>
              </div>

              {/* Cast */}
              {currentMovie.cast && currentMovie.cast.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Cast</h3>
                  <div className="flex flex-wrap gap-2">
                    {currentMovie.cast.map((actor, index) => (
                      <span key={index} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
                        {actor}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center space-x-4">
                {currentMovie.trailerUrl && (
                  <a
                    href={currentMovie.trailerUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary flex items-center space-x-2"
                  >
                    <FaPlay className="w-4 h-4" />
                    <span>Watch Trailer</span>
                  </a>
                )}
                
                <button 
                  onClick={handleAddToWatchlist}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                    currentMovieWatchlistStatus 
                      ? 'bg-green-100 text-green-700 border border-green-300 hover:bg-green-200' 
                      : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                  }`}
                  disabled={watchlistLoading}
                >
                  {watchlistLoading ? (
                    <LoadingSpinner size="sm" />
                  ) : (
                    <>
                      {currentMovieWatchlistStatus ? (
                        <FaCheck className="w-4 h-4 text-green-600" />
                      ) : (
                        <FaHeart className="w-4 h-4" />
                      )}
                      <span>{currentMovieWatchlistStatus ? 'In Watchlist' : 'Add to Watchlist'}</span>
                    </>
                  )}
                </button>
                
                <button className="btn-outline flex items-center space-x-2">
                  <FaShare className="w-4 h-4" />
                  <span>Share</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              Reviews ({reviews.length})
            </h2>
            
            {isAuthenticated && !userReview && (
              <button
                onClick={() => setShowReviewForm(true)}
                className="btn-primary"
              >
                Write a Review
              </button>
            )}
          </div>

          {/* Review Form */}
          {showReviewForm && (
            <div className="bg-gray-50 rounded-lg p-6 mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                {editingReview ? 'Edit Review' : 'Write a Review'}
              </h3>
              
              <form onSubmit={handleReviewSubmit}>
                <div className="mb-4">
                  <label className="form-label">Rating</label>
                  <StarRating
                    rating={reviewForm.rating}
                    onRatingChange={(rating) => setReviewForm(prev => ({ ...prev, rating }))}
                    edit={true}
                    size={24}
                    showRating={false}
                  />
                </div>
                
                <div className="mb-4">
                  <label className="form-label">Review</label>
                  <textarea
                    value={reviewForm.reviewText}
                    onChange={(e) => setReviewForm(prev => ({ ...prev, reviewText: e.target.value }))}
                    className="input-field min-h-[100px]"
                    placeholder="Share your thoughts about this movie..."
                    required
                  />
                </div>
                
                <div className="mb-4">
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={reviewForm.spoiler}
                      onChange={(e) => setReviewForm(prev => ({ ...prev, spoiler: e.target.checked }))}
                      className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                    />
                    <span className="text-sm text-gray-700">Contains spoilers</span>
                  </label>
                </div>
                
                <div className="flex items-center space-x-3">
                  <button type="submit" className="btn-primary">
                    {editingReview ? 'Update Review' : 'Submit Review'}
                  </button>
                  
                  <button
                    type="button"
                    onClick={() => {
                      setShowReviewForm(false);
                      setEditingReview(null);
                      setReviewForm({ rating: 0, reviewText: '', spoiler: false });
                    }}
                    className="btn-outline"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Reviews List */}
          {reviews.length > 0 ? (
            <div className="space-y-6">
              {reviews.map((review) => (
                <div key={review._id} className="border-b border-gray-200 pb-6 last:border-b-0">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                        <span className="text-primary-600 font-semibold">
                          {review.user.username.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900">{review.user.username}</h4>
                        <div className="flex items-center space-x-2">
                          <StarRating
                            rating={review.rating}
                            edit={false}
                            size={16}
                            showRating={false}
                          />
                          <span className="text-sm text-gray-600">
                            {new Date(review.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    {/* Review Actions */}
                    {isAuthenticated && user?._id === review.user._id && (
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleEditReview(review)}
                          className="text-gray-400 hover:text-primary-600"
                          title="Edit Review"
                        >
                          <FaEdit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteReview(review._id)}
                          className="text-gray-400 hover:text-red-600"
                          title="Delete Review"
                        >
                          <FaTrash className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                  
                  <div className="ml-13">
                    {review.spoiler && (
                      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-3">
                        <p className="text-yellow-800 text-sm">
                          ⚠️ This review contains spoilers
                        </p>
                      </div>
                    )}
                    
                    <p className="text-gray-700 leading-relaxed">
                      {review.reviewText}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-600 mb-4">No reviews yet. Be the first to review this movie!</p>
              {isAuthenticated && (
                <button
                  onClick={() => setShowReviewForm(true)}
                  className="btn-primary"
                >
                  Write the First Review
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MovieDetail;
