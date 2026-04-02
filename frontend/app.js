// ========== CONFIG ==========
const API_URL = 'http://localhost:5000/api';
let currentUser = null;
let currentPostModal = null;
let currentCommentPostId = null;

// ========== UTILITIES ==========
function setButtonLoading(button, isLoading) {
  if (isLoading) {
    button.setAttribute('disabled', 'disabled');
    button.dataset.originalText = button.textContent;
    button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> ' + (button.textContent || 'Processing');
  } else {
    button.removeAttribute('disabled');
    button.textContent = button.dataset.originalText || button.textContent;
  }
}

function showToast(message, type = 'info', duration = 4000) {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  
  // Icon based on type
  let icon = 'fa-info-circle';
  if (type === 'success') icon = 'fa-check-circle';
  else if (type === 'error') icon = 'fa-exclamation-circle';
  else if (type === 'warning') icon = 'fa-exclamation-triangle';
  
  toast.innerHTML = `
    <i class="fas ${icon}"></i>
    <span class="toast-message">${message}</span>
    <button class="toast-close" aria-label="Close notification">&times;</button>
  `;
  
  // Close button handler
  toast.querySelector('.toast-close').addEventListener('click', () => {
    removeToast(toast);
  });
  
  container.appendChild(toast);
  
  // Auto remove after duration
  const timeoutId = setTimeout(() => removeToast(toast), duration);
  
  // Store timeout ID on toast for potential manual clearing
  toast.timeoutId = timeoutId;
}

function removeToast(toast) {
  if (toast.timeoutId) clearTimeout(toast.timeoutId);
  toast.classList.add('removing');
  setTimeout(() => toast.remove(), 300);
}

// ========== INITIALIZATION ==========
document.addEventListener('DOMContentLoaded', () => {
  initializeApp();
  setupEventListeners();
});

function initializeApp() {
  const token = localStorage.getItem('authToken');
  const user = localStorage.getItem('currentUser');

  if (token && user) {
    currentUser = JSON.parse(user);
    showMainApp();
    loadFeed();
  } else {
    showAuthPage();
  }
}

function setupEventListeners() {
  // Auth Tab Switch
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      switchAuthTab(e.target.dataset.tab);
    });
  });

  // Auth Forms
  document.getElementById('loginForm').addEventListener('submit', handleLogin);
  document.getElementById('registerForm').addEventListener('submit', handleRegister);

  // Navigation
  document.querySelectorAll('.nav-link[data-nav]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      navigateTo(e.currentTarget.dataset.nav);
    });
  });

  // Logout
  document.getElementById('logoutBtn').addEventListener('click', handleLogout);

  // Post Modal
  document.getElementById('openPostModal').addEventListener('click', () => {
    document.getElementById('postModal').classList.add('active');
  });

  document.getElementById('createPostForm').addEventListener('submit', handleCreatePost);
  document.querySelectorAll('.modal-close').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.target.closest('.modal').classList.remove('active');
    });
  });

  // Close modal on background click
  document.querySelectorAll('.modal').forEach((modal) => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.classList.remove('active');
      }
    });
  });

  // Post Caption Input Focus
  document.getElementById('postCaptionInput').addEventListener('focus', () => {
    document.getElementById('postModal').classList.add('active');
  });

  // Image File Upload
  document.getElementById('postImageFile').addEventListener('change', handleImageFileUpload);

    // Image Preview
  // Image Preview
  document.getElementById('postImageInput').addEventListener('input', (e) => {
    const preview = document.getElementById('imagePreview');
    if (e.target.value) {
      document.getElementById('postImageFile').value = '';
      preview.src = e.target.value;
      document.querySelector('.image-preview').classList.add('show');
    } else {
      document.querySelector('.image-preview').classList.remove('show');
    }
  });

  // Character Counter
  document.getElementById('postCaptionTextarea').addEventListener('input', (e) => {
    document.getElementById('charCount').textContent = e.target.value.length;
  });

  // Menu Button (Mobile)
  document.getElementById('menuBtn').addEventListener('click', () => {
    document.querySelector('.sidebar').classList.toggle('open');
  });

  // Search
  document.getElementById('searchInput').addEventListener('input', handleSearch);

  // Edit Profile Form
  document.getElementById('editProfileForm').addEventListener('submit', handleEditProfile);

  // Edit Profile Picture File Upload
  if (document.getElementById('editProfilePictureFile')) {
    document.getElementById('editProfilePictureFile').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;

      // Check file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        showToast('Image size must be less than 5MB', 'error');
        return;
      }

      // Clear URL input when file is selected
      document.getElementById('editProfilePictureUrl').value = '';

      // Read file and show preview
      const reader = new FileReader();
      reader.onload = (event) => {
        const preview = document.getElementById('editProfilePreview');
        preview.src = event.target.result;
        preview.style.display = 'block';
      };
      reader.readAsDataURL(file);
    });
  }

  // Edit Profile Picture URL Input
  if (document.getElementById('editProfilePictureUrl')) {
    document.getElementById('editProfilePictureUrl').addEventListener('input', (e) => {
      if (e.target.value) {
        // Clear file input when URL is entered
        document.getElementById('editProfilePictureFile').value = '';
        const preview = document.getElementById('editProfilePreview');
        preview.src = e.target.value;
        preview.style.display = 'block';
      } else {
        document.getElementById('editProfilePreview').style.display = 'none';
      }
    });
  }

  // Comments Form
  document.getElementById('addCommentForm').addEventListener('submit', handleAddComment);
}

