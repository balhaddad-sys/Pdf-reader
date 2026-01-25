# Deployment Guide

## GitHub Pages Deployment

This application is configured for automatic deployment to GitHub Pages.

---

## 🚀 Automatic Deployment

### Prerequisites
1. GitHub repository with this code
2. GitHub Pages enabled in repository settings

### Setup Steps

1. **Enable GitHub Pages**
   - Go to your repository on GitHub
   - Navigate to **Settings** → **Pages**
   - Under "Source", select **GitHub Actions**

2. **Push to Branch**
   ```bash
   git checkout claude/pdf-reader-annotations-1rUCT
   git push origin claude/pdf-reader-annotations-1rUCT
   ```

3. **Automatic Deployment**
   - GitHub Actions will automatically build and deploy
   - Wait 1-2 minutes for deployment to complete
   - Check the **Actions** tab to monitor progress

4. **Access Your App**
   - Your app will be live at:
   ```
   https://balhaddad-sys.github.io/Pdf-reader/
   ```

---

## 📋 Workflow Details

The deployment workflow (`.github/workflows/deploy.yml`) does the following:

1. **Triggers on:**
   - Push to `claude/pdf-reader-annotations-1rUCT` branch
   - Push to `main` branch
   - Manual trigger (workflow_dispatch)

2. **Deployment Process:**
   - Checks out the code
   - Copies vanilla JS files (index.html, css/, js/, assets/) to _deploy directory
   - Deploys to GitHub Pages

3. **No Build Step Required:**
   - This is a vanilla JavaScript application
   - All dependencies loaded via CDN
   - Direct deployment of source files

---

## 🔧 Manual Deployment

If you prefer manual deployment, the vanilla JS application files are in the root directory:
- `index.html`
- `css/styles.css`
- `js/app.js`
- `assets/`
- `.nojekyll`

Upload these files to any static hosting service:
- Netlify
- Vercel
- AWS S3
- Azure Static Web Apps
- Any web server

---

## 🌐 Custom Domain (Optional)

To use a custom domain with GitHub Pages:

1. Add a `CNAME` file to the root directory:
   ```bash
   echo "your-domain.com" > CNAME
   ```

2. Configure DNS:
   - Add a CNAME record pointing to `[username].github.io`
   - Or add A records for GitHub Pages IPs

3. Update repository settings:
   - Go to Settings → Pages
   - Enter your custom domain
   - Enable "Enforce HTTPS"

---

## 🔍 Troubleshooting

### Deployment Fails
- Check the **Actions** tab for error logs
- Ensure GitHub Pages is enabled
- Verify the workflow file syntax

### 404 Error After Deployment
- Wait 1-2 minutes for DNS propagation
- Check if the workflow completed successfully
- Verify the correct branch is selected

### Assets Not Loading
- All dependencies use CDN links
- No additional configuration needed
- Check browser console for errors

---

## 📦 What Gets Deployed

The root directory containing:
```
├── index.html          # Main application
├── css/
│   └── styles.css     # All styles including mobile responsive design
├── js/
│   └── app.js         # Application logic with mobile touch support
├── assets/            # (Optional) Additional assets
└── .nojekyll          # Prevents Jekyll processing
```

**External Dependencies (CDN):**
- PDF.js v3.11.174
- Fabric.js v5.3.1
- jsPDF v2.5.1
- Google Fonts (Cormorant Garamond, Source Sans 3)

---

## ✅ Deployment Checklist

- [ ] GitHub Pages enabled in repository settings
- [ ] Source set to "GitHub Actions"
- [ ] Code pushed to `claude/pdf-reader-annotations-1rUCT` or `main`
- [ ] Workflow completed successfully (check Actions tab)
- [ ] Application accessible at GitHub Pages URL
- [ ] Test PDF upload and annotation features
- [ ] Test on mobile devices
- [ ] Verify touch gestures work

---

## 🔗 Useful Links

- **GitHub Pages Docs**: https://docs.github.com/pages
- **GitHub Actions**: https://docs.github.com/actions
- **Repository Settings**: `https://github.com/[username]/Pdf-reader/settings/pages`
- **Actions Tab**: `https://github.com/[username]/Pdf-reader/actions`

---

## 📝 Notes

- First deployment may take 2-3 minutes
- Subsequent deployments are faster (~1 minute)
- Changes pushed to watched branches auto-deploy
- Manual trigger available via Actions tab
- No build step = faster deployments
- All dependencies via CDN = no bundling needed

---

**Your PDF reader will be live at:**
```
https://balhaddad-sys.github.io/Pdf-reader/
```

Enjoy your deployed application! 🎉
