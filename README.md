# Karpagam College of Engineering - Software Development Club Management Portal

A modern, secure, and professional web-based member verification and management system for Karpagam College of Engineering.

## Live Database Configuration & Integration

To link the React Vite frontend portal with your live Google Sheets database, use the credentials provided below.

### Integration Credentials
* **Google Sheets ID**: `14cD8LjFACkvvPhqufcJSGK0OhEOuSdCQrJeWX-hwMUg`
* **Google Apps Script Web App URL**:
  `https://script.google.com/macros/s/AKfycbyNx-1YkBozveUTXisJ7tOZC9tpvNMBgA0AxyXqg9i50969-b5gO6oLbSZEQqxIB7_A/exec`

---

## How to Switch Between Sandbox and Live Google Sheet

The application supports both a fully mock local environment (Sandbox Mode) and a live spreadsheet-connected backend. By default, the application runs in local **Sandbox Mode** to permit instant review of administrative privileges and OCR simulation.

To connect the frontend to the live Google Sheets registry:
1. Open the application in your browser.
2. Click the **Database Configuration** settings gear/pill at the top-right of the homepage header.
3. Paste the **Google Apps Script Web App URL** into the API URL input field.
4. Click **Apply URL & Sync**. The interface will instantly shift status to **Cloud Enabled** and run CRUD actions against your live spreadsheet database.
5. To revert to the sandbox environment, open the configuration drawer again and click **Revert to Sandbox Mode**.