// ========== AUTH FUNCTIONS ==========
function switchAuthTab(tab) {
  // Update buttons
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.classList.remove('active');
    if (btn.dataset.tab === tab) btn.classList.add('active');
  });

  // Update forms
  document.querySelectorAll('.tab-content').forEach((form) => {
    form.classList.remove('active');
  });

  if (tab === 'login') {
    document.getElementById('loginForm').classList.add('active');
    document.getElementById('registerForm').classList.remove('active');
  } else {
    document.getElementById('registerForm').classList.add('active');
    document.getElementById('loginForm').classList.remove('active');
  }
}

async function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;
  const submitBtn = e.target.querySelector('button[type="submit"]');

  setButtonLoading(submitBtn, true);

  try {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (!response.ok) {
      showAuthMessage('Invalid credentials', 'error');
      setButtonLoading(submitBtn, false);
      return;
    }

    localStorage.setItem('authToken', data.token);
    localStorage.setItem('currentUser', JSON.stringify(data.user));
    currentUser = data.user;

    showAuthMessage('Login successful!', 'success');
    setTimeout(() => {
      showMainApp();
      loadFeed();
    }, 1000);
  } catch (error) {
    showAuthMessage('Error: ' + error.message, 'error');
    setButtonLoading(submitBtn, false);
  }

  // Clear form
  document.getElementById('loginForm').reset();
}

async function handleRegister(e) {
  e.preventDefault();
  const username = document.getElementById('registerUsername').value;
  const email = document.getElementById('registerEmail').value;
  const password = document.getElementById('registerPassword').value;
  const submitBtn = e.target.querySelector('button[type="submit"]');

  setButtonLoading(submitBtn, true);

  try {
    const response = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password }),
    });

    const data = await response.json();

    if (!response.ok) {
      showAuthMessage(data.message || 'Registration failed', 'error');
      setButtonLoading(submitBtn, false);
      return;
    }

    localStorage.setItem('authToken', data.token);
    localStorage.setItem('currentUser', JSON.stringify(data.user));
    currentUser = data.user;

    showAuthMessage('Registration successful!', 'success');
    setTimeout(() => {
      showMainApp();
      loadFeed();
    }, 1000);
  } catch (error) {
    showAuthMessage('Error: ' + error.message, 'error');
    setButtonLoading(submitBtn, false);
  }

  document.getElementById('registerForm').reset();
}

function showAuthMessage(message, type) {
  const msgEl = document.getElementById('authMessage');
  msgEl.textContent = message;
  msgEl.className = `message show ${type}`;
  setTimeout(() => msgEl.classList.remove('show'), 3000);
}

function handleLogout() {
  localStorage.removeItem('authToken');
  localStorage.removeItem('currentUser');
  currentUser = null;
  showAuthPage();
}

// ========== UI FUNCTIONS ==========
function showAuthPage() {
  document.getElementById('authPage').classList.add('active');
  document.getElementById('mainApp').classList.remove('active');
}

function showMainApp() {
  document.getElementById('authPage').classList.remove('active');
  document.getElementById('mainApp').classList.add('active');
  updateUserProfile();
}

function updateUserProfile() {
  document.getElementById('userProfileMini').src =
    currentUser.profilePicture || 'https://via.placeholder.com/150?text=User';
}

function navigateTo(page) {
  // Update active navigation
  document.querySelectorAll('.nav-link[data-nav]').forEach((link) => {
    link.classList.remove('active');
  });
  document.querySelector(`.nav-link[data-nav="${page}"]`).classList.add('active');

  // Update active view
  document.querySelectorAll('.view').forEach((view) => {
    view.classList.remove('active');
  });
  document.getElementById(`${page}Page`).classList.add('active');

  // Load content
  if (page === 'feed') {
    loadFeed();
  } else if (page === 'explore') {
    loadExplore();
  } else if (page === 'profile') {
    loadProfile();
  } else if (page === 'messages') {
    loadConversations();
  }

  // Close mobile menu
  document.querySelector('.sidebar').classList.remove('open');
}

