Rise: My Heroine Journey — Simple Setup Guide
=============================================

1. Extract the ZIP file to a folder on your laptop or phone.
2. Double-click index.html to open it in Chrome (no internet, server, npm, or login required).
3. All your tracker data is saved automatically in your browser's localStorage.
4. Every Sunday, export a JSON backup from Settings -> Export backup.

Daily News Setup (Google Apps Script, Free)
-----------------------------------------
1. Go to https://script.google.com and click "New project".
2. Paste Code.gs into the editor and save.
3. Open Project Settings (gear icon) -> Script Properties.
   - Add GEMINI_API_KEY = your free Google AI Studio key.
   - Add GEMINI_MODEL = gemini-2.5-flash
4. Select runDailyNewsJob in the toolbar and click Run (approve permissions once).
5. Open Triggers (clock icon) -> Add Trigger -> runDailyNewsJob -> Time-driven -> Day timer -> morning window.
6. Click Deploy -> New deployment -> Web app -> Execute as: Me -> Who has access: Anyone -> Deploy.
7. Copy the Web App URL, open index.html -> Settings, paste it, and click Sync News on the Daily News tab.
