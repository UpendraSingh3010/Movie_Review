import React, { createContext, useContext, useReducer, useCallback } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const MovieContext = createContext();

const initialState = {
  movies: [],
  featuredMovies: [],
  trendingMovies: [],
  currentMovie: null,
  reviews: [],
  watchlist: [],
  loading: false,
  error: null,
  pagination: {
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    hasNextPage: false,
    hasPrevPage: false
  },
  currentMovieWatchlistStatus: null,
  watchlistLoading: false
};

const movieReducer = (state, action) => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload, loading: false };
    case 'CLEAR_ERROR':
      return { ...state, error: null };
    case 'SET_MOVIES':
      return {
        ...state,
        movies: action.payload.movies,
        pagination: action.payload.pagination,
        loading: false,
        error: null
      };
    case 'SET_FEATURED_MOVIES':
      return { ...state, featuredMovies: action.payload, loading: false };
    case 'SET_TRENDING_MOVIES':
      return { ...state, trendingMovies: action.payload, loading: false };
    case 'SET_CURRENT_MOVIE':
      return { ...state, currentMovie: action.payload, loading: false };
    case 'SET_REVIEWS':
      return {
        ...state,
        reviews: action.payload.reviews,
        pagination: action.payload.pagination,
        loading: false
      };
    case 'ADD_REVIEW':
      return {
        ...state,
        reviews: [action.payload, ...state.reviews],
        currentMovie: state.currentMovie ? {
          ...state.currentMovie,
          totalReviews: state.currentMovie.totalReviews + 1
        } : null
      };
    case 'UPDATE_REVIEW':
      return {
        ...state,
        reviews: state.reviews.map(review =>
          review._id === action.payload._id ? action.payload : review
        )
      };
    case 'DELETE_REVIEW':
      return {
        ...state,
        reviews: state.reviews.filter(review => review._id !== action.payload),
        currentMovie: state.currentMovie ? {
          ...state.currentMovie,
          totalReviews: Math.max(0, state.currentMovie.totalReviews - 1)
        } : null
      };
    case 'SET_WATCHLIST':
      return { ...state, watchlist: action.payload, loading: false };
    case 'ADD_TO_WATCHLIST':
      return { ...state, watchlist: [action.payload, ...state.watchlist] };
    case 'REMOVE_FROM_WATCHLIST':
      return {
        ...state,
        watchlist: state.watchlist.filter(item => item._id !== action.payload)
      };
    case 'UPDATE_WATCHLIST_ITEM':
      return {
        ...state,
        watchlist: state.watchlist.map(item =>
          item._id === action.payload._id ? action.payload : item
        )
      };
    case 'SET_CURRENT_MOVIE_WATCHLIST_STATUS':
      return { ...state, currentMovieWatchlistStatus: action.payload };
    case 'SET_WATCHLIST_LOADING':
      return { ...state, watchlistLoading: action.payload };
    default:
      return state;
  }
};

