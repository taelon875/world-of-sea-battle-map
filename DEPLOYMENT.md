# Deployment Guide for GitHub Pages

This guide will help you deploy the World of Sea Battle Map to GitHub Pages.

## Prerequisites

- A GitHub account
- Git installed on your computer
- Basic knowledge of Git commands

## Step 1: Create a GitHub Repository

1. Go to [GitHub](https://github.com) and sign in
2. Click the "+" icon in the top right corner
3. Select "New repository"
4. Name your repository (e.g., `world-of-sea-battle-map`)
5. Choose public or private (public is required for free GitHub Pages)
6. **Do NOT** initialize with README, .gitignore, or license (if you already have files)
7. Click "Create repository"

## Step 2: Initialize Git (if not already done)

If you haven't initialized Git in your project folder:

```bash
git init
git add .
git commit -m "Initial commit with map and data management features"
```

## Step 3: Connect to GitHub and Push

```bash
# Add your GitHub repository as remote (replace with your username and repo name)
git remote add origin https://github.com/YOUR_USERNAME/world-of-sea-battle-map.git

# Push your code
git branch -M main
git push -u origin main
```

## Step 4: Enable GitHub Pages

### Option A: Using GitHub Settings (Recommended)

1. Go to your repository on GitHub
2. Click on **Settings** tab
3. Scroll down to **Pages** section (in the left sidebar)
4. Under **Source**, select:
   - Branch: `main` (or `master`)
   - Folder: `/ (root)`
5. Click **Save**
6. Wait a few minutes for GitHub to build your site
7. Your site will be available at: `https://YOUR_USERNAME.github.io/world-of-sea-battle-map/`

### Option B: Using GitHub Actions (Automatic)

The repository includes a GitHub Actions workflow (`.github/workflows/pages.yml`) that automatically deploys when you push to the main branch.

1. Make sure the workflow file exists in `.github/workflows/pages.yml`
2. Push your code to the main branch
3. Go to **Settings** → **Pages** in your repository
4. Under **Source**, select "GitHub Actions"
5. The workflow will automatically deploy your site

## Step 5: Verify Deployment

1. After a few minutes, visit: `https://YOUR_USERNAME.github.io/world-of-sea-battle-map/`
2. The map should load with all features working
3. Test the data management features (Add Data, Export, Import)

## Troubleshooting

### Site not loading

- Check that all files are committed and pushed
- Verify the repository is public (required for free GitHub Pages)
- Wait a few more minutes (deployment can take 1-10 minutes)
- Check the **Actions** tab in your repository for any errors

### Images not showing

- Make sure all image files are in the repository
- Check that image paths in HTML are correct (relative paths work best)
- Clear your browser cache

### JavaScript errors

- Open browser developer console (F12) to check for errors
- Verify all JavaScript files are included in the HTML
- Check that jQuery is loading (either from CDN or local file)

### Data not saving

- Check browser console for localStorage errors
- Verify browser supports localStorage
- Try clearing browser cache and reloading

## Updating Your Site

Whenever you make changes:

```bash
git add .
git commit -m "Description of changes"
git push origin main
```

GitHub Pages will automatically rebuild and deploy your changes (usually within a few minutes).

## Custom Domain (Optional)

If you have a custom domain:

1. Go to **Settings** → **Pages**
2. Enter your custom domain
3. Follow GitHub's instructions to configure DNS

## Need Help?

- Check [GitHub Pages Documentation](https://docs.github.com/en/pages)
- Review your repository's **Actions** tab for deployment logs
- Check browser console for JavaScript errors

