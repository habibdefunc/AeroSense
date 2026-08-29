# AeroSense

AeroSense is a responsive air-quality monitoring web application. It helps users find real-time Air Quality Index (AQI) information for cities and precise locations, inspect available pollutant and weather measurements, and receive health-oriented recommendations in a modern dashboard.

The interface is currently presented in Indonesian and works for locations in Indonesia and worldwide, depending on data availability from the upstream services.

## Features

- Real-time AQI data by city or geographic coordinates
- Automatic location detection through the browser Geolocation API
- Place search and reverse geocoding powered by OpenStreetMap Nominatim
- AQI categories and health recommendations
- Available pollutant measurements, including PM2.5, PM10, ozone, nitrogen dioxide, sulphur dioxide, and carbon monoxide
- Weather details such as temperature, humidity, wind, atmospheric pressure, rain, and dew point when provided by the station
- Embedded Google Maps view for the selected coordinates
- Quick searches for several major cities
- Responsive, animated interface optimized for desktop and mobile devices
- Informational guides explaining AQI levels and measurement meanings

## Tech Stack

- React 19
- Vite 8
- Tailwind CSS 4
- Framer Motion
- Lucide React
- World Air Quality Index (WAQI) API
- OpenStreetMap Nominatim API

## Requirements

Before starting, install:

- [Node.js](https://nodejs.org/) `20.19.0` or newer, or `22.12.0` or newer
- npm (included with Node.js)
- A free [WAQI API token](https://aqicn.org/data-platform/token/)

Location detection also requires browser permission. In production, geolocation normally needs to be served over HTTPS.

## Installation

1. Clone the repository and enter the project directory:

   ```bash
   git clone <repository-url>
   cd AeroSense
   ```

2. Install the dependencies:

   ```bash
   npm install
   ```

3. Create a local environment file from the provided example:

   macOS/Linux:

   ```bash
   cp .env.example .env
   ```

   Windows PowerShell:

   ```powershell
   Copy-Item .env.example .env
   ```

4. Add your WAQI API token to `.env`:

   ```env
   VITE_WAQI_TOKEN=your_waqi_token_here
   ```

5. Start the development server:

   ```bash
   npm run dev
   ```

6. Open [http://localhost:5173](http://localhost:5173) in your browser.

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the Vite development server on port `5173`. |
| `npm run build` | Creates an optimized production build in `dist/`. |
| `npm run preview` | Serves the production build locally on port `4173`. |

## Production Build

Create and preview a production build with:

```bash
npm run build
npm run preview
```

The generated `dist/` directory can be deployed to any static hosting provider. Configure `VITE_WAQI_TOKEN` in the hosting platform before building the application.

> **Security note:** Variables prefixed with `VITE_` are bundled into client-side code and are visible to users. Treat the WAQI token according to the provider's usage policy and apply domain restrictions or a server-side proxy when stronger protection is required.

## Project Structure

```text
AeroSense/
├── src/
│   ├── components/     # Reusable interface components
│   ├── data/           # Navigation and static informational data
│   ├── lib/            # WAQI and geocoding integrations
│   ├── utils/          # AQI and location helpers
│   ├── App.jsx         # Main application interface and state
│   ├── index.css       # Global styles and Tailwind setup
│   └── main.jsx        # React entry point
├── .env.example        # Environment variable template
├── index.html          # HTML entry point
├── package.json        # Dependencies and npm scripts
└── vite.config.js      # Vite and Tailwind configuration
```

## Data Sources and Notes

- Air-quality measurements come from the [World Air Quality Index project](https://aqicn.org/).
- Place search and location labels use [OpenStreetMap Nominatim](https://nominatim.org/).
- Measurement availability varies by monitoring station. AeroSense only shows values returned by the selected station.
- AQI information is intended for general awareness and should not replace official local health guidance.

