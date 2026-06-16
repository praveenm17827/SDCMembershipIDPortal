# How to Manage Environment Variables on GitHub

Since you are hosting this project on GitHub and deploying it to GitHub Pages, here is how environment variables are handled under different deployment setups.

---

## Method A: Local Builds (What you are doing now)

If you compile the production bundle locally on your computer (by running `npm run build` followed by `npm run deploy`):
1. Vite reads the `.env` file from the root of your local directory.
2. During `npm run build`, Vite bakes these environment variables **directly into the compiled JavaScript files** inside the `dist` directory.
3. When you run `npm run deploy`, the `gh-pages` tool uploads these pre-compiled files directly to your GitHub repository's `gh-pages` branch.
4. **Conclusion**: You do not need to configure anything on GitHub! As long as you have the `.env` file locally when you build, the deployed site will have the configurations embedded.

---

## Method B: Automated Builds via GitHub Actions

If you want GitHub to automatically build and deploy your project whenever you push changes, you can use **GitHub Secrets and Variables**:

### Step 1: Add Secrets to Your GitHub Repository
1. Navigate to your repository on GitHub.
2. Go to **Settings** (tab at the top) -> **Secrets and variables** (left sidebar) -> **Actions**.
3. Click **New repository secret**.
4. Create the following secret key-value pairs:
   * **Name**: `VITE_GOOGLE_SCRIPT_URL`
   * **Value**: `https://script.google.com/macros/s/AKfycbyNx-1YkBozveUTXisJ7tOZC9tpvNMBgA0AxyXqg9i50969-b5gO6oLbSZEQqxIB7_A/exec`
5. Click **Add secret**.
6. Create another secret for the Sheet ID if needed (e.g., `VITE_GOOGLE_SHEET_ID`).

### Step 2: Create a GitHub Actions Workflow File
Create a new file in your workspace at `.github/workflows/deploy.yml` with the following content:

```yaml
name: Build and Deploy SDC Portal

on:
  push:
    branches:
      - Main

permissions:
  contents: write

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout Code
        uses: actions/checkout@v4

      - name: Install Node.js
        uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: 'npm'

      - name: Install Dependencies
        run: npm ci

      - name: Build Project
        env:
          VITE_GOOGLE_SCRIPT_URL: ${{ secrets.VITE_GOOGLE_SCRIPT_URL }}
          VITE_GOOGLE_SHEET_ID: ${{ secrets.VITE_GOOGLE_SHEET_ID }}
        run: npm run build

      - name: Deploy to GitHub Pages
        uses: JamesIves/github-pages-deploy-action@v4
        with:
          folder: dist
          branch: gh-pages
```

This workflow automatically reads your GitHub repository secrets and passes them to Vite at build time on GitHub's servers, deploying the compiled application.
