// Firebase Configuration & Initialization
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
import { getAuth, signInWithPopup, GoogleAuthProvider, signOut, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js';
import { getFirestore, collection, addDoc, query, where, getDocs, updateDoc, doc, orderBy, onSnapshot } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCx5bmSMOX5rzlyvK2l72OdnTO91kxoMOI",
  authDomain: "thi-huy.firebaseapp.com",
  databaseURL: "https://thi-huy-default-rtdb.firebaseio.com",
  projectId: "thi-huy",
  storageBucket: "thi-huy.firebasestorage.app",
  messagingSenderId: "10229453813",
  appId: "1:10229453813:web:24ad3a7a678b20d8b946bc",
  measurementId: "G-50RLFQRN1E"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();

// Set up Google Auth with specific scopes
googleProvider.setCustomParameters({
  prompt: 'select_account'
});

// ============ AUTHENTICATION FUNCTIONS ============

/**
 * Sign in with Google
 */
export function signInWithGoogle() {
  return signInWithPopup(auth, googleProvider);
}

/**
 * Sign out current user
 */
export function logoutUser() {
  return signOut(auth);
}

/**
 * Get current user
 */
export function getCurrentUser() {
  return auth.currentUser;
}

/**
 * Listen for auth state changes
 */
export function onAuthChange(callback) {
  return onAuthStateChanged(auth, callback);
}

// ============ FIRESTORE FUNCTIONS ============

/**
 * Create a new story
 * @param {string} text - Story content
 * @param {string} author - Author name
 * @param {string|null} parentStoryId - Parent story ID for branching
 * @returns {Promise} Promise that resolves with the new story ID
 */
export async function createStory(text, author, parentStoryId = null) {
  try {
    const docRef = await addDoc(collection(db, 'stories'), {
      text: text,
      author: author,
      timestamp: new Date(),
      parentStoryId: parentStoryId,
      entangleCount: 0
    });
    return docRef.id;
  } catch (error) {
    console.error('Error creating story:', error);
    throw error;
  }
}

/**
 * Get all root stories (no parent)
 * @returns {Promise<Array>} Array of root story documents
 */
export async function getRootStories() {
  try {
    const q = query(
      collection(db, 'stories'),
      where('parentStoryId', '==', null),
      orderBy('timestamp', 'desc')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('Error getting root stories:', error);
    throw error;
  }
}

/**
 * Get all stories
 * @returns {Promise<Array>} Array of all story documents
 */
export async function getAllStories() {
  try {
    const q = query(
      collection(db, 'stories'),
      orderBy('timestamp', 'desc')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('Error getting all stories:', error);
    throw error;
  }
}

/**
 * Get branch stories for a parent story
 * @param {string} parentStoryId - Parent story ID
 * @returns {Promise<Array>} Array of branch stories
 */
export async function getBranchStories(parentStoryId) {
  try {
    const q = query(
      collection(db, 'stories'),
      where('parentStoryId', '==', parentStoryId),
      orderBy('timestamp', 'desc')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('Error getting branch stories:', error);
    throw error;
  }
}

/**
 * Increment entangle count for a story
 * @param {string} storyId - Story ID
 */
export async function entangleStory(storyId) {
  try {
    const storyRef = doc(db, 'stories', storyId);
    const story = await getDocs(query(collection(db, 'stories'), where('__name__', '==', storyId)));
    
    // Get current count
    const currentStory = story.docs[0]?.data() || {};
    const currentCount = currentStory.entangleCount || 0;
    
    await updateDoc(storyRef, {
      entangleCount: currentCount + 1
    });
  } catch (error) {
    console.error('Error entangling story:', error);
    throw error;
  }
}

/**
 * Listen to real-time updates of all stories
 */
export function onStoriesUpdate(callback) {
  try {
    const q = query(collection(db, 'stories'), orderBy('timestamp', 'desc'));
    return onSnapshot(q, (snapshot) => {
      const stories = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      callback(stories);
    });
  } catch (error) {
    console.error('Error setting up stories listener:', error);
    throw error;
  }
}

export { auth, db };
