import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaStar, FaClock, FaCalendar, FaEye, FaFilm } from 'react-icons/fa';
import StarRating from './StarRating';

const MovieCard = ({ movie, showActions = true, className = '' }) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const navigate = useNavigate();

  const formatYear = (year) => {
    return year || 'N/A';
  };

  const formatRuntime = (runtime) => {
    if (!runtime) return 'N/A';
    const hours = Math.floor(runtime / 60);
    const minutes = runtime % 60;
    return `${hours}h ${minutes}m`;
  };

  // Simple color-coded placeholder based on genre
  const getGenreColor = (genres) => {
    if (!genres || genres.length === 0) return '#6B7280';
    const genre = genres[0].toLowerCase();
    if (genre.includes('action')) return '#DC2626';
    if (genre.includes('drama')) return '#1E40AF';
    if (genre.includes('comedy')) return '#059669';
    if (genre.includes('horror')) return '#7C2D12';
    if (genre.includes('sci-fi')) return '#7C3AED';
    return '#6B7280';
  };

  const handleImageLoad = () => {
    setImageLoaded(true);
  };

  const handleImageError = () => {
    setImageError(true);
    setImageLoaded(true);
  };

  // Use movie poster URL if available, otherwise create a simple placeholder
  const imageSrc = imageError || !movie.posterUrl ? null : movie.posterUrl;

  const handleMovieClick = (e) => {
    e.preventDefault();
    console.log('Movie clicked:', movie.title);
    console.log('Movie ID:', movie._id);
    console.log('Navigating to:', `/movies/${movie._id}`);
    
    // Navigate programmatically to ensure it works
    navigate(`/movies/${movie._id}`);
  };

  return (
    <div className={`movie-card group ${className}`}>
      <div onClick={handleMovieClick} className="cursor-pointer">
        <div className="relative overflow-hidden">
          {/* Show placeholder if no image or image failed to load */}
          {(!imageSrc || !imageLoaded) && (
            <div 
              className="w-full h-80 flex items-center justify-center relative"
              style={{ backgroundColor: getGenreColor(movie.genre) }}
            >
              <div className="text-center text-white">
                <FaFilm className="mx-auto w-16 h-16 mb-4 opacity-75" />
                <h3 className="text-lg font-bold mb-2">{movie.title}</h3>
                <p className="text-sm opacity-75">
                  {movie.genre ? movie.genre.join(', ') : 'Movie'}
                </p>
                <p className="text-xs opacity-50 mt-2">{movie.releaseYear}</p>
              </div>
            </div>
          )}
          
          {/* Show actual image if available */}
          {imageSrc && (
            <img
              src={imageSrc}
              alt={movie.title}
              className={`w-full h-80 object-cover transition-all duration-300 group-hover:scale-105 ${
                imageLoaded ? 'opacity-100' : 'opacity-0'
              }`}
              onLoad={handleImageLoad}
              onError={handleImageError}
              loading="lazy"
            />
          )}
          
          {/* Overlay with movie info */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
              <div className="flex items-center space-x-2 mb-2">
                <FaStar className="text-accent-400 w-4 h-4" />
                <span className="font-semibold">
                  {movie.averageRating ? movie.averageRating.toFixed(1) : 'N/A'}
                </span>
                <span className="text-gray-300">
                  ({movie.totalReviews || 0} reviews)
                </span>
              </div>
              
              <div className="flex items-center space-x-4 text-sm text-gray-300">
                <div className="flex items-center space-x-1">
                  <FaClock className="text-accent-400 w-4 h-4" />
                  <span>{formatRuntime(movie.runtime)}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <FaCalendar className="text-accent-400 w-4 h-4" />
                  <span>{formatYear(movie.releaseYear)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="p-4">
        <div onClick={handleMovieClick} className="cursor-pointer">
          <h3 className="font-semibold text-lg text-gray-900 mb-2 hover:text-primary-600 transition-colors duration-200 line-clamp-2">
            {movie.title}
          </h3>
        </div>
        
        <p className="text-gray-600 text-sm mb-3 line-clamp-2">
          {movie.synopsis}
        </p>
        
        <div className="flex flex-wrap gap-2 mb-3">
          {movie.genre?.slice(0, 3).map((genre, index) => (
            <span key={index} className="genre-tag">
              {genre}
            </span>
          ))}
          {movie.genre?.length > 3 && (
            <span className="text-gray-500 text-xs">+{movie.genre.length - 3} more</span>
          )}
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <StarRating 
              rating={movie.averageRating || 0} 
              edit={false}
              size={16}
              showRating={false}
            />
            <span className="text-sm text-gray-600">
              {movie.averageRating ? movie.averageRating.toFixed(1) : 'N/A'}
            </span>
          </div>
          
          {showActions && (
            <div className="flex items-center space-x-2">
              <button
                onClick={handleMovieClick}
                className="p-2 text-gray-400 hover:text-primary-600 transition-colors duration-200"
                title="View Details"
              >
                <FaEye className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MovieCard;
