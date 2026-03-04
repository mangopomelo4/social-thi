// Superposition Stories - Main Application
import {
  signInWithGoogle,
  logoutUser,
  getCurrentUser,
  onAuthChange,
  createStory,
  getAllStories,
  getBranchStories,
  entangleStory,
  onStoriesUpdate
} from './firebase.js';

// ============ STATE ============
let currentUser = null;
let allStories = [];

// ============ DOM ELEMENTS ============
const loginPage = document.getElementById('login-page');
const appContainer = document.getElementById('app-container');
const googleSigninBtn = document.getElementById('google-signin-btn');
const logoutBtn = document.getElementById('logout-btn');
const userName = document.getElementById('user-name');
const storyInput = document.getElementById('story-input');
const postButton = document.getElementById('post-button');
const storiesContainer = document.getElementById('stories-container');

// ============ INITIALIZATION ============

/**
 * Initialize the app - set up auth listeners and load stories
 */
function init() {
  setupAuthListeners();
  setupEventListeners();
}

/**
 * Set up authentication state listener
 */
function setupAuthListeners() {
  onAuthChange((user) => {
    currentUser = user;
    
    if (user) {
      // User is signed in
      showAppContainer();
      userName.textContent = user.displayName || 'User';
      loadStories();
      setupStoriesListener();
    } else {
      // User is signed out
      showLoginPage();
      allStories = [];
    }
  });
}

/**
 * Set up event listeners for buttons and inputs
 */
function setupEventListeners() {
  googleSigninBtn.addEventListener('click', handleSignIn);
  logoutBtn.addEventListener('click', handleLogout);
  postButton.addEventListener('click', handlePostStory);
}

/**
 * Set up real-time listener for stories updates
 */
function setupStoriesListener() {
  try {
    onStoriesUpdate((stories) => {
      allStories = stories;
      renderStories();
    });
  } catch (error) {
    console.error('Error setting up stories listener:', error);
  }
}

// ============ UI VISIBILITY ============

/**
 * Show login page and hide app
 */
function showLoginPage() {
  loginPage.classList.remove('hidden');
  appContainer.classList.add('hidden');
  logoutBtn.style.display = 'none';
}

/**
 * Show app container and hide login page
 */
function showAppContainer() {
  loginPage.classList.add('hidden');
  appContainer.classList.remove('hidden');
  logoutBtn.style.display = 'inline-block';
}

// ============ AUTHENTICATION HANDLERS ============

/**
 * Handle Google sign in
 */
async function handleSignIn() {
  try {
    googleSigninBtn.disabled = true;
    googleSigninBtn.textContent = 'Signing in...';
    
    const result = await signInWithGoogle();
    console.log('User signed in:', result.user);
  } catch (error) {
    console.error('Sign in error:', error);
    alert('Failed to sign in. Please try again.');
  } finally {
    googleSigninBtn.disabled = false;
    googleSigninBtn.textContent = 'Sign In with Google';
  }
}

/**
 * Handle logout
 */
async function handleLogout() {
  try {
    logoutBtn.disabled = true;
    logoutBtn.textContent = 'Logging out...';
    
    await logoutUser();
    console.log('User logged out');
  } catch (error) {
    console.error('Logout error:', error);
    alert('Failed to log out. Please try again.');
  } finally {
    logoutBtn.disabled = false;
    logoutBtn.textContent = 'Logout';
  }
}

// ============ STORY HANDLERS ============

/**
 * Handle posting a new root story
 */
async function handlePostStory() {
  const text = storyInput.value.trim();
  
  if (!text) {
    alert('Please write a story before posting.');
    return;
  }

  if (!currentUser) {
    alert('You must be logged in to post a story.');
    return;
  }

  try {
    postButton.disabled = true;
    postButton.textContent = 'Posting...';

    const storyId = await createStory(
      text,
      currentUser.displayName || 'Anonymous',
      null // null parentStoryId for root stories
    );

    console.log('Story posted:', storyId);
    storyInput.value = '';
  } catch (error) {
    console.error('Error posting story:', error);
    alert('Failed to post story. Please try again.');
  } finally {
    postButton.disabled = false;
    postButton.textContent = 'Post Universe';
  }
}

/**
 * Handle creating a branch story
 */
function handleBranchStory(parentStoryId) {
  return function(e) {
    e.preventDefault();
    const branchContainer = document.getElementById(`branch-form-${parentStoryId}`);
    
    if (branchContainer.classList.contains('active')) {
      // Close the form
      branchContainer.classList.remove('active');
    } else {
      // Open the form
      branchContainer.classList.add('active');
      const input = branchContainer.querySelector('.branch-input');
      setTimeout(() => input.focus(), 0);
    }
  };
}

/**
 * Handle submitting a branch story
 */
function handleSubmitBranch(parentStoryId) {
  return async function(e) {
    e.preventDefault();
    const branchContainer = document.getElementById(`branch-form-${parentStoryId}`);
    const branchInput = branchContainer.querySelector('.branch-input');
    const text = branchInput.value.trim();

    if (!text) {
      alert('Please write an alternate universe.');
      return;
    }

    if (!currentUser) {
      alert('You must be logged in to create a branch.');
      return;
    }

    try {
      const submitBtn = branchContainer.querySelector('.branch-submit');
      submitBtn.disabled = true;
      submitBtn.textContent = 'Creating...';

      await createStory(
        text,
        currentUser.displayName || 'Anonymous',
        parentStoryId
      );

      console.log('Branch story created');
      branchInput.value = '';
      branchContainer.classList.remove('active');
    } catch (error) {
      console.error('Error creating branch:', error);
      alert('Failed to create branch. Please try again.');
    } finally {
      const submitBtn = branchContainer.querySelector('.branch-submit');
      submitBtn.disabled = false;
      submitBtn.textContent = 'Create Universe';
    }
  };
}

