import React from 'react';
import { FaStar, FaStarHalfAlt } from 'react-icons/fa';

const StarRating = ({ 
  rating, 
  onRatingChange, 
  size = 20, 
  edit = true, 
  showRating = true,
  className = ""
}) => {
  const handleStarClick = (starValue) => {
    if (edit && onRatingChange) {
      onRatingChange(starValue);
    }
  };

  const renderStars = () => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    // Render full stars
    for (let i = 1; i <= fullStars; i++) {
      stars.push(
        <FaStar
          key={`full-${i}`}
          className={`text-yellow-400 cursor-pointer transition-colors duration-200 ${
            edit ? 'hover:text-yellow-500' : ''
          }`}
          size={size}
          onClick={() => handleStarClick(i)}
        />
      );
    }

    // Render half star if needed
    if (hasHalfStar) {
      stars.push(
        <FaStarHalfAlt
          key="half"
          className={`text-yellow-400 cursor-pointer transition-colors duration-200 ${
            edit ? 'hover:text-yellow-500' : ''
          }`}
          size={size}
          onClick={() => handleStarClick(Math.ceil(rating))}
        />
      );
    }

    // Render empty stars
    const emptyStars = 5 - Math.ceil(rating);
    for (let i = 1; i <= emptyStars; i++) {
      stars.push(
        <FaStar
          key={`empty-${i}`}
          className={`text-gray-300 cursor-pointer transition-colors duration-200 ${
            edit ? 'hover:text-yellow-400' : ''
          }`}
          size={size}
          onClick={() => handleStarClick(Math.ceil(rating) + i)}
        />
      );
    }

    return stars;
  };

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className="flex items-center gap-1">
        {renderStars()}
      </div>
      {showRating && (
        <span className="text-sm text-gray-600">
          {rating ? rating.toFixed(1) : '0.0'}
        </span>
      )}
    </div>
  );
};

export default StarRating;
