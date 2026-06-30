# RainXAI — Explainable Rainfall Forecasting Dashboard

A React + Vite dashboard demo for the Explainable AI Framework for Rainfall Prediction and Nowcasting project. Runs entirely on simulated data — no backend required.

## Pages
- **Forecast** — current nowcast, 48-hour predicted rainfall with confidence band, live meteorological readouts
- **History** — actual vs. predicted rainfall over the last 7 days, accuracy metrics, forecast log
- **Factors** — SHAP-style feature attribution showing which meteorological factors drove the forecast
- **Settings** — switch monitoring station, toggle units, adjust alert threshold

## Run locally

```bash
npm install
npm run dev
```

Then open the URL shown in the terminal (usually http://localhost:5173).

## Build for production

```bash
npm run build
npm run preview
```

## Connecting to a real model

All simulated data is generated in `src/App.jsx` inside `genForecast`, `genHistory`, `genFactors`, and `genCurrent`. Replace these with API calls to your trained model's backend to move from demo to production.

## Stack
- React 18
- Vite 5
- recharts (charts)
- lucide-react (icons)
