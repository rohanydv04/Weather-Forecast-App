# WeatherForecast
A clean, responsive weather application built with **HTML**, **Tailwind CSS** and **JAVASCRIPT**. It uses the **OpenWeatherMap** APIs to show **current conditions** and a **5‑day forecast**. Designed to meet all the assignment requirements (UI, responsiveness, location search, current location, recent cities dropdown, unit toggle for today’s temperature, weather condition icons, rainy background, validation, and graceful error handling).

## Features
- Search by **city name** and by **current location** (Geolocation).
- **Recent cities** dropdown (stored in `localStorage`). Hidden until you search at least once. Clicking a recent city updates the weather immediately.
- **Unit toggle (°C/°F)** that changes **only today’s temperature** (as required).
- **Extreme heat alert** (custom toast) if current temperature is above **40°C**.
- **Weather icons** via OpenWeather’s icon set.
- **Rainy background** automatically when the condition is rainy; subtle moods for cloudy/clear.
- **5‑day forecast** in visually tidy cards, each showing **date, temp, wind, and humidity** with small icons.
- **Responsive** layouts for desktop, iPad Mini, and iPhone SE.
- **Graceful error handling** with custom toast banner (no `alert()` popups).

## Tech Stack
- **HTML** + **Tailwind CSS** (CDN) + **JS**
- **OpenWeatherMap**: Geocoding, Current Weather, and 5‑Day/3‑Hour Forecast APIs

## 🔌 API Endpoints Used
- Geocoding: `https://api.openweathermap.org/geo/1.0/direct?q={CITY}&limit=1&appid={KEY}`
- Current: `https://api.openweathermap.org/data/2.5/weather?lat={LAT}&lon={LON}&appid={KEY}&units=metric`
- Forecast (5‑day): `https://api.openweathermap.org/data/2.5/forecast?lat={LAT}&lon={LON}&appid={KEY}&units=metric`

## How the 5‑Day Forecast is Computed
OpenWeather’s `/forecast` returns 3‑hour steps. The app:
- Groups entries by **date**,
- Picks the entry **closest to 12:00** for that day,
- Computes average **temp, wind, humidity** for the day for a tidy single card.

- **Location-Based Forecast (100)**:
  - Search by city name 
  - Current location geolocation 
  - Input + buttons + event listeners 
  - Dropdown of recent cities using `localStorage`
  - Validations + nice error messages 
  - Display temp, humidity, wind, visibility, feels-like for current location 
  - Unit toggle (today’s temp only) 
  - Custom extreme temperature alert (above 40°C) 
  - Weather icons + rainy background when rainy 
- **Extended Forecast (30)**: 5‑day cards with date, temp, wind, humidity + icons 
- **Error Handling (20)**: Custom toast; robust try/catch flows 
- **Documentation (5)**: This README + inline code comments 
- **Deliverables (5)**: Clean repo; do not commit `node_modules` 

## Validation & Edge Cases
- Rejects **empty search** with a toast.
- Handles **invalid cities** (“No such city found.”) with a toast.
- Geolocation failures show **clear messages**.
- Forecast grid always trims to **5 days** from today forward.

## Suggested Commit Plan (at least 12 messages)
1. `init: scaffold project structure (html, css, js)`
2. `feat(ui): header, search form, current location button`
3. `feat(storage): recent cities dropdown using localStorage`
4. `feat(api): geocoding + current weather integration`
5. `feat(api): 5-day forecast + daily grouping logic`
6. `feat(ui): forecast cards with icons & stats`
7. `feat(interaction): unit toggle for today’s temp`
8. `feat(ux): custom toast + input validations`
9. `feat(theme): dynamic rainy/cloudy/clear backgrounds`
10. `feat(responsive): polish for iPhone SE/iPad Mini/desktop`
11. `docs: add README with setup instructions`
12. `refactor: tidy code comments & small fixes`


---
