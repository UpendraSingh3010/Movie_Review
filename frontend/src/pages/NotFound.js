import React from 'react';
import { Link } from 'react-router-dom';
import { FaHome, FaFilm, FaArrowLeft } from 'react-icons/fa';

const NotFound = () => {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="mb-8">
          <FaFilm className="mx-auto h-24 w-24 text-primary-400" />
        </div>
        
        <h1 className="text-6xl font-bold text-gray-900 mb-4">404</h1>
        <h2 className="text-2xl font-semibold text-gray-700 mb-4">
          Page Not Found
        </h2>
        <p className="text-gray-600 mb-8">
          The page you're looking for doesn't exist. It might have been moved, deleted, or you entered the wrong URL.
        </p>
        
        <div className="space-y-4">
          <Link
            to="/"
            className="btn-primary w-full flex items-center justify-center space-x-2"
          >
            <FaHome />
            <span>Go Home</span>
          </Link>
          
          <Link
            to="/movies"
            className="btn-outline w-full flex items-center justify-center space-x-2"
          >
            <FaFilm />
            <span>Browse Movies</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
