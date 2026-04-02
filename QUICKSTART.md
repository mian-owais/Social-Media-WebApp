# Quick Start Guide

## 🚀 Get Running in 5 Minutes!

### Step 1: Start MongoDB

**Windows:**

```bash
mongod
```

**macOS (with Homebrew):**

```bash
brew services start mongodb-community
```

**Linux:**

```bash
sudo systemctl start mongod
```

### Step 2: Start Backend Server

```bash
cd backend
npm install
npm run dev
```

✅ Server runs on `http://localhost:5000`

### Step 3: Start Frontend

**Option A: Using Python (Recommended)**

```bash
cd frontend
python -m http.server 8000
```

Then open: `http://localhost:8000`

**Option B: Using Node.js**

```bash
cd frontend
npx http-server
```

**Option C: Direct Browser**
Simply open `frontend/index.html` in your browser

### Step 4: Test the App

1. Go to `http://localhost:8000`
2. Register with:
   - Username: `testuser`
   - Email: `test@example.com`
   - Password: `password123`
3. Create a post with sample image URL:
   ```
   https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=500
   ```
4. Follow other users from Explore page
5. View your feed!

## 📱 Navigation

| Page         | Description                                |
| ------------ | ------------------------------------------ |
| **Home**     | Your personalized feed from followed users |
| **Explore**  | Discover new users to follow               |
| **Profile**  | Your profile, posts, and stats             |
| **Messages** | Coming soon feature                        |

## ⚡ Quick Features

| Feature          | How                                                  |
| ---------------- | ---------------------------------------------------- |
| **Create Post**  | Click "Post" → Add image URL → Write caption → Share |
| **Like Post**    | Click ❤️ icon                                        |
| **Comment**      | Click 💬 icon → Write comment → Post                 |
| **Follow User**  | Go to Explore → Click Follow                         |
| **Edit Profile** | Go to Profile → Click Edit Profile                   |
| **Delete Post**  | Click 🗑️ on your post                                |

## 🆘 Common Issues

| Issue                           | Solution                                                 |
| ------------------------------- | -------------------------------------------------------- |
| **"Cannot connect to MongoDB"** | Make sure mongod is running (`mongod` command)           |
| **"Connection refused :5000"**  | Backend not started, run `npm run dev` in backend folder |
| **"CORS error"**                | Make sure backend is running on port 5000                |
| **Image not showing**           | Use valid HTTPS image URLs                               |
| **Blank feed**                  | Follow some users from Explore first                     |

## 📸 Sample Image URLs

```
https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=500
https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=500
https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=500
https://images.unsplash.com/photo-1517849845537-1d51a20414de?w=500
https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=500
https://images.unsplash.com/photo-1485846234645-a62644f84728?w=500
```

## 🎯 Login After Registration

1. Username or email can be used
2. Password is mandatory
3. Token stored automatically
4. Auto-login on next visit

## 💡 Pro Tips

- **Keyboard Shortcuts**: Use Tab to navigate forms
- **Mobile**: Tap menu icon (☰) to toggle sidebar
- **Search**: Type in header search box to find users
- **Profile**: Click any username to view their profile
- **Dark Theme**: Already applied - perfect for night mode!

## 📦 Tech Check

After installation, verify:

```bash
# Backend
cd backend
npm list express mongoose cors

# Node version (should be v14+)
node --version

# MongoDB connection
# Try creating account - if successful, DB is connected
```

## 🔧 Customization

### Change Port (Backend)

Edit `backend/.env`:

```
PORT=5001
```

### Change API URL (Frontend)

Edit `frontend/app.js` line 2:

```javascript
const API_URL = "http://localhost:YOUR_PORT/api";
```

### MongoDB Atlas (Cloud)

Instead of local MongoDB:

1. Create account at mongodb.com/cloud/atlas
2. Create cluster
3. Update `.env`:

```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/socialmedia
```

## 🎓 Learning Resources

- **Express Docs**: https://expressjs.com
- **MongoDB Docs**: https://docs.mongodb.com
- **JavaScript Guide**: https://developer.mozilla.org/en-US/docs/Web/JavaScript

---

**You're all set! Happy coding! 🚀**
