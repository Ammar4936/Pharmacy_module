# DawaConnect – Pharmacy Module (FYP)

## Desktop App (Electron + Vite)

This project has been converted from a browser CRA app to an Electron desktop app using `electron-vite`.

## 🚀 How to Run

### Prerequisites
Make sure you have these installed on your computer:
- **Node.js** (v16 or above) → Download from https://nodejs.org
- **npm** (comes with Node.js)

### Steps to Run

1. **Extract the ZIP** to any folder on your computer

2. **Open VS Code** → File → Open Folder → select the `dawaconnect` folder

3. **Open Terminal** in VS Code → Terminal → New Terminal

4. **Install dependencies** (run this once):
   ```
   npm install
   ```
   Wait for it to finish (1-2 minutes).

5. **Configure MongoDB Atlas connection** in `.env`:
   ```
   MONGODB_URI=your-connection-string
   ```

   Configure SMTP for OTP email delivery:
   ```
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_SECURE=false
   SMTP_USER=your-email@gmail.com
   SMTP_PASS=your-app-password
   SMTP_FROM=your-email@gmail.com
   ```

6. **Start in desktop dev mode:**
   ```
   npm run dev
   ```

The Electron desktop window will open automatically.

## 📦 Build Desktop App

Create production bundles:

```bash
npm run build
```

Build a Windows installer (`.exe`/NSIS):

```bash
npm run build:win
```

---

## 🔑 Login
- Enter **any email** and **any password** → it will log you in (demo mode)
- Or click **"Register here"** to go through the full pharmacy registration flow

---

## 📦 Features Included

| Module | Features |
|--------|---------|
| 🔐 Auth | Login, Register (3-step), Forgot Password with OTP |
| 📊 Dashboard | Live stats, charts, alerts, recent orders |
| 💊 Inventory | Add/Edit/Delete medicines, bulk upload, expiry alerts, low stock |
| 🛒 Orders | View/manage orders, status updates, auto-invoice |
| 📈 Analytics | Revenue charts, forecasting (AI), top sellers, PDF/Excel reports |
| 🏪 Marketplace | Browse & list medicines across pharmacies |
| ↩️ Returns | Return requests, approve/reject refunds |
| 🚨 Recalls | Issue medicine recalls, batch management |
| 💳 Payments | Payment reconciliation tracking |
| 💬 Chat | Live customer support chat |
| 👥 Staff | Add/manage pharmacy staff |
| ⭐ Reviews | Customer ratings & review monitoring |
| 🔔 Notifications | Real-time alerts for orders, stock, expiry |
| 🏥 Profile | Pharmacy settings, delivery config, tax setup |

---

## 🛠 Troubleshooting

**If `npm install` fails:**
```
npm install --legacy-peer-deps
```

**If the desktop window does not open in dev mode:** stop the command and run `npm run dev` again.

**If you see any errors:** Delete the `node_modules` folder and run `npm install` again.