// ========== POST FUNCTIONS ==========
async function handleImageFileUpload(e) {
  const file = e.target.files[0];
  if (!file) return;

  // Check file size (max 5MB)
  if (file.size > 5 * 1024 * 1024) {
    showToast('Image size must be less than 5MB', 'error');
    return;
  }

  // Clear URL input when file is selected
  document.getElementById('postImageInput').value = '';

  // Read file and convert to Base64
  const reader = new FileReader();
  reader.onload = (event) => {
    const base64Image = event.target.result;
    document.getElementById('postImageInput').value = base64Image;
    
    // Show preview
    document.getElementById('imagePreview').src = base64Image;
    document.querySelector('.image-preview').classList.add('show');
  };
  reader.readAsDataURL(file);
}

async function handleCreatePost(e) {
  e.preventDefault();
  let image = document.getElementById('postImageInput').value;
  const caption = document.getElementById('postCaptionTextarea').value;
  const submitBtn = e.target.querySelector('button[type="submit"]');

  // Check if image is from file or URL
  if (!image) {
    showToast('Please upload an image or enter image URL', 'warning');
    return;
  }

  if (!caption) {
    showToast('Please write a caption', 'warning');
    return;
  }

  setButtonLoading(submitBtn, true);

  try {
    const response = await fetch(`${API_URL}/posts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('authToken')}`,
      },
      body: JSON.stringify({ image, caption }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || data.error || 'Failed to create post');
    }

    document.getElementById('postModal').classList.remove('active');
    document.getElementById('createPostForm').reset();
    document.getElementById('postImageFile').value = '';
    document.getElementById('postImageInput').value = '';
    document.querySelector('.image-preview').classList.remove('show');
    loadFeed();
    showToast('Post created successfully!', 'success');
    setButtonLoading(submitBtn, false);
  } catch (error) {
    showToast('Error: ' + error.message, 'error');
    setButtonLoading(submitBtn, false);
  }
}

