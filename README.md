# World of Sea Battle Map

An interactive map for World of Sea Battle game with data management capabilities.

## Features

- **Interactive Map**: View ports, lighthouses, islands, production sites, altars, forts, and more
- **Fort Attack Tracking**: Click any fort to record attack start/finish times, loot, and username
- **Database Storage**: Fort attack data stored in Firebase Firestore (with localStorage fallback)
- **Username Tracking**: Record attacks with username to track who completed each fort attack
- **Export Attacks**: Export attack data as CSV
- **Attack History**: View all attacks or filter by specific fort

## Quick Start

### Windows
- Double-click `start.bat` to open the map in your browser
- Or use `start-server.bat` to run a local web server (requires Python)

### Other Platforms
- Open `index.html` directly in your web browser
- Or use a local web server: `python -m http.server 8000` then visit `http://localhost:8000`

## How to Use

### Recording Fort Attacks

1. Click on any **fort** icon on the map
2. Fill in the attack form:
   - **Username**: Enter your username (required)
   - **Start Time**: When you started the attack (defaults to current time)
   - **Finish Time**: When you finished the attack
   - **Loot/Notes**: What you got from the attack (optional)
3. Click **"Record Attack"** to save
4. View attack history for that specific fort in the same panel

### Managing Attacks

- **View All Attacks**: Click "View All Attacks" in the toolbar to see all recorded attacks
- **Export CSV**: Export all attack data as a CSV file
- **Delete Attacks**: Click the delete button on any attack record to remove it

### Map Controls

- Toggle visibility of different map elements using the checkboxes
- Show/hide coordinates for helpers
- All custom data persists in your browser's local storage

## GitHub Pages Deployment

This project is configured for automatic deployment to GitHub Pages.

### Manual Setup

1. Push your code to a GitHub repository
2. Go to **Settings** → **Pages** in your repository
3. Select the source branch (usually `main` or `master`)
4. The site will be available at `https://[username].github.io/[repository-name]/`

### Automatic Deployment

The project includes a GitHub Actions workflow (`.github/workflows/pages.yml`) that automatically deploys to GitHub Pages when you push to the main branch.

## File Structure

- `index.html` - Main HTML file with map and forms
- `data-manager.js` - Handles data storage and management
- `map-renderer.js` - Renders map elements dynamically
- `forms.js` - Handles form interactions and data entry
- `poi.csv` - Points of interest data
- `ports.csv` - Ports data
- Image files - Map assets and icons

## Firebase Setup (Optional but Recommended)

For database storage of fort attacks, you need to set up Firebase Firestore:

1. See `FIREBASE_SETUP.md` for detailed instructions
2. Create a Firebase project at [Firebase Console](https://console.firebase.google.com/)
3. Enable Firestore Database
4. Copy your Firebase config to `firebase-config.js`
5. The app will automatically use Firestore when configured, or fall back to localStorage

**Note**: Without Firebase configuration, the app will use localStorage for all data storage.

## Browser Support

Works in all modern browsers that support:
- LocalStorage API
- ES6 JavaScript features
- File API (for import/export)
- Firebase SDK (if using database storage)

## Contributing

Feel free to submit issues, fork the repository, and create pull requests for any improvements.

## License

This project is open source and available for use and modification.

---

Browser version: https://kptjahir.github.io/world-of-sea-battle-map/

![Map preview](map-preview.png)
