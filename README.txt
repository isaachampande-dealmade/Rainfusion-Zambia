RainFusion Zambia — repair files

This ZIP contains two replacement files, not the complete website:
- style.css: removes broad global styles that can override the dashboard.
- sw.js: updates the service worker so it prefers fresh network files and uses cache only when offline.

How to apply:
1. Open the Rainfusion-Zambia repository on GitHub.
2. Replace the existing style.css with the style.css from this ZIP.
3. Replace the existing sw.js with the sw.js from this ZIP.
4. Commit each change to the main branch.
5. Open the website and refresh it.

Keep the other project files (index.html, app.js, v4-radar.js, analytics files, manifest and icons) unchanged.

Important: this is a repair patch ZIP, not a full project backup.
