# Ghostly Gallery

## Run locally

Open a terminal in this folder and run

```powershell
python -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000). A local web server is needed for the JavaScript modules and catalog to load.

## Browser profile

The signup flow creates a profile in the current browser. After completion, the gallery shows a five-second loading animation and opens Home. Preferences, favourites and activity are stored locally in that browser.

## Gallery catalog

The gallery reads published entries from `data/assets.json`. The supplied project had an empty catalog, so the gallery will show its empty state until entries are published to that file. Existing files in `assets` have been preserved.
