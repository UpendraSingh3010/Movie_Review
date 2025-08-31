import React from 'react';
import { FaUser } from 'react-icons/fa';

const Profile = () => {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center py-12">
          <FaUser className="mx-auto h-24 w-24 text-primary-400 mb-4" />
          <h1 className="text-3xl font-bold text-gray-900 mb-4">User Profile</h1>
          <p className="text-gray-500">
            This page will display user profile information, review history, and allow profile editing.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Profile;