/**
 * Handle entangling a story
 */
function handleEntangle(storyId) {
  return async function(e) {
    e.preventDefault();
    if (!currentUser) {
      alert('You must be logged in to entangle.');
      return;
    }

    try {
      const entangleBtn = document.getElementById(`entangle-btn-${storyId}`);
      entangleBtn.disabled = true;

      await entangleStory(storyId);
      console.log('Story entangled');
      
      // The listener will update the UI automatically
    } catch (error) {
      console.error('Error entangling story:', error);
      alert('Failed to entangle. Please try again.');
      const entangleBtn = document.getElementById(`entangle-btn-${storyId}`);
      entangleBtn.disabled = false;
    }
  };
}

// ============ STORY LOADING & RENDERING ============

/**
 * Load all stories from Firestore
 */
async function loadStories() {
  try {
    const stories = await getAllStories();
    allStories = stories;
    renderStories();
  } catch (error) {
    console.error('Error loading stories:', error);
  }
}

/**
 * Render stories tree structure
 */
function renderStories() {
  storiesContainer.innerHTML = '';

  if (allStories.length === 0) {
    storiesContainer.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-title">No Stories Yet</div>
        <div class="empty-state-text">Be the first to create a universe.</div>
      </div>
    `;
    return;
  }

  // Get root stories (no parent)
  const rootStories = allStories.filter(s => !s.parentStoryId);

  // Render each root story and its branches
  rootStories.forEach(rootStory => {
    renderStoryNode(rootStory, 0);
  });
}

/**
 * Recursively render a story node and its branches
 */
function renderStoryNode(story, branchLevel) {
  // Create story element
  const storyNode = document.createElement('div');
  storyNode.className = `story-node branch-level-${branchLevel}`;

  const storyCard = document.createElement('div');
  storyCard.className = 'story-card';

  // Story text
  const storyText = document.createElement('div');
  storyText.className = 'story-text';
  storyText.textContent = story.text;

  // Story metadata
  const storyMeta = document.createElement('div');
  storyMeta.className = 'story-meta';
  
  const authorSpan = document.createElement('span');
  authorSpan.className = 'story-author';
  authorSpan.textContent = `by ${story.author}`;
  
  const timestampSpan = document.createElement('span');
  timestampSpan.className = 'story-timestamp';
  timestampSpan.textContent = formatTimestamp(story.timestamp);
  
  storyMeta.appendChild(authorSpan);
  storyMeta.appendChild(timestampSpan);

  // Story actions
  const storyActions = document.createElement('div');
  storyActions.className = 'story-actions';

  // Branch button
  const branchBtn = document.createElement('button');
  branchBtn.className = 'branch-button';
  branchBtn.textContent = 'Create Alternate Universe';
  branchBtn.addEventListener('click', handleBranchStory(story.id));

  // Entangle button
  const entangleBtn = document.createElement('button');
  entangleBtn.id = `entangle-btn-${story.id}`;
  entangleBtn.className = 'entangle-button';
  entangleBtn.textContent = 'Entangle';
  
  const entangleCount = document.createElement('span');
  entangleCount.className = 'entangle-count';
  entangleCount.textContent = `(${story.entangleCount || 0})`;
  
  entangleBtn.appendChild(entangleCount);
  entangleBtn.addEventListener('click', handleEntangle(story.id));

  storyActions.appendChild(branchBtn);
  storyActions.appendChild(entangleBtn);

  // Branch input form
  const branchForm = document.createElement('div');
  branchForm.id = `branch-form-${story.id}`;
  branchForm.className = 'branch-input-container';
  
  const branchInput = document.createElement('textarea');
  branchInput.className = 'branch-input';
  branchInput.placeholder = 'Write an alternate version of this moment...';

  const branchActions = document.createElement('div');
  branchActions.className = 'branch-actions';

  const submitBtn = document.createElement('button');
  submitBtn.className = 'branch-submit';
  submitBtn.textContent = 'Create Universe';
  submitBtn.addEventListener('click', handleSubmitBranch(story.id));

  const cancelBtn = document.createElement('button');
  cancelBtn.className = 'branch-cancel';
  cancelBtn.textContent = 'Cancel';
  cancelBtn.addEventListener('click', (e) => {
    e.preventDefault();
    branchForm.classList.remove('active');
  });

  branchActions.appendChild(submitBtn);
  branchActions.appendChild(cancelBtn);

  branchForm.appendChild(branchInput);
  branchForm.appendChild(branchActions);

  // Assemble card
  storyCard.appendChild(storyText);
  storyCard.appendChild(storyMeta);
  storyCard.appendChild(storyActions);
  storyCard.appendChild(branchForm);

  storyNode.appendChild(storyCard);

  // Add to container
  storiesContainer.appendChild(storyNode);

  // Render branches
  const branches = allStories.filter(s => s.parentStoryId === story.id);
  branches.forEach(branch => {
    renderStoryNode(branch, branchLevel + 1);
  });
}

/**
 * Format timestamp for display
 */
function formatTimestamp(timestamp) {
  if (!timestamp) return '';

  // Handle both Firestore Timestamp and Date objects
  const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
  
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
  });
}

// ============ START APP ============
init();
