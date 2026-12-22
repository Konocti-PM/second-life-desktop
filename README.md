# Second Life: Desktop Wrapper & Auto-Updater

## Quick Setup (Windows)
1. Install **Node.js** (LTS) if not already installed.
2. Put your latest patched game HTML (v5.4.2+) in this folder and rename it to `index.html`.
3. (Optional) Add a 256x256 `icon.ico` and add `"icon": "icon.ico"` under `"win"` in `package.json`.
4. Open Command Prompt or PowerShell in this folder and run:
   ```bash
   npm install
   npm start
   ```

## Build Standalone Windows Installer (.exe)
```bash
npm run build
```
Outputs:
- `dist/Second Life Simulator Setup 5.4.2.exe` (NSIS installer with Desktop & Start Menu shortcuts)
- `dist/win-unpacked/Second Life Simulator.exe` (portable executable)

## How Live Updates & Saves Work
- **Saves:** Stored as unlimited `.json` files in `Documents/SecondLife/saves/` (bypasses the 5MB browser `localStorage` limit).
- **Live Updates (Zero .exe Rebuilds):**
  - The app boots into `launcher.html` (your updated Patcher & Launcher).
  - You can either **Check Remote Updates** via a hosted `version.json` (`{ "version": "5.5.0", "htmlUrl": "https://.../index.html" }`) or apply `.json` patches manually and click **Install to Desktop & Launch**.
  - Updated builds are written to `%APPDATA%/SecondLifeSimulator/game/index.html` alongside `installed.json`, so no Windows UAC prompts or `.exe` rebuilds are needed.
