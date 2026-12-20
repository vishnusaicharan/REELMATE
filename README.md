# Reelmate - iPhone Reel Creator Booking Platform

[![Node.js CI](https://github.com/actions/workflows/build.yml/badge.svg)](https://github.com/actions)
![Framework](https://img.shields.io/badge/Framework-React%2019-blue.svg)
![Build Tool](https://img.shields.io/badge/Build%20Tool-Vite-646CFF.svg)
![Language](https://img.shields.io/badge/Language-TypeScript-3178C6.svg)
![Styling](https://img.shields.io/badge/Styling-Tailwind%20CSS-38B2AC.svg)

Reelmate is a production-grade web application for booking elite iPhone videographers and reel creators for wedding celebrations, luxury car & bike deliveries, and milestone events — with custom deliverables, date/time scheduling, direct UPI QR code payments, creator recruitment with phone fleet verification, and an authenticated administrative portal with live cover page customization.

---

## ⚠️ Important Note: Project Type

> **This is a Web Application (React + Vite + TypeScript), NOT an Android Studio / Gradle App.**

### Why does GitHub show "Open with Android Studio" or "Build with Android Studio"?
1. **Local App Association:** If you have **Android Studio** installed on your computer, Android Studio registers a protocol handler (`x-github-client://`) in your web browser. GitHub's website detects this and automatically adds an *"Open with Android Studio"* button under the green **"<> Code"** dropdown.
2. **Do NOT open this project in Android Studio:** Android Studio will look for `build.gradle` or Android SDK files which do not exist for web apps.
3. **What to use instead:** Open this folder in **[Visual Studio Code](https://code.visualstudio.com/)**, **Cursor**, **WebStorm**, or terminal.

---

## 🚀 Quick Start (Local Setup)

### Prerequisites
- **Node.js**: v18.0.0 or higher (v20+ recommended)
- **npm** or **bun** or **yarn**

### Installation

1. **Clone the repository:**
   ```bash
   git clone <your-github-repo-url>
   cd <repo-folder>
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the local development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your web browser.

4. **Build for production:**
   ```bash
   npm run build
   ```
   The optimized production bundle will be generated in the `dist/` directory.

---

## 🛠️ Tech Stack

- **Frontend:** React 19, TypeScript
- **Bundler:** Vite 8
- **Styling:** Tailwind CSS 4
- **Icons:** Lucide React
- **QR & Payments:** QRCode.js, Canvas Confetti

---

## 🌐 Deploying to the Web

You can deploy Reelmate to any static web hosting platform in 60 seconds:

- **Vercel:** Import your GitHub repository, choose **Vite** preset, and click Deploy.
- **Netlify:** Connect your repository, set build command to `npm run build` and publish directory to `dist`.
- **GitHub Pages:** Deploy the `dist` folder using GitHub Actions or `gh-pages`.
- **Cloudflare Pages:** Framework preset: `Vite`, Build output directory: `dist`.

---

## 📄 License
MIT