async function loadFeed() {
  const feedContainer = document.getElementById('postsFeed');
  feedContainer.innerHTML = '<div class="loading"><div class="spinner"></div></div>';

  try {
    const response = await fetch(`${API_URL}/posts/feed`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('authToken')}`,
      },
    });

    if (!response.ok) throw new Error('Failed to load feed');

    const posts = await response.json();
    feedContainer.innerHTML = '';

    if (posts.length === 0) {
      feedContainer.innerHTML =
        '<div class="empty-state"><i class="fas fa-inbox"></i><p>No posts yet. Follow more users to see their posts!</p></div>';
      return;
    }

    posts.forEach((post) => {
      feedContainer.appendChild(createPostElement(post));
    });
  } catch (error) {
    feedContainer.innerHTML =
      '<div class="empty-state"><i class="fas fa-exclamation-circle"></i><p>Error loading feed</p></div>';
    console.error(error);
  }
}

function createPostElement(post) {
  const postCard = document.createElement('div');
  postCard.className = 'post-card';

  const author = post.author || {};
  const isLiked = post.likes.some(like => like.toString() === currentUser.id || like === currentUser.id);

  postCard.innerHTML = `
    <div class="post-header">
      <div class="post-user-info" onclick="viewProfile('${post.author._id}')">
        <img src="${author.profilePicture || 'https://via.placeholder.com/150?text=User'}" alt="Profile" class="post-user-avatar">
        <div class="post-user-details">
          <h4>${author.username}</h4>
          <p>${new Date(post.createdAt).toLocaleDateString()}</p>
        </div>
      </div>
      ${post.author._id === currentUser.id ? `<button class="post-options" onclick="deletePost('${post._id}')"><i class="fas fa-trash"></i></button>` : ''}
    </div>
    <img src="${post.image}" alt="Post" class="post-image">
    <div class="post-actions">
      <button class="action-btn ${isLiked ? 'liked' : ''}" onclick="toggleLike('${post._id}', this)">
        <i class="fas fa-heart"></i>
      </button>
      <button class="action-btn" onclick="openComments('${post._id}')">
        <i class="fas fa-comment"></i>
      </button>
      <button class="action-btn">
        <i class="fas fa-share"></i>
      </button>
    </div>
    <div class="post-likes">${post.likeCount} likes</div>
    <div class="post-caption">
      <strong>${author.username}</strong> ${post.caption}
    </div>
    ${post.commentCount > 0 ? `<button class="view-comments-btn" onclick="openComments('${post._id}')">View all ${post.commentCount} comments</button>` : ''}
    <p class="post-timestamp">${formatTime(post.createdAt)}</p>
  `;

  return postCard;
}

async function toggleLike(postId, btn) {
  const isLiked = btn.classList.contains('liked');
  const endpoint = isLiked ? 'unlike' : 'like';

  try {
    const response = await fetch(`${API_URL}/posts/${postId}/${endpoint}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${localStorage.getItem('authToken')}`,
      },
    });

    if (!response.ok) throw new Error('Failed to like post');

    const data = await response.json();
    btn.classList.toggle('liked');
    btn.closest('.post-card').querySelector('.post-likes').textContent = `${data.likeCount} likes`;
  } catch (error) {
    console.error(error);
  }
}

async function deletePost(postId) {
  if (!confirm('Are you sure you want to delete this post?')) return;

  try {
    const response = await fetch(`${API_URL}/posts/${postId}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${localStorage.getItem('authToken')}`,
      },
    });

    if (!response.ok) throw new Error('Failed to delete post');

    loadFeed();
  } catch (error) {
    showToast('Error: ' + error.message, 'error');
  }
}

// ========== EXPLORE FUNCTIONS ==========
async function loadExplore() {
  const exploreContainer = document.getElementById('exploreUsers');
  exploreContainer.innerHTML = '<div class="loading"><div class="spinner"></div></div>';

  try {
    const response = await fetch(`${API_URL}/users`);
    if (!response.ok) throw new Error('Failed to load users');

    const users = await response.json();
    exploreContainer.innerHTML = '';

    users.forEach((user) => {
      exploreContainer.appendChild(createUserCard(user));
    });
  } catch (error) {
    console.error(error);
    exploreContainer.innerHTML =
      '<div class="empty-state"><i class="fas fa-exclamation-circle"></i><p>Error loading users</p></div>';
  }
}

function createUserCard(user) {
  const card = document.createElement('div');
  card.className = 'user-card';

  const isFollowing = currentUser.following && currentUser.following.includes(user._id);

  card.innerHTML = `
    <img src="${user.profilePicture || 'https://via.placeholder.com/150?text=User'}" alt="Profile" class="user-avatar">
    <h3>${user.username}</h3>
    <p>${user.bio || 'No bio yet'}</p>
    <button class="btn-follow ${isFollowing ? 'following' : ''}" onclick="toggleFollow('${user._id}', this)">
      ${isFollowing ? 'Following' : 'Follow'}
    </button>
  `;

  card.addEventListener('click', (e) => {
    if (!e.target.classList.contains('btn-follow')) {
      viewProfile(user._id);
    }
  });

  return card;
}

async function toggleFollow(userId, btn) {
  const isFollowing = btn.classList.contains('following');
  const endpoint = isFollowing ? 'unfollow' : 'follow';

  try {
    const response = await fetch(`${API_URL}/users/${userId}/${endpoint}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${localStorage.getItem('authToken')}`,
      },
    });

    if (!response.ok) throw new Error('Failed to follow user');

    btn.classList.toggle('following');
    btn.textContent = btn.classList.contains('following') ? 'Following' : 'Follow';

    // Update current user following list
    if (isFollowing) {
      currentUser.following = currentUser.following.filter((id) => id !== userId);
    } else {
      currentUser.following.push(userId);
    }
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
  } catch (error) {
    console.error(error);
  }
}

async function handleSearch(e) {
  const query = e.target.value.toLowerCase();
  if (!query) {
    loadExplore();
    return;
  }

  try {
    const response = await fetch(`${API_URL}/users`);
    const users = await response.json();
    const filtered = users.filter(
      (u) => u.username.toLowerCase().includes(query) || (u.bio && u.bio.toLowerCase().includes(query))
    );

    const container = document.getElementById('exploreUsers');
    container.innerHTML = '';
    filtered.forEach((user) => container.appendChild(createUserCard(user)));
  } catch (error) {
    console.error(error);
  }
}

// ========== PROFILE FUNCTIONS ==========
async function loadProfile() {
  const profilePage = document.getElementById('profilePage');
  profilePage.innerHTML = '<div class="loading"><div class="spinner"></div></div>';

  try {
    const response = await fetch(`${API_URL}/users/${currentUser.id}`);
    if (!response.ok) throw new Error('Failed to load profile');

    const user = await response.json();

    // Load user posts
    const postsResponse = await fetch(`${API_URL}/posts/user/${currentUser.id}`);
    const posts = postsResponse.ok ? await postsResponse.json() : [];

    profilePage.innerHTML = createProfileHTML(user, posts);

    // Add event listeners
    document.getElementById('editProfileBtn').addEventListener('click', () => {
      openEditProfile(user);
    });
  } catch (error) {
    profilePage.innerHTML =
      '<div class="empty-state"><i class="fas fa-exclamation-circle"></i><p>Error loading profile</p></div>';
    console.error(error);
  }
}

function createProfileHTML(user, posts) {
  return `
    <div class="profile-header">
      <div class="profile-info">
        <div class="profile-avatar-container">
          <img src="${user.profilePicture || 'https://via.placeholder.com/150?text=User'}" alt="Profile" class="profile-avatar">
        </div>
        <div class="profile-details">
          <div class="profile-name-section">
            <h1>${user.username}</h1>
          </div>
          ${user._id === currentUser.id ? `<div class="profile-buttons"><button class="btn-small" id="editProfileBtn">Edit Profile</button></div>` : `<div class="profile-buttons"><button class="btn-small" onclick="toggleFollow('${user._id}', this)">Follow</button></div>`}
          <div class="profile-stats">
            <div class="stat">
              <div class="stat-value">${posts.length}</div>
              <div class="stat-label">posts</div>
            </div>
            <div class="stat">
              <div class="stat-value">${user.followers.length}</div>
              <div class="stat-label">followers</div>
            </div>
            <div class="stat">
              <div class="stat-value">${user.following.length}</div>
              <div class="stat-label">following</div>
            </div>
          </div>
          <div class="profile-bio">${user.bio || 'No bio yet'}</div>
        </div>
      </div>
    </div>
    <div class="profile-posts">
      <div class="profile-posts-header">
        <button class="posts-filter active">POSTS</button>
      </div>
      ${
        posts.length > 0
          ? `
        <div class="posts-grid">
          ${posts.map((post) => `<div class="post-thumbnail"><img src="${post.image}" alt="Post"></div>`).join('')}
        </div>
      `
          : `<div class="empty-state"><i class="fas fa-inbox"></i><p>No posts yet</p></div>`
      }
    </div>
  `;
}

function openEditProfile(user) {
  document.getElementById('editProfilePictureUrl').value = '';
  document.getElementById('editProfilePictureFile').value = '';
  document.getElementById('editProfilePreview').style.display = 'none';
  document.getElementById('editBio').value = user.bio || '';
  document.getElementById('editProfileModal').classList.add('active');
}

async function handleEditProfile(e) {
  e.preventDefault();
  const profilePictureFile = document.getElementById('editProfilePictureFile').files[0];
  const profilePictureUrl = document.getElementById('editProfilePictureUrl').value;
  const bio = document.getElementById('editBio').value;
  const submitBtn = e.target.querySelector('button[type="submit"]');

  setButtonLoading(submitBtn, true);

  try {
    const formData = new FormData();
    
    // Send file if selected, otherwise send URL
    if (profilePictureFile) {
      formData.append('profilePicture', profilePictureFile);
    } else if (profilePictureUrl) {
      formData.append('profilePictureUrl', profilePictureUrl);
    }
    
    formData.append('bio', bio);

    const response = await fetch(`${API_URL}/users/${currentUser.id}`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${localStorage.getItem('authToken')}`,
      },
      body: formData,
    });

    if (!response.ok) throw new Error('Failed to update profile');

    const updatedUser = await response.json();
    currentUser = updatedUser;
    localStorage.setItem('currentUser', JSON.stringify(updatedUser));

    document.getElementById('editProfileModal').classList.remove('active');
    document.getElementById('editProfileForm').reset();
    document.getElementById('editProfilePreview').style.display = 'none';
    loadProfile();
    showToast('Profile updated successfully!', 'success');
    setButtonLoading(submitBtn, false);
  } catch (error) {
    showToast('Error updating profile: ' + error.message, 'error');
    setButtonLoading(submitBtn, false);
  }
}

