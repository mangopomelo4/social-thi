# Superposition Stories

A minimalist multi-user web application where every story is a universe, and users can fork and create alternate versions (branches) of stories like parallel realities.

## Features

✨ **Multi-User Storytelling**
- Google Authentication
- Real-time story creation and updates
- User profiles and display

🌳 **Story Branching System**
- Write root stories
- Create alternate universe branches of existing stories
- Tree-like visualization showing story relationships
- Unlimited nesting depth

⚛️ **Superposition Concept**
- "Entangle" button to vote/react to stories
- Track engagement with entangle counts
- Visual node-based story structure

## Tech Stack

- **Frontend**: HTML, CSS, JavaScript (ES6 modules)
- **Backend**: Firebase
  - Authentication (Google Sign-in)
  - Firestore Database
- **Design**: Minimalist aesthetic with Helvetica typography

## Project Structure

```
/
├── index.html      # Main HTML structure
├── style.css       # Minimalist design and layout
├── app.js          # Main application logic
├── firebase.js     # Firebase configuration and functions
└── README.md       # This file
```

## Setup Instructions

### 1. Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project" and name it "superposition-stories"
3. Enable Google Analytics (optional)
4. Create the project

### 2. Enable Google Authentication

1. In Firebase Console, go to **Authentication**
2. Click "Get started"
3. Click on "Google" provider
4. Enable it and set your support email
5. Save

### 3. Create Firestore Database

1. In Firebase Console, go to **Firestore Database**
2. Click "Create database"
3. Choose location (default is fine)
4. Select "Start in test mode" (for development; use production rules later)
5. Create database

### 4. Set Firestore Security Rules

In Firestore, go to **Rules** tab and replace with:

```firestore
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /stories/{document=**} {
      allow read: if true;
      allow create: if request.auth.uid != null;
      allow update: if request.auth.uid != null;
      allow delete: if request.auth.uid != null;
    }
  }
}
```

### 5. Get Firebase Config

1. In Firebase Console, go to **Project Settings** (⚙️ icon)
2. Scroll to "Your apps" section
3. Click the web icon (</> ) to create a web app if not exists
4. Copy the Firebase config object
5. Update the `firebaseConfig` in `firebase.js` with your credentials

Example config location in firebase.js (lines 8-14):

```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef123456"
};
```

### 6. Set Up Google OAuth Consent Screen

1. In Firebase Console, go to **Authentication** → **Settings**
2. Click "OAuth consent screen"
3. Choose "External" for user type
4. Fill in app name: "Superposition Stories"
5. Add your email for support
6. Save and continue
7. Add scopes: `openid`, `email`, `profile`
8. Add test users if in development

### 7. Run the Application

Since the app uses ES6 modules, it needs to run on a server:

**Option A: Using Python (simpler)**
```bash
cd /Users/thihuy/social\ thi
python3 -m http.server 8000
```
Then open: `http://localhost:8000`

**Option B: Using Node.js**
```bash
npm install -g http-server
cd /Users/thihuy/social\ thi
http-server -p 8000
```
Then open: `http://localhost:8000`

**Option C: Using VS Code Live Server**
1. Install "Live Server" extension in VS Code
2. Right-click `index.html` → "Open with Live Server"

## Usage

### Creating a Story
1. Sign in with Google
2. Write a moment in the textarea
3. Click "Post Universe"
4. Your story appears in the feed

### Branching a Story
1. Click "Create Alternate Universe" on any story
2. Write an alternate version
3. Click "Create Universe"
4. The branch appears indented under the parent story

### Entangling Stories
1. Click "Entangle" on any story
2. The entangle count increases
3. Shows community engagement with the story

## Design Philosophy

The app follows a **minimalist design aesthetic**:

- **Typography**: Thin Helvetica Neue for all text
- **Colors**: Black text on white background only
- **Layout**: Lots of whitespace, clean grid alignment
- **Buttons**: Simple text buttons with subtle borders
- **No**: Heavy colors, gradients, shadows, or unnecessary decoration

## Story Structure (Firestore)

Each story document contains:

```javascript
{
  id: string,              // Document ID
  text: string,            // Story content
  author: string,          // Author's display name
  timestamp: timestamp,    // Creation time
  parentStoryId: string|null,  // Parent story ID (null for root)
  entangleCount: number    // Engagement count (0 initially)
}
```

## API Reference

### Authentication (`firebase.js`)

- `signInWithGoogle()` - Sign in with Google
- `logoutUser()` - Sign out
- `getCurrentUser()` - Get current auth user
- `onAuthChange(callback)` - Listen for auth changes

### Stories (`firebase.js`)

- `createStory(text, author, parentStoryId)` - Create a new story
- `getAllStories()` - Get all stories
- `getRootStories()` - Get root stories only
- `getBranchStories(parentStoryId)` - Get branches of a story
- `entangleStory(storyId)` - Increment entangle count
- `onStoriesUpdate(callback)` - Real-time story updates

## Customization

### Change Colors
Edit `style.css` - main colors are in the `body` and component rules.

### Change Typography
Edit font-family in `style.css` line 6, or change font sizes throughout.

### Adjust Tree Indentation
Edit `.story-node.branch-level-*` margin-left values in `style.css`.

### Change Button Text
Edit button text in `app.js` in the render functions.

## Troubleshooting

### "Firebase is not defined"
- Make sure `firebase.js` is being imported in `app.js`
- Check that the import statement uses the correct path

### Stories not saving
- Check Firebase Firestore Rules are correctly set
- Verify `firebaseConfig` has the correct credentials
- Check browser console for error messages

### Module errors
- Make sure the app runs on a local server (not file://)
- Check all imports use correct relative paths
- Verify firebase.js exports all functions

### Google Sign-in not working
- Verify Google OAuth provider is enabled in Firebase
- Check that your domain is authorized in OAuth settings
- If testing locally, add `localhost:8000` to authorized domains

## Performance Notes

- Real-time listener updates automatically when any user makes changes
- Stories are ordered by timestamp (newest first)
- Consider pagination for large datasets
- Tree rendering is recursive; very deep nesting might impact performance

## Future Enhancements

- User profiles and follow system
- Story search and filtering
- Comments and discussions on stories
- Story editing and deletion
- Like/reaction system beyond entangling
- Story categorization and tags
- Advanced permissions system
- Story recommendations

## License

Open source - feel free to use and modify for your projects.

---

Built with ✨ minimalism and ⚛️ quantum storytelling
