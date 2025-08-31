import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useMovie } from '../../contexts/MovieContext';
import { FaPlus, FaTrash, FaEdit, FaEye } from 'react-icons/fa';
import toast from 'react-hot-toast';

const AdminPanel = () => {
  const { user, isAuthenticated } = useAuth();
  const { getMovies } = useMovie();
  
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    genre: ['Action'],
    releaseYear: new Date().getFullYear(),
    director: '',
    cast: [''],
    synopsis: '',
    posterUrl: '',
    trailerUrl: '',
    runtime: 120,
    language: 'English',
    country: 'United States',
    featured: false,
    trending: false,
    imdbRating: 7.0,
    boxOffice: 1000000
  });

  const [loading, setLoading] = useState(false);

  // Check if user is admin
  if (!isAuthenticated || !user?.isAdmin) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
          <p className="text-gray-600 mb-6">You need admin privileges to access this page.</p>
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 max-w-md mx-auto">
            <p className="text-sm text-red-800">
              <strong>Current User:</strong> {user?.username || 'Not logged in'}<br/>
              <strong>Admin Status:</strong> {user?.isAdmin ? 'Yes' : 'No'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (type === 'checkbox') {
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else if (name === 'genre') {
      // Handle genre as array
      const genres = value.split(',').map(g => g.trim()).filter(g => g);
      setFormData(prev => ({ ...prev, [name]: genres }));
    } else if (name === 'cast') {
      // Handle cast as array
      const cast = value.split(',').map(c => c.trim()).filter(c => c);
      setFormData(prev => ({ ...prev, [name]: cast }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Get the auth token from localStorage
      const token = localStorage.getItem('token');
      
      if (!token) {
        toast.error('No authentication token found');
        return;
      }

      // Clean and prepare the data
      const cleanedData = {
        ...formData,
        // Ensure genre is a proper array
        genre: formData.genre.filter(g => g && g.trim()),
        // Ensure cast is a proper array with no empty values
        cast: formData.cast.filter(c => c && c.trim()),
        // Ensure numeric fields are numbers
        releaseYear: Number(formData.releaseYear),
        runtime: formData.runtime ? Number(formData.runtime) : undefined,
        imdbRating: formData.imdbRating ? Number(formData.imdbRating) : undefined,
        boxOffice: formData.boxOffice ? Number(formData.boxOffice) : undefined,
        // Ensure boolean fields are booleans
        featured: Boolean(formData.featured),
        trending: Boolean(formData.trending)
      };

      console.log('Submitting movie data:', cleanedData);

      const response = await fetch('/api/movies', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(cleanedData)
      });

      const data = await response.json();

      if (response.ok) {
        toast.success('Movie added successfully!');
        setShowAddForm(false);
        setFormData({
          title: '',
          genre: ['Action'],
          releaseYear: new Date().getFullYear(),
          director: '',
          cast: [''],
          synopsis: '',
          posterUrl: '',
          trailerUrl: '',
          runtime: 120,
          language: 'English',
          country: 'United States',
          featured: false,
          trending: false,
          imdbRating: 7.0,
          boxOffice: 1000000
        });
        
        // Refresh movies list
        getMovies();
      } else {
        // Handle validation errors
        if (data.errors && Array.isArray(data.errors)) {
          const errorMessages = data.errors.map(err => `${err.field}: ${err.message}`).join(', ');
          toast.error(`Validation failed: ${errorMessages}`);
        } else {
          toast.error(data.message || 'Failed to add movie');
        }
        console.error('API Error:', data);
      }
    } catch (error) {
      console.error('Error adding movie:', error);
      toast.error('Network error occurred');
    } finally {
      setLoading(false);
    }
  };

  const addCastMember = () => {
    setFormData(prev => ({
      ...prev,
      cast: [...prev.cast, '']
    }));
  };

  const removeCastMember = (index) => {
    setFormData(prev => ({
      ...prev,
      cast: prev.cast.filter((_, i) => i !== index)
    }));
  };

  const updateCastMember = (index, value) => {
    setFormData(prev => ({
      ...prev,
      cast: prev.cast.map((member, i) => i === index ? value : member)
    }));
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          {/* Header */}
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Admin Panel</h1>
                <p className="text-gray-600">Manage movies and platform content</p>
              </div>
              <div className="flex items-center space-x-3">
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                  Admin User: {user.username}
                </span>
                <button
                  onClick={() => setShowAddForm(!showAddForm)}
                  className="btn-primary flex items-center space-x-2"
                >
                  <FaPlus className="w-4 h-4" />
                  <span>{showAddForm ? 'Cancel' : 'Add Movie'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Add Movie Form */}
          {showAddForm && (
            <div className="px-6 py-6 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Add New Movie</h2>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Title */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Title *
                    </label>
                    <input
                      type="text"
                      name="title"
                      value={formData.title}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      placeholder="Movie title"
                    />
                  </div>

                  {/* Director */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Director *
                    </label>
                    <input
                      type="text"
                      name="director"
                      value={formData.director}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      placeholder="Director name"
                    />
                  </div>

                  {/* Genre */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Genre *
                    </label>
                    <input
                      type="text"
                      name="genre"
                      value={formData.genre.join(', ')}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      placeholder="Action, Drama, Comedy"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Separate multiple genres with commas
                    </p>
                  </div>

                  {/* Release Year */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Release Year *
                    </label>
                    <input
                      type="number"
                      name="releaseYear"
                      value={formData.releaseYear}
                      onChange={handleInputChange}
                      required
                      min="1888"
                      max={new Date().getFullYear() + 5}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    />
                  </div>

                  {/* Runtime */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Runtime (minutes)
                    </label>
                    <input
                      type="number"
                      name="runtime"
                      value={formData.runtime}
                      onChange={handleInputChange}
                      min="1"
                      max="600"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    />
                  </div>

                  {/* Poster URL */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Poster URL *
                    </label>
                    <input
                      type="url"
                      name="posterUrl"
                      value={formData.posterUrl}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      placeholder="https://example.com/poster.jpg"
                    />
                  </div>

                  {/* Trailer URL */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Trailer URL
                    </label>
                    <input
                      type="url"
                      name="trailerUrl"
                      value={formData.trailerUrl}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      placeholder="https://youtube.com/watch?v=..."
                    />
                  </div>

                  {/* Language */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Language
                    </label>
                    <input
                      type="text"
                      name="language"
                      value={formData.language}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      placeholder="English"
                    />
                  </div>

                  {/* Country */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Country
                    </label>
                    <input
                      type="text"
                      name="country"
                      value={formData.country}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      placeholder="United States"
                    />
                  </div>

                  {/* IMDb Rating */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      IMDb Rating
                    </label>
                    <input
                      type="number"
                      name="imdbRating"
                      value={formData.imdbRating}
                      onChange={handleInputChange}
                      min="0"
                      max="10"
                      step="0.1"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    />
                  </div>

                  {/* Box Office */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Box Office ($)
                    </label>
                    <input
                      type="number"
                      name="boxOffice"
                      value={formData.boxOffice}
                      onChange={handleInputChange}
                      min="0"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    />
                  </div>
                </div>

                {/* Cast */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Cast Members
                  </label>
                  <div className="space-y-2">
                    {formData.cast.map((member, index) => (
                      <div key={index} className="flex items-center space-x-2">
                        <input
                          type="text"
                          value={member}
                          onChange={(e) => updateCastMember(index, e.target.value)}
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                          placeholder="Actor name"
                        />
                        {formData.cast.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeCastMember(index)}
                            className="p-2 text-red-600 hover:text-red-800 transition-colors"
                          >
                            <FaTrash className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={addCastMember}
                      className="text-sm text-primary-600 hover:text-primary-800 transition-colors"
                    >
                      + Add Cast Member
                    </button>
                  </div>
                </div>

                {/* Synopsis */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Synopsis *
                  </label>
                  <textarea
                    name="synopsis"
                    value={formData.synopsis}
                    onChange={handleInputChange}
                    required
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder="Movie synopsis (minimum 10 characters)"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    {formData.synopsis.length}/2000 characters
                  </p>
                </div>

                {/* Checkboxes */}
                <div className="flex items-center space-x-6">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="featured"
                      checked={formData.featured}
                      onChange={handleInputChange}
                      className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                    />
                    <span className="ml-2 text-sm text-gray-700">Featured Movie</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="trending"
                      checked={formData.trending}
                      onChange={handleInputChange}
                      className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                    />
                    <span className="ml-2 text-sm text-gray-700">Trending</span>
                  </label>
                </div>

                {/* Submit Button */}
                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-primary px-6 py-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? 'Adding...' : 'Add Movie'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Admin Info */}
          <div className="px-6 py-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Admin Information</h3>
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <strong>Username:</strong> {user.username}
                </div>
                <div>
                  <strong>Email:</strong> {user.email}
                </div>
                <div>
                  <strong>Admin Status:</strong> {user.isAdmin ? '✅ Yes' : '❌ No'}
                </div>
                <div>
                  <strong>Join Date:</strong> {new Date(user.createdAt).toLocaleDateString()}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