async function viewProfile(userId) {
  try {
    const response = await fetch(`${API_URL}/users/${userId}`);
    if (!response.ok) throw new Error('Failed to load profile');

    const user = await response.json();

    // Load user posts
    const postsResponse = await fetch(`${API_URL}/posts/user/${userId}`);
    const posts = postsResponse.ok ? await postsResponse.json() : [];

    const profileContent = document.getElementById('profileContent');
    profileContent.innerHTML = `
      <div class="profile-info">
        <div class="profile-avatar-container">
          <img src="${user.profilePicture || 'https://via.placeholder.com/150?text=User'}" alt="Profile" class="profile-avatar">
        </div>
        <div class="profile-details">
          <div class="profile-name-section">
            <h1>${user.username}</h1>
          </div>
          <div class="profile-buttons">
            <button class="btn-small" onclick="toggleFollow('${user._id}', this)">Follow</button>
          </div>
          <div class="profile-stats">
            <div class="stat">
              <div class="stat-value">${posts.length}</div>
              <div class="stat-label">posts</div>
            </div>
            <div class="stat">
              <div class="stat-value">${user.followers.length}</div>
              <div class="stat-label">followers</div>
            </div>
            <div class="stat">
              <div class="stat-value">${user.following.length}</div>
              <div class="stat-label">following</div>
            </div>
          </div>
          <div class="profile-bio">${user.bio || 'No bio yet'}</div>
        </div>
      </div>
      ${
        posts.length > 0
          ? `
        <div class="posts-grid" style="margin-top: 20px;">
          ${posts.map((post) => `<div class="post-thumbnail"><img src="${post.image}" alt="Post"></div>`).join('')}
        </div>
      `
          : ''
      }
    `;

    document.getElementById('profileModal').classList.add('active');
  } catch (error) {
    showToast('Error loading profile: ' + error.message, 'error');
  }
}

