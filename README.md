# RainFusion Zambia 4.2

National weather and crop intelligence dashboard for Zambia, for general users and farmers.

## What's new in 4.2
- Optional Google Analytics 4 integration with a visitor consent prompt.
- Tracks aggregate page views and dashboard section navigation; reports general geography, device category, browser and traffic sources in Google Analytics.
- No visitor names, email addresses, exact identities or precise GPS locations are collected by this integration. IP anonymization is enabled in the tag configuration.
- Analytics remains inactive until you add your own GA4 Measurement ID in `analytics-config.js` and a visitor consents.

## Set up visitor analytics (required before data appears)
1. Open [Google Analytics](https://analytics.google.com/) and sign in to your Google account.
2. Create an Analytics account/property for RainFusion Zambia, then create a **Web** data stream using `https://isaachampande-dealmade.github.io` as the site URL (the stream URL can be the domain; the page path is tracked automatically).
3. Copy the Measurement ID. It looks like `G-ABC1234567`.
4. Open `analytics-config.js` and replace `G-XXXXXXXXXX` with your real Measurement ID. Keep the quotation marks.
5. Upload all files to the GitHub Pages repository and publish.
6. Visit the website, choose **Allow analytics** on the consent prompt, then open the Google Analytics property and use **Reports → Realtime** to confirm activity.
7. For historical totals, use **Reports → Acquisition**, **Engagement → Pages and screens**, and **Tech → Tech details**. Data collection starts only after setup and consent; it is not retroactive.

**Important:** Analytics provides aggregated and pseudonymous traffic insights, not a list of named people. It cannot tell you the identity of ordinary anonymous visitors. Do not attempt to identify people from IP addresses. Respect applicable privacy and data-protection requirements.

## What's new in 4.1
- Map mode switch: recent observed radar scans (RainViewer) or seven-day model rainfall forecast.
- Observed radar frame timeline with play/pause and refresh. Radar frames cover recent observations only; availability over Zambia depends on the underlying radar network.
- Seven-day hourly rainfall forecast grid with ECMWF IFS and NOAA GFS individual/blended views.
- Explicit distinction between observed radar and numerical weather-model prediction. Blank radar coverage must not be interpreted as dry weather.

## Deploy
1. Extract this ZIP.
2. Upload all files to the root of the existing GitHub Pages repository, replacing older files with the same names.
3. Preserve `google07c8eca7ecb461be.html` to retain Google Search Console verification.
4. Commit the changes and allow GitHub Pages to publish.
5. Open the site over HTTPS. If the old interface remains, clear the browser cache or use a private tab once so the new service worker and files load.

## Data limitations
- RainViewer public API provides past radar frames; future radar nowcasting was discontinued in January 2026. Radar availability can be sparse or absent in Zambia. RainViewer's free public API is intended for personal, educational and small-scale community use and requires visible attribution.
- The seven-day view uses Open-Meteo model output for ECMWF IFS and NOAA GFS at a 6 × 7 sample grid. These circles are forecast samples, not radar pixels or district-specific observations. Uncertainty increases with lead time, especially days 5–7.
- Forecasts are guidance, not official warnings. Follow Zambia Meteorological Department and local authorities for severe-weather alerts.

## Existing dashboard features
The previous dashboard, 10-province location directory, location search, crop guidance, language choices, browser notifications, SMS webhook configuration, and PWA shell are retained. SMS still requires a secure server-side HTTPS webhook and provider credentials; do not put secrets in browser code.