export const MovieProvider = ({ children }) => {
  const [state, dispatch] = useReducer(movieReducer, initialState);

  const setLoading = useCallback((loading) => {
    dispatch({ type: 'SET_LOADING', payload: loading });
  }, []);

  const setError = useCallback((error) => {
    dispatch({ type: 'SET_ERROR', payload: error });
  }, []);

  const clearError = useCallback(() => {
    dispatch({ type: 'CLEAR_ERROR' });
  }, []);

  // Get movies with filters and pagination
  const getMovies = useCallback(async (filters = {}) => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          params.append(key, value);
        }
      });

      const response = await axios.get(`/api/movies?${params.toString()}`);
      dispatch({
        type: 'SET_MOVIES',
        payload: {
          movies: response.data.movies,
          pagination: response.data.pagination
        }
      });
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to fetch movies';
      setError(message);
      toast.error(message);
    }
  }, []);

  // Get featured movies
  const getFeaturedMovies = useCallback(async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/movies/featured');
      dispatch({ type: 'SET_FEATURED_MOVIES', payload: response.data.featuredMovies });
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to fetch featured movies';
      setError(message);
    }
  }, []);

  // Get trending movies
  const getTrendingMovies = useCallback(async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/movies/trending');
      dispatch({ type: 'SET_TRENDING_MOVIES', payload: response.data.trendingMovies });
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to fetch trending movies';
      setError(message);
    }
  }, []);

  // Get movie by ID
  const getMovieById = useCallback(async (movieId) => {
    try {
      console.log('MovieContext: Fetching movie with ID:', movieId);
      setLoading(true);
      clearError();
      
      const response = await axios.get(`/api/movies/${movieId}`);
      console.log('MovieContext: API response:', response.data);
      
      dispatch({ type: 'SET_CURRENT_MOVIE', payload: response.data.movie });
      return response.data.movie;
    } catch (error) {
      console.error('MovieContext: Error fetching movie:', error);
      console.error('MovieContext: Error response:', error.response);
      
      let message = 'Failed to fetch movie';
      if (error.response) {
        message = error.response.data?.message || `HTTP ${error.response.status}: ${error.response.statusText}`;
      } else if (error.request) {
        message = 'No response from server. Please check if the backend is running.';
      } else {
        message = error.message || 'Network error occurred';
      }
      
      setError(message);
      toast.error(message);
      return null;
    }
  }, [clearError]);

  // Get reviews for a movie
  const getMovieReviews = useCallback(async (movieId, page = 1, limit = 10) => {
    try {
      console.log('MovieContext: Fetching reviews for movie ID:', movieId);
      setLoading(true);
      
      const response = await axios.get(`/api/reviews/movie/${movieId}?page=${page}&limit=${limit}`);
      console.log('MovieContext: Reviews API response:', response.data);
      
      dispatch({
        type: 'SET_REVIEWS',
        payload: {
          reviews: response.data.reviews,
          pagination: response.data.pagination
        }
      });
    } catch (error) {
      console.error('MovieContext: Error fetching reviews:', error);
      console.error('MovieContext: Error response:', error.response);
      
      let message = 'Failed to fetch reviews';
      if (error.response) {
        message = error.response.data?.message || `HTTP ${error.response.status}: ${error.response.statusText}`;
      } else if (error.request) {
        message = 'No response from server. Please check if the backend is running.';
      } else {
        message = error.message || 'Network error occurred';
      }
      
      setError(message);
      toast.error(message);
    }
  }, []);

  // Submit a review
  const submitReview = useCallback(async (reviewData) => {
    try {
      setLoading(true);
      const response = await axios.post('/api/reviews', reviewData);
      dispatch({ type: 'ADD_REVIEW', payload: response.data.review });
      toast.success('Review submitted successfully!');
      return { success: true, review: response.data.review };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to submit review';
      setError(message);
      toast.error(message);
      return { success: false, error: message };
    }
  }, []);

  // Update a review
  const updateReview = useCallback(async (reviewId, reviewData) => {
    try {
      setLoading(true);
      const response = await axios.put(`/api/reviews/${reviewId}`, reviewData);
      dispatch({ type: 'UPDATE_REVIEW', payload: response.data.review });
      toast.success('Review updated successfully!');
      return { success: true, review: response.data.review };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to update review';
      setError(message);
      toast.error(message);
      return { success: false, error: message };
    }
  }, []);

  // Delete a review
  const deleteReview = useCallback(async (reviewId) => {
    try {
      setLoading(true);
      await axios.delete(`/api/reviews/${reviewId}`);
      dispatch({ type: 'DELETE_REVIEW', payload: reviewId });
      toast.success('Review deleted successfully!');
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to delete review';
      setError(message);
      toast.error(message);
      return { success: false, error: message };
    }
  }, []);

  // Get user's watchlist
  const getWatchlist = useCallback(async (userId) => {
    console.log('🔍 MovieContext: getWatchlist called with userId:', userId);
    
    if (!userId) {
      console.log('❌ MovieContext: No userId provided, returning early');
      return;
    }
    
    try {
      console.log('✅ MovieContext: Setting loading state and making API call');
      setLoading(true);
      const response = await axios.get(`/api/users/${userId}/watchlist`);
      console.log('✅ MovieContext: API response received:', response.data);
      dispatch({ type: 'SET_WATCHLIST', payload: response.data.watchlist });
    } catch (error) {
      console.error('❌ MovieContext: API call failed:', error);
      const message = error.response?.data?.message || 'Failed to fetch watchlist';
      setError(message);
    } finally {
      console.log('✅ MovieContext: Setting loading to false');
      setLoading(false);
    }
  }, [setError]);

  // Add movie to watchlist
  const addToWatchlist = useCallback(async (movieId, priority = 'medium', notes = '') => {
    try {
      setLoading(true);
      const response = await axios.post('/api/watchlist', {
        movieId,
        priority,
        notes
      });
      dispatch({ type: 'ADD_TO_WATCHLIST', payload: response.data.watchlistItem });
      toast.success('Added to watchlist!');
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to add to watchlist';
      setError(message);
      toast.error(message);
      return { success: false, error: message };
    }
  }, []);

  // Remove movie from watchlist
  const removeFromWatchlist = useCallback(async (movieId) => {
    try {
      setLoading(true);
      await axios.delete(`/api/watchlist/movie/${movieId}`);
      dispatch({ type: 'REMOVE_FROM_WATCHLIST', payload: movieId });
      toast.success('Removed from watchlist!');
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to remove from watchlist';
      setError(message);
      toast.error(message);
      return { success: false, error: message };
    }
  }, []);

  // Check if movie is in watchlist
  const checkWatchlistStatus = useCallback(async (movieId) => {
    try {
      const response = await axios.get(`/api/watchlist/check/${movieId}`);
      return response.data;
    } catch (error) {
      return { inWatchlist: false, watchlistItem: null };
    }
  }, []);

  // Check if current movie is in user's watchlist
  const checkCurrentMovieWatchlistStatus = useCallback(async (movieId, userId) => {
    if (!userId) return;
    
    try {
      dispatch({ type: 'SET_WATCHLIST_LOADING', payload: true });
      const response = await axios.get(`/api/users/${userId}/watchlist/check/${movieId}`);
      dispatch({ type: 'SET_CURRENT_MOVIE_WATCHLIST_STATUS', payload: response.data.inWatchlist });
    } catch (error) {
      console.error('Error checking watchlist status:', error);
      dispatch({ type: 'SET_CURRENT_MOVIE_WATCHLIST_STATUS', payload: false });
    } finally {
      dispatch({ type: 'SET_WATCHLIST_LOADING', payload: false });
    }
  }, []);

  // Add movie to user's watchlist
  const addToUserWatchlist = useCallback(async (userId, movieId, priority = 'medium', notes = '') => {
    try {
      dispatch({ type: 'SET_WATCHLIST_LOADING', payload: true });
      const response = await axios.post(`/api/users/${userId}/watchlist`, {
        movieId,
        priority,
        notes
      });
      dispatch({ type: 'SET_CURRENT_MOVIE_WATCHLIST_STATUS', payload: true });
      dispatch({ type: 'ADD_TO_WATCHLIST', payload: response.data.watchlistItem });
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to add to watchlist';
      setError(message);
      return { success: false, error: message };
    } finally {
      dispatch({ type: 'SET_WATCHLIST_LOADING', payload: false });
    }
  }, [setError]);

  // Remove movie from user's watchlist
  const removeFromUserWatchlist = useCallback(async (userId, movieId) => {
    try {
      dispatch({ type: 'SET_WATCHLIST_LOADING', payload: true });
      await axios.delete(`/api/users/${userId}/watchlist/${movieId}`);
      dispatch({ type: 'SET_CURRENT_MOVIE_WATCHLIST_STATUS', payload: false });
      dispatch({ type: 'REMOVE_FROM_WATCHLIST', payload: movieId });
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to remove from watchlist';
      setError(message);
      return { success: false, error: message };
    } finally {
      dispatch({ type: 'SET_WATCHLIST_LOADING', payload: false });
    }
  }, [setError]);

  const value = {
    ...state,
    getMovies,
    getFeaturedMovies,
    getTrendingMovies,
    getMovieById,
    getMovieReviews,
    submitReview,
    updateReview,
    deleteReview,
    getWatchlist,
    addToWatchlist,
    removeFromWatchlist,
    checkWatchlistStatus,
    checkCurrentMovieWatchlistStatus,
    addToUserWatchlist,
    removeFromUserWatchlist,
    setLoading,
    setError,
    clearError
  };

  return (
    <MovieContext.Provider value={value}>
      {children}
    </MovieContext.Provider>
  );
};

export const useMovie = () => {
  const context = useContext(MovieContext);
  if (!context) {
    throw new Error('useMovie must be used within a MovieProvider');
  }
  return context;
};