// ========== COMMENTS FUNCTIONS ==========
async function openComments(postId) {
  currentCommentPostId = postId;
  const commentsList = document.getElementById('commentsList');
  commentsList.innerHTML = '<div class="loading"><div class="spinner"></div></div>';

  try {
    const response = await fetch(`${API_URL}/comments/${postId}`);
    if (!response.ok) throw new Error('Failed to load comments');

    const comments = await response.json();
    commentsList.innerHTML = '';

    comments.forEach((comment) => {
      commentsList.appendChild(createCommentElement(comment));
    });
  } catch (error) {
    commentsList.innerHTML = '<div class="empty-state"><p>Error loading comments</p></div>';
    console.error(error);
  }

  document.getElementById('commentsModal').classList.add('active');
}

function createCommentElement(comment) {
  const div = document.createElement('div');
  div.className = 'comment-item';
  const isLiked = comment.likes.some(like => like.toString() === currentUser.id || like === currentUser.id);

  div.innerHTML = `
    <div class="comment-user">
      <img src="${comment.author.profilePicture || 'https://via.placeholder.com/150?text=User'}" alt="Profile" class="comment-user-pic">
      <span class="comment-user-name" onclick="viewProfile('${comment.author._id}')">${comment.author.username}</span>
    </div>
    <p class="comment-text">${comment.text}</p>
    <div class="comment-meta">
      <span>${formatTime(comment.createdAt)}</span>
      <button onclick="toggleCommentLike('${comment._id}', this, ${isLiked})">
        <strong><span>${comment.likes.length > 0 ? comment.likes.length : 0}</span> <i>${isLiked ? 'Liked' : 'Like'}</i></strong>
      </button>
      ${comment.author._id === currentUser.id ? `<button onclick="deleteComment('${comment._id}')">Delete</button>` : ''}
    </div>
  `;

  return div;
}

async function handleAddComment(e) {
  e.preventDefault();
  const text = document.getElementById('commentInput').value;

  if (!text) return;

  try {
    const response = await fetch(`${API_URL}/comments/${currentCommentPostId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('authToken')}`,
      },
      body: JSON.stringify({ text }),
    });

    if (!response.ok) throw new Error('Failed to add comment');

    document.getElementById('commentInput').value = '';
    openComments(currentCommentPostId); // Reload comments
  } catch (error) {
    showToast('Error adding comment: ' + error.message, 'error');
  }
}

async function toggleCommentLike(commentId, btn, isLiked) {
  const endpoint = isLiked ? 'unlike' : 'like';

  // Optimistic UI Update
  const countSpan = btn.querySelector('span');
  const textIcon = btn.querySelector('i');
  let count = parseInt(countSpan.textContent) || 0;

  if (isLiked) {
    textIcon.textContent = 'Like';
    count = Math.max(0, count - 1);
  } else {
    textIcon.textContent = 'Liked';
    count += 1;
  }
  countSpan.textContent = count;
  
  // Update the onclick handler for future clicks
  btn.onclick = () => toggleCommentLike(commentId, btn, !isLiked);

  try {
    const response = await fetch(`${API_URL}/comments/${commentId}/${endpoint}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${localStorage.getItem('authToken')}`,
      },
    });

    if (!response.ok) throw new Error('Failed to like comment');

    // Remove the full re-rendering
    // openComments(currentCommentPostId); 
  } catch (error) {
    console.error(error);
    showToast('Failed to update comment like. Please try again.', 'error');
    
    // Revert optimistic update on failure
    if (!isLiked) {
      textIcon.textContent = 'Like';
      count = Math.max(0, count - 1);
    } else {
      textIcon.textContent = 'Liked';
      count += 1;
    }
    countSpan.textContent = count;
    btn.onclick = () => toggleCommentLike(commentId, btn, isLiked);
  }
}

