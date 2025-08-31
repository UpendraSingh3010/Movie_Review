# Movie Review Platform

A full-stack movie review platform built with React, Node.js, Express, and MongoDB. Users can browse movies, read and write reviews, rate films, and manage their watchlists.

## Features

**Users:**

- `admin` / `admin123` - Administrator account -`admin@moviereview.com` - Email-Id -`admin123`-Password

- `movielover` / `password123` - Regular user -`movielover@example.com` - Email-Id -`password123`-Password

- `critic_pro` / `password123` - Professional critic -`critic@example.com` - Email-Id -`password123`-Password

### 🎬 Movie Management

- Browse movies with advanced filtering and search
- View movie details, cast, synopsis, and trailers
- Featured and trending movies sections
- Pagination and sorting options

### ⭐ Review System

- Rate movies with 1-5 star ratings
- Write detailed text reviews
- Mark reviews as spoiler-free or containing spoilers
- Like/dislike other users' reviews

### 👥 User Features

- User registration and authentication
- User profiles with review history
- Personal movie watchlists
- Profile customization

### 🔍 Advanced Search & Filtering

- Search by title, director, cast, or synopsis
- Filter by genre, year, rating, and more
- Sort by various criteria (rating, year, reviews)
- Pagination for large result sets

### 📱 Responsive Design

- Mobile-first responsive design
- Modern UI with Tailwind CSS
- Smooth animations and transitions
- Accessible navigation

## Tech Stack

### Frontend

- **React 18** - Modern React with hooks
- **React Router** - Client-side routing
- **Tailwind CSS** - Utility-first CSS framework
- **React Icons** - Icon library
- **React Hot Toast** - Toast notifications
- **Axios** - HTTP client

### Backend

- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB ODM
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **Express Validator** - Input validation

### Development Tools

- **Nodemon** - Auto-restart server
- **Concurrently** - Run multiple commands

## Prerequisites

Before running this project, make sure you have the following installed:

- **Node.js** (v16 or higher)
- **MongoDB** (v4.4 or higher)
- **npm** or **yarn**

## Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd movie-review-platform
   ```

2. **Install dependencies**

   ```bash
   npm run install-all
   ```

3. **Set up environment variables**

   Create a `.env` file in the `backend` directory:

   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/movie-review-platform
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   NODE_ENV=development
   ```

4. **Start MongoDB**

   Make sure MongoDB is running on your system:

   ```bash
   # On Windows
   net start MongoDB

   # On macOS/Linux
   sudo systemctl start mongod
   ```

5. **Seed the database (optional)**

   ```bash
   cd backend
   node seed.js
   ```

6. **Run the application**

   ```bash
   # Run both frontend and backend
   npm run dev

   # Or run separately:
   npm run server    # Backend only
   npm run client    # Frontend only
   ```

The application will be available at:

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000

## API Endpoints

### Authentication

- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user profile
- `PUT /api/auth/profile` - Update user profile
- `POST /api/auth/change-password` - Change password

### Movies

- `GET /api/movies` - Get all movies with filters
- `GET /api/movies/:id` - Get movie by ID
- `GET /api/movies/featured` - Get featured movies
- `GET /api/movies/trending` - Get trending movies
- `POST /api/movies` - Add new movie (admin only)
- `DELETE /api/movies/:id` - Delete movie (admin only)

### Reviews

- `GET /api/reviews/movie/:movieId` - Get reviews for a movie
- `GET /api/reviews/user/:userId` - Get reviews by a user
- `POST /api/reviews` - Submit a new review
- `PUT /api/reviews/:id` - Update a review
- `DELETE /api/reviews/:id` - Delete a review
- `POST /api/reviews/:id/reaction` - Like/dislike a review

### Users

- `GET /api/users/:userId` - Get user profile
- `GET /api/users/:userId/reviews` - Get user reviews
- `GET /api/users/:userId/stats` - Get user statistics
- `PUT /api/users/:userId` - Update user profile
- `GET /api/users/search/:query` - Search users

### Watchlist

- `GET /api/watchlist` - Get user's watchlist
- `POST /api/watchlist` - Add movie to watchlist
- `PUT /api/watchlist/:id` - Update watchlist item
- `DELETE /api/watchlist/:id` - Remove from watchlist
- `GET /api/watchlist/check/:movieId` - Check if movie is in watchlist

## Database Schema

### User

- `username` - Unique username
- `email` - Unique email address
- `password` - Hashed password
- `profilePicture` - Profile image URL
- `bio` - User biography
- `joinDate` - Account creation date
- `isAdmin` - Admin privileges flag
- `totalReviews` - Number of reviews written
- `averageRating` - Average rating given

### Movie

- `title` - Movie title
- `genre` - Array of genres
- `releaseYear` - Year of release
- `director` - Movie director
- `cast` - Array of cast members
- `synopsis` - Movie description
- `posterUrl` - Movie poster image
- `trailerUrl` - Movie trailer link
- `runtime` - Movie duration in minutes
- `averageRating` - Average user rating
- `totalRatings` - Number of ratings
- `totalReviews` - Number of reviews

### Review

- `user` - Reference to user
- `movie` - Reference to movie
- `rating` - 1-5 star rating
- `reviewText` - Review content
- `spoiler` - Spoiler flag
- `likes` - Array of user IDs who liked
- `dislikes` - Array of user IDs who disliked

### Watchlist

- `user` - Reference to user
- `movie` - Reference to movie
- `dateAdded` - When added to watchlist
- `priority` - Priority level (low/medium/high)
- `notes` - User notes

## Project Structure

```
movie-review-platform/
├── backend/                 # Backend server
│   ├── models/             # Database models
│   ├── routes/             # API routes
│   ├── middleware/         # Custom middleware
│   ├── config.env          # Environment variables
│   ├── server.js           # Main server file
│   └── seed.js             # Database seeder
├── frontend/               # React frontend
│   ├── public/             # Static files
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── contexts/       # React contexts
│   │   ├── pages/          # Page components
│   │   ├── App.js          # Main app component
│   │   └── index.js        # Entry point// GET /api/movies/:id
│   └── package.json
├── package.json            # Root package.json
└── README.md
```

## Available Scripts

### Root Directory

- `npm run dev` - Run both frontend and backend
- `npm run server` - Run backend only
- `npm run client` - Run frontend only
- `npm run install-all` - Install all dependencies
- `npm run build` - Build frontend for production

### Backend Directory

- `npm run dev` - Run with nodemon (development)
- `npm start` - Run production server
- `node seed.js` - Seed database with sample data

### Frontend Directory

- `npm start` - Start development server
- `npm run build` - Build for production
- `npm test` - Run tests

## Sample Data

The seed script creates sample users and movies:

**Movies:**

- The Shawshank Redemption
- The Godfather
- The Dark Knight
- Pulp Fiction
- Fight Club
- Inception
- The Matrix
- Goodfellas

## Acknowledgments

- Movie data and images are for demonstration purposes
- Icons provided by React Icons
- UI components styled with Tailwind CSS

## Future Enhancements

- [ ] Movie recommendation system
- [ ] Social features (follow users, see their reviews)
- [ ] Advanced search with multiple filters
- [ ] Movie trailer integration
- [ ] Admin dashboard
- [ ] Real-time notifications
- [ ] Mobile app
- [ ] API rate limiting improvements
- [ ] Caching layer
- [ ] Unit and integration tests
