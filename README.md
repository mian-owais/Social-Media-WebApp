# Sceneroi - Social Media App

A full-stack social media application inspired by Instagram, built with Express.js, MongoDB, and vanilla JavaScript.

## Features

✨ **User Management**

- User Registration & Authentication (JWT)
- User Profiles with Bio and Profile Pictures
- Follow/Unfollow System

📸 **Posts & Comments**

- Create, Read, and Delete Posts with Images
- Add Comments to Posts
- Delete Your Own Comments

❤️ **Like System**

- Like/Unlike Posts
- Like/Unlike Comments
- Real-time Like Counts

🔍 **Discovery**

- Explore Page with User Suggestions
- Search Users by Username or Bio
- User Feed Based on Following

🎨 **UI/UX**

- Instagram-like Dark-Themed Interface
- Responsive Design (Desktop & Mobile)
- Smooth Animations and Transitions
- Real-time Updates

## Tech Stack

### Frontend

- **HTML5** - Structure
- **CSS3** - Styling (Modern, Responsive)
- **Vanilla JavaScript** - Interactivity

### Backend

- **Node.js** - Runtime
- **Express.js** - Web Framework
- **MongoDB** - Database
- **JWT** - Authentication
- **bcryptjs** - Password Hashing
- **CORS** - Cross-Origin Resource Sharing

## Project Structure

```
Task_02/
├── backend/
│   ├── models/
│   │   ├── User.js          # User schema
│   │   ├── Post.js          # Post schema
│   │   └── Comment.js       # Comment schema
│   ├── routes/
│   │   ├── auth.js          # Authentication endpoints
│   │   ├── users.js         # User endpoints
│   │   ├── posts.js         # Post endpoints
│   │   └── comments.js      # Comment endpoints
│   ├── middleware/
│   │   └── auth.js          # JWT authentication middleware
│   ├── config/
│   │   └── db.js            # MongoDB connection
│   ├── server.js            # Main server file
│   ├── package.json         # Dependencies
│   └── .env                 # Environment variables
└── frontend/
    ├── index.html           # Main HTML file
    ├── styles.css           # CSS styling
    └── app.js               # JavaScript application logic
```

## Installation & Setup

### Prerequisites

- Node.js (v14+)
- MongoDB (Local or Atlas)
- npm or yarn

### Backend Setup

1. **Navigate to backend directory:**

   ```bash
   cd backend
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Configure environment variables (.env):**

   ```
   MONGODB_URI=mongodb://localhost:27017/socialmedia
   JWT_SECRET=your_secure_jwt_secret_here
   PORT=5000
   ```

4. **Start MongoDB** (if running locally):

   ```bash
   # On Windows
   mongod

   # On macOS (with Homebrew)
   brew services start mongodb-community

   # On Linux
   sudo systemctl start mongod
   ```

5. **Start the backend server:**

   ```bash
   npm run dev
   # or
   npm start
   ```

   Server will run on `http://localhost:5000`

### Frontend Setup

1. **Navigate to frontend directory:**

   ```bash
   cd frontend
   ```

2. **No installation needed!** The frontend is vanilla JavaScript.

3. **Open in browser:**
   - Simply open `index.html` in your web browser
   - Or use a local server:

     ```bash
     # Using Python 3
     python -m http.server 8000

     # Using Node.js
     npx http-server

     # Using Live Server (if installed)
     live-server
     ```

4. **Access the app:**
   - Open `http://localhost:8000` (or your server port)

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Users

- `GET /api/users` - Get all users
- `GET /api/users/:userId` - Get user profile
- `PUT /api/users/:userId` - Update user profile
- `POST /api/users/:userId/follow` - Follow user
- `POST /api/users/:userId/unfollow` - Unfollow user
- `GET /api/users/:userId/followers` - Get followers
- `GET /api/users/:userId/following` - Get following list

### Posts

- `GET /api/posts/feed` - Get user's personalized feed
- `POST /api/posts` - Create new post
- `GET /api/posts/user/:userId` - Get user's posts
- `GET /api/posts/:postId` - Get single post
- `POST /api/posts/:postId/like` - Like a post
- `POST /api/posts/:postId/unlike` - Unlike a post
- `DELETE /api/posts/:postId` - Delete post

