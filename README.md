# 🗺️ Itinerary Planner

A modern, responsive web application for planning travel itineraries with an intuitive card-based interface and TODO management functionality.

## ✨ Features

### 🎴 **Reusable Itinerary Cards**
- **Day Management**: Each card represents a day with customizable day numbers (Day 1, Day 2, etc.)
- **City Headers**: Prominent city name display for easy identification
- **Complete Itinerary**: Add detailed itinerary items with optional time scheduling
- **Restaurant Section**: Dedicated area for restaurant recommendations
- **Things to Ensure**: Special section for important reminders and preparations

### 🧭 **Intuitive Navigation**
- **Card Linking**: Seamless navigation between days with Previous/Next buttons
- **Visual Navigation**: Clear indication of current day position (e.g., "Day 2 of 5")
- **Keyboard Shortcuts**: Quick navigation with Ctrl+Arrow keys

### 📱 **Responsive Design**
- **Mobile Optimized**: Fully responsive layout that works perfectly on phones
- **Laptop Friendly**: Optimized for larger screens with efficient use of space
- **Touch Friendly**: Large buttons and intuitive touch interactions

### ✅ **TODO Management**
- **Task Tracking**: Add, edit, and complete TODO items
- **Visual Status**: Clear visual indication of completed vs pending tasks
- **Easy Management**: Quick add/delete functionality for tasks

### ☁️ **Google Drive Integration**
- **Automatic Backup**: Auto-save your itineraries to Google Drive every 30 seconds
- **Manual Export**: Export directly to Google Drive with one click
- **Secure Access**: OAuth 2.0 authentication with file-specific permissions
- **Organized Storage**: Creates dedicated "Itinerary Planner" folder
- **Cross-Device Sync**: Access your itineraries from any device

### 🚀 **Performance & UX**
- **Lightweight**: Minimal dependencies for fast loading
- **Local Storage**: Automatic saving of all data in browser
- **Smooth Animations**: Polished UI with smooth transitions
- **Modern Design**: Clean, professional interface with beautiful gradients

## 🛠️ Technical Implementation

### **Technologies Used**
- **HTML5**: Semantic markup with accessibility features
- **CSS3**: Modern styling with Flexbox/Grid, animations, and responsive design
- **Vanilla JavaScript**: Clean, efficient code with ES6+ features
- **Font Awesome**: Beautiful icons for enhanced UX
- **Local Storage API**: Client-side data persistence

### **Architecture**
- **Component-Based**: Modular JavaScript class structure
- **Event-Driven**: Efficient event handling and DOM manipulation
- **Data Management**: Structured data model with automatic persistence
- **Responsive Layout**: Mobile-first CSS design approach

## 🎮 How to Use

### **Getting Started**
1. Open `index.html` in any modern web browser
2. The app starts with one default card ready for editing
3. Click "Add Day" to create additional itinerary cards

### **Managing Cards**
- **Edit**: Click the edit icon (✏️) to modify card details
- **Duplicate**: Click the copy icon (📋) to duplicate a card
- **Delete**: Use the delete button in the edit modal
- **Google Drive**: Connect to automatically save all changes

### **Google Drive Setup**
1. **Connect**: Click "Connect Drive" button in the header
2. **Authenticate**: Sign in with your Google account
3. **Auto-save**: Your data is automatically saved every 30 seconds
4. **Manual Save**: Export also saves to Google Drive
5. **Setup Guide**: See `GOOGLE_DRIVE_SETUP.md` for detailed configuration

### **Adding Content**
- **Time-based Items**: Format as "09:00 - Visit Museum" for scheduled activities
- **Restaurants**: Add one restaurant per line
- **Things to Ensure**: Add important reminders and preparations

### **TODO Management**
- Click "TODOs" to toggle the TODO panel
- Add new tasks with the "Add TODO" button
- Check off completed items
- Delete tasks with the trash icon

### **Keyboard Shortcuts**
- `Ctrl/Cmd + +` : Add new card
- `Ctrl/Cmd + S` : Export data (also saves to Drive if connected)
- `Escape` : Close modals

## 📄 File Structure

```
├── index.html                  # Main HTML structure
├── styles.css                  # Responsive CSS styling
├── script.js                   # Application logic
├── google-drive-config.js      # Google Drive API configuration
├── google-drive-handler.js     # Google Drive integration
├── GOOGLE_DRIVE_SETUP.md      # Setup guide for Google Drive
└── README.md                   # Documentation
```

## 🔧 Customization

The application is designed to be easily customizable:

- **Colors**: Modify CSS variables for theming
- **Layout**: Adjust grid and flexbox properties
- **Features**: Extend the JavaScript class with new methods
- **Icons**: Replace Font Awesome icons as needed

## 🌟 Browser Compatibility

- **Chrome**: 60+
- **Firefox**: 55+
- **Safari**: 12+
- **Edge**: 79+

## 📱 Mobile Features

- Touch-optimized interface
- Responsive card layout
- Collapsible sections for small screens
- Optimized form inputs for mobile keyboards

## 💾 Data Persistence

### **Local Storage**
All data is automatically saved to your browser's local storage:
- Itinerary cards and content
- TODO items and completion status
- No server required - works completely offline

### **Google Drive Backup**
When connected to Google Drive:
- **Auto-save**: Every 30 seconds automatically
- **Instant Sync**: On every data change
- **Organized Files**: Stored in dedicated "Itinerary Planner" folder
- **Smart Naming**: Files named by cities and dates
- **Cross-Device Access**: Access from any device with your Google account

### **Manual Export/Import**
- Export as JSON files to your local machine
- Import from previously exported files
- Share itineraries with others
- Create backups and templates

## ☁️ Google Drive Setup

To enable automatic cloud saving:

1. **Get API Credentials**: Follow the setup guide in `GOOGLE_DRIVE_SETUP.md`
2. **Configure**: Update `google-drive-config.js` with your credentials
3. **Connect**: Click "Connect Drive" in the app
4. **Enjoy**: Automatic backup every 30 seconds!

**Note**: Google Drive integration requires API setup but provides seamless cross-device synchronization.

## 🚀 Launch Instructions

1. **Download/Clone** the project files
2. **Open** `index.html` in your web browser
3. **Start Planning** your itinerary immediately!

No installation, build process, or server setup required. The application runs entirely in your browser.

---

**Built with ❤️ for travelers who love organized planning**