async function deleteComment(commentId) {
  if (!confirm('Delete this comment?')) return;

  // Optimistic UI Update: Find the comment container to remove it immediately
  const commentContainer = document.querySelector(`.comment-item button[onclick*="'${commentId}'"]`).closest('.comment-item');
  if (commentContainer) commentContainer.style.opacity = '0.5';

  try {
    const response = await fetch(`${API_URL}/comments/${commentId}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${localStorage.getItem('authToken')}`,
      },
    });

    if (!response.ok) throw new Error('Failed to delete comment');

    if (commentContainer) {
      commentContainer.remove();
    } else {
      openComments(currentCommentPostId); // Fallback: full reload if element wasn't found
    }
    
    // Update local post comment count state
    const postCommentsCountSpan = document.querySelector(`[data-post-id="${currentCommentPostId}"] .comment-count`);
    if(postCommentsCountSpan) {
       postCommentsCountSpan.textContent = Math.max(0, parseInt(postCommentsCountSpan.textContent) - 1);
    }

  } catch (error) {
    if (commentContainer) commentContainer.style.opacity = '1';
    showToast('Error deleting comment: ' + error.message, 'error');
  }
}

// ========== UTILITY FUNCTIONS ==========
function formatTime(timestamp) {
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString();
}

// ========== MESSAGE PAGE INITIALIZATION ==========
let allConversations = []; // Store for search

async function initMessagesPage() {
  // Set up search functionality
  const conversationSearch = document.getElementById('conversationSearch');
  if (conversationSearch) {
    conversationSearch.addEventListener('input', (e) => {
      filterConversations(e.target.value);
    });
  }
}

