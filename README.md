# RainFusion Zambia 3.0

Mobile-first weather and agricultural advisory dashboard for Zambia.

## Included
- Separate ECMWF IFS and NOAA GFS forecast retrieval using Open-Meteo.
- Seven-day rainfall outlook and 24-hour blended rainfall summary.
- Expanded town/location selector across Zambia.
- Crop-specific starter guidance for major field crops and vegetables.
- Advisory rainfall threshold alerts, browser notifications (permission required), and in-app alert panel.
- SMS share handoff using the phone's messaging app (user reviews and sends; no automatic SMS gateway).
- Starter local-language interface labels for Bemba, Nyanja, Tonga, Lozi, Kaonde, Lunda and Luvale. These labels need fluent-speaker validation; the detailed advisory content remains in English.
- PWA manifest and service worker cache versioned for v3.

## Deploy to GitHub Pages
Upload the contents of this folder to the repository root (or the configured Pages publishing folder). Ensure `index.html`, `app.js`, `v3.js`, `sw.js`, `manifest.webmanifest`, and icons are in the same folder.

## Important limitations
- Forecasts require an internet connection and availability of the Open-Meteo API.
- Browser notifications require user permission and browser/device support.
- SMS is not sent automatically. The SMS button opens the device messaging app with a prepared message. Automated SMS requires a server and an SMS provider account/API credentials.
- The app is an advisory tool, not an official emergency-warning service. Verify severe weather information with official Zambian authorities.
- Crop guidance is general and should be adapted to local extension advice, soil, crop variety and growth stage.