### Comments

- `GET /api/comments/:postId` - Get post comments
- `POST /api/comments/:postId` - Create comment
- `POST /api/comments/:commentId/like` - Like comment
- `POST /api/comments/:commentId/unlike` - Unlike comment
- `DELETE /api/comments/:commentId` - Delete comment

## Usage

### Register & Login

1. Open the app and go to the Register tab
2. Enter username, email, and password
3. Click Register
4. Or use Login if you already have an account

### Create a Post

1. Click "Post" button or click the text input area
2. Enter image URL in the modal
3. Write your caption
4. Click "Share Post"

### Interact with Posts

- **Like** - Click the heart icon to like/unlike
- **Comment** - Click the comment icon to add comments
- **Delete** - (Your posts only) Click the trash icon

### Follow Users

1. Go to Explore page
2. Browse users or search by username
3. Click "Follow" button to follow users
4. Click "Following" to unfollow

### View Profiles

- Click on any username or profile picture to view their profile
- See their posts, followers, and following count

### Edit Your Profile

1. Go to Profile page
2. Click "Edit Profile"
3. Update your profile picture URL and bio
4. Click "Save Changes"

## Sample Data

### Test Credentials (After Registration)

```
Email: test@example.com
Password: password123
```

### Sample Image URLs (for posts)

- https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=500
- https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=500
- https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=500

## Features Details

### Authentication

- JWT-based authentication
- Secure password hashing with bcryptjs
- Token stored in localStorage
- Auto logout on token expiration

### Database

- MongoDB Collections:
  - **Users** - User profiles, followers, following
  - **Posts** - Post content, images, likes, comments
  - **Comments** - Comment text, author, likes

### Real-time Updates

- Posts update immediately after creation
- Likes/unlikes reflect instantly
- Comments load real-time from database

## Responsive Design

### Desktop (1280px+)

- Full sidebar navigation
- Two-column layout when available
- Optimal spacing and sizing

### Tablet (768px - 1279px)

- Collapsible sidebar
- Adjusted grid layouts
- Touch-friendly buttons

### Mobile (< 768px)

- Bottom navigation for quick access
- Single column layout
- Mobile-optimized modals
- Full-screen experiences

## Troubleshooting

### MongoDB Connection Error

- Check if MongoDB is running
- Verify MONGODB_URI in .env
- For Atlas: Ensure IP whitelist includes your IP

### CORS Error

- Backend CORS is configured for localhost
- For production, update CORS settings in server.js

### Blank Feed

- You need to follow users to see their posts
- Create posts on your own profile
- Go to Explore and follow users

### Images Not Loading

- Ensure image URLs are valid and publicly accessible
- Use HTTPS URLs when possible
- Test URL directly in browser

## Future Enhancements

- [ ] Direct Messaging
- [ ] Notifications System
- [ ] Hashtags and Trending
- [ ] Story Features
- [ ] Photo Filters
- [ ] Video Support
- [ ] Like Notifications
- [ ] Search History
- [ ] User Blocking
- [ ] Report/Block System
- [ ] Bookmark Posts
- [ ] Share to External Platforms
- [ ] Dark/Light Mode Toggle

## Security Notes

⚠️ **Important**: This is a demo application. For production:

- Change JWT_SECRET to a strong random value
- Use HTTPS instead of HTTP
- Implement rate limiting
- Add input validation and sanitization
- Use environment-specific configs
- Implement forgot password functionality
- Add email verification
- Use secure cookies for JWT
- Implement CSRF protection

## Performance Tips

- Use image compression tools before uploading
- Implement pagination for feeds
- Cache user profiles
- Use CDN for static assets
- Implement lazy loading for images

## Support

For issues or questions, please check:

1. Console for error messages
2. Network tab in DevTools
3. MongoDB connection status
4. .env file configuration

## License

MIT License - Feel free to use and modify

## Author

Created as a Demo Social Media Platform

---

**Enjoy using Sceneroi!** 🎉📸