function filterConversations(searchTerm) {
  const conversationsList = document.getElementById('conversationsList');
  const filtered = allConversations.filter(conv => 
    conv.userName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (filtered.length === 0) {
    conversationsList.innerHTML = '<div class="empty-state"><i class="fas fa-search"></i><p>No conversations found</p></div>';
    return;
  }

  conversationsList.innerHTML = filtered.map(conv => `
    <div class="conversation-item ${currentChatUserId === conv.userId ? 'active' : ''}" 
         onclick="openChat('${conv.userId}', '${conv.userName}', '${conv.userAvatar}')">
      <img src="${conv.userAvatar || 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2248%22 height=%2248%22 viewBox=%220 0 48 48%22%3E%3Crect width=%2248%22 height=%2248%22 fill=%22%23ccc%22/%3E%3Ctext x=%2224%22 y=%2226%22 font-size=%2224%22 text-anchor=%22middle%22 fill=%22%23999%22%3E%3F%3C/text%3E%3C/svg%3E'}" 
             alt="${conv.userName}" class="conversation-avatar" />
      <div class="conversation-info">
        <div class="conversation-name">${conv.userName}</div>
        <div class="conversation-last-message">${conv.lastMessage || 'No messages yet'}</div>
      </div>
      ${conv.unreadCount > 0 ? `<div class="unread-badge">${conv.unreadCount}</div>` : ''}
    </div>
  `).join('');
}

async function loadConversations() {
  try {
    const response = await fetch(`${API_URL}/messages/conversations`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${localStorage.getItem('authToken')}`,
      },
    });

    if (!response.ok) throw new Error('Failed to load conversations');

    allConversations = await response.json(); // Store for search
    const conversationsList = document.getElementById('conversationsList');
    
    // Clear search box when reloading
    const conversationSearch = document.getElementById('conversationSearch');
    if (conversationSearch) conversationSearch.value = '';

    if (allConversations.length === 0) {
      conversationsList.innerHTML = '<div class="empty-state"><i class="fas fa-envelope"></i><p>No conversations yet</p></div>';
      return;
    }

    conversationsList.innerHTML = allConversations.map(conv => `
      <div class="conversation-item ${currentChatUserId === conv.userId ? 'active' : ''}" 
           onclick="openChat('${conv.userId}', '${conv.userName}', '${conv.userAvatar}')">
        <img src="${conv.userAvatar || 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2248%22 height=%2248%22 viewBox=%220 0 48 48%22%3E%3Crect width=%2248%22 height=%2248%22 fill=%22%23ccc%22/%3E%3Ctext x=%2224%22 y=%2226%22 font-size=%2224%22 text-anchor=%22middle%22 fill=%22%23999%22%3E%3F%3C/text%3E%3C/svg%3E'}" 
               alt="${conv.userName}" class="conversation-avatar" />
        <div class="conversation-info">
          <div class="conversation-name">${conv.userName}</div>
          <div class="conversation-last-message">${conv.lastMessage || 'No messages yet'}</div>
        </div>
        ${conv.unreadCount > 0 ? `<div class="unread-badge">${conv.unreadCount}</div>` : ''}
      </div>
    `).join('');
  } catch (error) {
    console.error(error);
    showToast('Error loading conversations: ' + error.message, 'error');
  }
}

async function openChat(userId, userName, userAvatar) {
  currentChatUserId = userId;
  
  // Update active conversation
  document.querySelectorAll('.conversation-item').forEach(item => {
    item.classList.remove('active');
  });
  event.currentTarget.classList.add('active');
  
  // Show chat window
  const chatContent = document.getElementById('chatContent');
  const emptyChat = document.getElementById('emptyChat');
  chatContent.style.display = 'flex';
  emptyChat.style.display = 'none';
  
  // Update chat header
  document.getElementById('chatUserName').textContent = userName;
  document.getElementById('chatUserAvatar').src = userAvatar || 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2240%22 height=%2240%22 viewBox=%220 0 40 40%22%3E%3Crect width=%2240%22 height=%2240%22 fill=%22%23ccc%22/%3E%3Ctext x=%2220%22 y=%2222%22 font-size=%2220%22 text-anchor=%22middle%22 fill=%22%23999%22%3E%3F%3C/text%3E%3C/svg%3E';
  
  // Load messages
  await loadMessages(userId);
  
  // Mark messages as read
  await markMessagesAsRead(userId);
  
  // Refresh conversations to remove unread badge
  loadConversations();
  
  // Setup send button listener when chat opens
  setupMessageFormListener();
}

function setupMessageFormListener() {
  const messageForm = document.getElementById('messageForm');
  const messageInput = document.getElementById('messageInput');
  
  if (!messageForm) return;
  
  // Remove old listeners by cloning the form
  const newForm = messageForm.cloneNode(true);
  messageForm.parentNode.replaceChild(newForm, messageForm);
  
  // Add new listener to fresh form
  newForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (currentChatUserId) {
      await sendMessage(currentChatUserId);
    }
  });
}

async function loadMessages(userId) {
  try {
    const response = await fetch(`${API_URL}/messages/${userId}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${localStorage.getItem('authToken')}`,
      },
    });

    if (!response.ok) throw new Error('Failed to load messages');

    const messages = await response.json();
    const chatMessages = document.getElementById('chatMessages');
    
    if (messages.length === 0) {
      chatMessages.innerHTML = '<div class="empty-state" style="flex: 1; justify-content: center;"><i class="fas fa-comments"></i><p>No messages yet. Start the conversation!</p></div>';
      return;
    }

    chatMessages.innerHTML = messages.map(msg => {
      const isOwn = msg.sender === currentUser.id || msg.sender._id === currentUser.id;
      const time = new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      return `
        <div class="message ${isOwn ? 'own' : 'other'}">
          <div>
            <div class="message-bubble">${escapeHtml(msg.text)}</div>
            <div class="message-time">${time}</div>
          </div>
        </div>
      `;
    }).join('');

    // Scroll to bottom
    chatMessages.scrollTop = chatMessages.scrollHeight;
  } catch (error) {
    console.error(error);
    showToast('Error loading messages: ' + error.message, 'error');
  }
}

async function sendMessage(userId) {
  const messageInput = document.getElementById('messageInput');
  const message = messageInput.value.trim();

  if (!message) {
    showToast('Message cannot be empty', 'warning');
    return;
  }

  // Optimistic UI Update
  const chatMessages = document.getElementById('chatMessages');
  const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const messageElement = document.createElement('div');
  messageElement.className = 'message own';
  messageElement.innerHTML = `
    <div>
      <div class="message-bubble">${escapeHtml(message)}</div>
      <div class="message-time">${time}</div>
    </div>
  `;
  chatMessages.appendChild(messageElement);
  messageInput.value = '';
  chatMessages.scrollTop = chatMessages.scrollHeight;

  try {
    const response = await fetch(`${API_URL}/messages/${userId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('authToken')}`,
      },
      body: JSON.stringify({ text: message }),
    });

    if (!response.ok) throw new Error('Failed to send message');

    // Reload conversations to update last message
    loadConversations();
  } catch (error) {
    console.error(error);
    messageElement.remove();
    messageInput.value = message;
    showToast('Error sending message: ' + error.message, 'error');
  }
}

async function markMessagesAsRead(userId) {
  try {
    await fetch(`${API_URL}/messages/${userId}/read`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${localStorage.getItem('authToken')}`,
      },
    });
  } catch (error) {
    console.error('Error marking messages as read:', error);
  }
}

function escapeHtml(text) {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  };
  return text.replace(/[&<>"']/g, m => map[m]);
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  initMessagesPage();
});
