# Twist by Mudasir — Simple Non-Coder Guide

## 1. How to Run This Website in VS Code
1. Unzip the downloaded project folder and open the **main folder** in VS Code (**File -> Open Folder...**).
2. Open the VS Code terminal (**Terminal -> New Terminal**).
3. First time only, run:
   ```bash
   npm install
   ```
4. Start the website:
   ```bash
   npm run dev
   ```
5. Open your browser to `http://localhost:3000`.

> **Tip:** Always open the site through `http://localhost:3000` (not by double-clicking `.html` files directly), so the CSS styles, JavaScript, 3D Zoom & AI Model gallery, Smart Size Recommender, and Owner Desk all work together properly.

---

## 2. Easiest Way to Edit Text, Pictures & Prices (Zero Coding)
1. Go to **`http://localhost:3000/owner.html`** (or click **Owner Login** on the website).
2. Sign in with default WhatsApp **`919820114455`** and PIN **`2026`**.
3. Open **Catalog & Stock** to:
   - Search any paragraph, price, or outfit name
   - Upload photos or let **Auto-Match Studio Photo** pick the matching garment & AI model image by Gender, Age Group, and Category
   - Set item availability (**Available / Limited Stock / Not Available**) and customer order limits

---

## 3. File & Path Map (If Editing Directly in VS Code)

| What you want to change | Exact file path | How it connects |
| :--- | :--- | :--- |
| **Customer Storefront Page** | `index.html` | Loads `/src/index.css`, `/js/common.js`, `/js/shop.js` |
| **Cancellation Policy Page** | `policy.html` | Loads `/src/index.css`, `/js/common.js`, `/js/policy.js` |
| **Owner Login & Desk Page** | `owner.html` | Loads `/src/index.css`, `/js/common.js`, `/js/owner.js` |
| **Website Colors, 3D & Zoom Styles** | `src/index.css` | Linked in `<head>` of all 3 HTML files as `/src/index.css` |
| **Shop Browser Scripts** | `public/js/common.js`, `shop.js`, `policy.js`, `owner.js` | Linked at bottom of HTML files as `/js/...` (`common.js` always first) |
| **Default Paragraphs, Photos & Prices** | `SHOP_SETTINGS.ts` | Press `Ctrl+F` (`Cmd+F` on Mac) for `PARAGRAPH`, `PICTURE`, or `PRICE RATE` |
| **Uploaded Brand Logo & Garment Photos** | `public/assets/aistudio/` | Referenced as `/assets/aistudio/file_name.jpeg` |
| **AI Model & Studio Lookbook Photos** | `src/assets/images/` | Referenced as `/src/assets/images/file_name.jpg` |
| **Website Server & Database** | `server.ts` & `server/db.ts` | Serves `/`, `/owner`, `/policy`, and saves changes to `data/boutique-db.json` |

---

## 4. Helpful VS Code Shortcuts
- **Jump to any file:** Press `Ctrl + P` (Mac: `Cmd + P`) and type a file name like `index.html` or `SHOP_SETTINGS.ts`.
- **Search across all files:** Press `Ctrl + Shift + F` (Mac: `Cmd + Shift + F`) and search any word, price, or image name.
