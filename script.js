const API_KEY = "339a8ab57a9a2c863c2d3cc2d5166ebc";
const GEO_URL = "https://api.openweathermap.org/geo/1.0/direct";
const WEATHER_URL = "https://api.openweathermap.org/data/2.5/weather";
const FORECAST_URL = "https://api.openweathermap.org/data/2.5/forecast";

// DOM refs
const searchForm = document.getElementById('searchForm');
const cityInput = document.getElementById('cityInput');
const currentBtn = document.getElementById('currentBtn');
const recentToggle = document.getElementById('recentToggle');
const recentMenu = document.getElementById('recentMenu');
const toast = document.getElementById('toast');
const currentUnitEl = document.getElementById('currentUnit');
const unitToggle = document.getElementById('unitToggle');
const unitLabel = document.getElementById('unitLabel');

const locationName = document.getElementById('locationName');
const observedAt = document.getElementById('observedAt');
const currentIcon = document.getElementById('currentIcon');
const currentTemp = document.getElementById('currentTemp');
const currentCond = document.getElementById('currentCond');
const humidityEl = document.getElementById('humidity');
const windEl = document.getElementById('wind');
const feelsLikeEl = document.getElementById('feelsLike');
const visibilityEl = document.getElementById('visibility');
const forecastGrid = document.getElementById('forecastGrid');
const currentBg = document.getElementById('currentBg');

let currentTempC = null; // store today's temp in C to support unit toggle

// Utilities
function showToast(message) {
  toast.textContent = message;
  toast.classList.remove('hidden');
  toast.classList.add('show');
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.classList.add('hidden'), 1100);
  }, 4500);
}

function saveRecentCity(name) {
  const key = 'recentCities';
  const list = JSON.parse(localStorage.getItem(key) || '[]');
  const cleaned = name.trim();
  const exists = list.find(c => c.toLowerCase() === cleaned.toLowerCase());
  const next = [cleaned, ...list.filter(c => c.toLowerCase() !== cleaned.toLowerCase())].slice(0, 6);
  if (!exists) {
    localStorage.setItem(key, JSON.stringify(next));
  } else {
    localStorage.setItem(key, JSON.stringify(next));
  }
  renderRecentDropdown();
}

function getRecentCities() {
  try {
    return JSON.parse(localStorage.getItem('recentCities') || '[]');
  } catch {
    return [];
  }
}

function renderRecentDropdown() {
  const cities = getRecentCities();
  if (!cities.length) {
    recentToggle.classList.add('hidden');
    recentMenu.classList.add('hidden');
    return;
  }
  recentToggle.classList.remove('hidden');
  recentMenu.innerHTML = cities.map(city => `
    <button class="w-full text-left px-4 py-3 text-sm hover:bg-slate-50 dark:hover:bg-slate-800/80 flex items-center gap-2" data-city="${city}">
      <svg xmlns="http://www.w3.org/2000/svg" class="size-4 opacity-70" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 12h18M12 3v18"/></svg>
      ${city}
    </button>
  `).join('');
}

// API helpers
async function geocodeCity(city) {
  const url = `${GEO_URL}?q=${encodeURIComponent(city)}&limit=1&appid=${API_KEY}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Geocoding failed');
  const data = await res.json();
  if (!data || !data.length) throw new Error('No such city found.');
  return { name: `${data[0].name}${data[0].state ? ', ' + data[0].state : ''}, ${data[0].country}`, lat: data[0].lat, lon: data[0].lon };
}

async function fetchCurrentWeather(lat, lon) {
  const url = `${WEATHER_URL}?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Weather fetch failed');
  return await res.json();
}

async function fetchForecast(lat, lon) {
  const url = `${FORECAST_URL}?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Forecast fetch failed');
  return await res.json();
}

// Rendering
function setMoodBackground(weatherMain) {
  const w = (weatherMain || '').toLowerCase();
  currentBg.classList.remove('bg-rainy', 'bg-cloudy', 'bg-clear');
  if (w.includes('rain') || w.includes('drizzle') || w.includes('thunder')) {
    currentBg.classList.add('bg-rainy');
  } else if (w.includes('cloud')) {
    currentBg.classList.add('bg-cloudy');
  } else {
    currentBg.classList.add('bg-clear');
  }
}

function renderCurrent(data) {
  const { name, sys, weather, main, wind, visibility, dt } = data;
  const cond = weather?.[0];
  const icon = cond ? `https://openweathermap.org/img/wn/${cond.icon}@2x.png` : '';
  locationName.textContent = `${name}, ${sys?.country || ''}`.replace(/,\s*$/, '');
  observedAt.textContent = `Updated: ${new Date(dt * 1000).toLocaleString()}`;
  currentIcon.src = icon;
  currentIcon.alt = cond?.description || 'Weather icon';
  currentCond.textContent = cond?.description ? cond.description[0].toUpperCase() + cond.description.slice(1) : '—';
  currentTempC = Math.round(main?.temp ?? 0);
  updateCurrentTempUnit();
  humidityEl.textContent = Math.round(main?.humidity ?? 0);
  windEl.textContent = Math.round((wind?.speed ?? 0) * 3.6); // m/s to km/h
  feelsLikeEl.textContent = Math.round(main?.feels_like ?? 0);
  visibilityEl.textContent = ((visibility ?? 0) / 1000).toFixed(1);
  setMoodBackground(cond?.main || '');

  // Custom alert for extreme heat (above 40°C)
  if (main?.temp >= 40) {
    showToast('Heat alert: Temperature above 40°C. Stay hydrated!');
  }
}

function updateCurrentTempUnit() {
  const useF = unitToggle.checked;
  currentUnitEl.textContent = useF ? 'F' : 'C';
  unitLabel.textContent = useF ? '°F' : '°C';
  if (currentTempC == null) return;
  const t = useF ? Math.round(currentTempC * 9/5 + 32) : currentTempC;
  currentTemp.textContent = String(t);
}

function groupForecastByDay(list) {
  // Group entries by date (YYYY-MM-DD), pick the one closest to 12:00 local time
  const byDay = {};
  for (const item of list) {
    const dt = new Date(item.dt * 1000);
    const key = dt.toISOString().slice(0,10);
    byDay[key] ||= [];
    byDay[key].push(item);
  }
  const days = Object.entries(byDay).map(([date, items]) => {
    const targetHour = 12;
    let best = items[0];
    let bestDiff = Infinity;
    for (const it of items) {
      const h = new Date(it.dt * 1000).getHours();
      const diff = Math.abs(h - targetHour);
      if (diff < bestDiff) { bestDiff = diff; best = it; }
    }
    const temps = items.map(i => i.main.temp);
    const wind = items.reduce((a,i)=>a+i.wind.speed,0) / items.length;
    const hum = items.reduce((a,i)=>a+i.main.humidity,0) / items.length;
    return {
      date,
      icon: best.weather?.[0]?.icon,
      desc: best.weather?.[0]?.main || '',
      temp: Math.round(temps.reduce((a,b)=>a+b,0)/temps.length),
      wind: Math.round(wind * 3.6), // m/s -> km/h
      humidity: Math.round(hum)
    };
  });
  // Take next 5 distinct days from tomorrow (if today present)
  const todayKey = new Date().toISOString().slice(0,10);
  const filtered = days.filter(d => d.date >= todayKey).slice(0,5);
  return filtered;
}

function renderForecast(list) {
  const days = groupForecastByDay(list);
  forecastGrid.innerHTML = days.map(d => {
    const icon = d.icon ? `https://openweathermap.org/img/wn/${d.icon}.png` : '';
    const dateStr = new Date(d.date + "T00:00:00").toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
    return `
      <div class="rounded-xl ring-1 ring-slate-200/70 dark:ring-slate-800/70 bg-white/70 dark:bg-slate-900/60 p-4 grid gap-2">
        <div class="text-sm opacity-70">${dateStr}</div>
        <div class="flex items-center gap-2">
          <img src="${icon}" alt="" class="size-8" />
          <div class="font-medium">${d.desc}</div>
        </div>
        <div class="flex items-center gap-3 text-sm">
          <div class="flex items-center gap-1" title="Temperature">
            <svg xmlns="http://www.w3.org/2000/svg" class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d="M10 14.5a4 4 0 1 0 4 0V5a2 2 0 1 0-4 0v9.5z"/>
            </svg>
            ${d.temp}°C
          </div>
          <div class="flex items-center gap-1" title="Wind">
            <svg xmlns="http://www.w3.org/2000/svg" class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d="M3 12h10a3 3 0 1 0-3-3M3 18h14a3 3 0 1 0-3-3"/>
            </svg>
            ${d.wind} km/h
          </div>
          <div class="flex items-center gap-1" title="Humidity">
            <svg xmlns="http://www.w3.org/2000/svg" class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d="M12 3s-7 7-7 11a7 7 0 0 0 14 0c0-4-7-11-7-11z"/>
            </svg>
            ${d.humidity}%
          </div>
        </div>
      </div>
    `;
  }).join('');
}

// Interaction handlers
searchForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const city = cityInput.value.trim();
  if (!city) {
    showToast('Please enter a city name.');
    return;
  }
  try {
    const { name, lat, lon } = await geocodeCity(city);
    const [current, forecast] = await Promise.all([fetchCurrentWeather(lat, lon), fetchForecast(lat, lon)]);
    renderCurrent(current);
    renderForecast(forecast.list);
    saveRecentCity(name);
  } catch (err) {
    console.error(err);
    showToast(err.message || 'Failed to fetch weather for that city.');
  }
});

currentBtn.addEventListener('click', async () => {
  if (!navigator.geolocation) {
    showToast('Geolocation is not supported on this device.');
    return;
  }
  navigator.geolocation.getCurrentPosition(async pos => {
    try {
      const lat = pos.coords.latitude;
      const lon = pos.coords.longitude;
      const [current, forecast] = await Promise.all([fetchCurrentWeather(lat, lon), fetchForecast(lat, lon)]);
      renderCurrent(current);
      renderForecast(forecast.list);
      saveRecentCity(current.name + (current.sys?.country ? ', ' + current.sys.country : ''));
    } catch (err) {
      console.error(err);
      showToast('Unable to fetch weather for your location.');
    }
  }, err => {
    showToast('Permission denied or unavailable. Please allow location access.');
  }, { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 });
});

unitToggle.addEventListener('change', updateCurrentTempUnit);

recentToggle.addEventListener('click', () => {
  recentMenu.classList.toggle('hidden');
});

recentMenu.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-city]');
  if (!btn) return;
  const city = btn.getAttribute('data-city');
  cityInput.value = city;
  recentMenu.classList.add('hidden');
  searchForm.requestSubmit();
});

// Close dropdown when clicking outside
document.addEventListener('click', (e) => {
  if (!recentMenu.classList.contains('hidden')) {
    const within = e.target.closest('#recentMenu') || e.target.closest('#recentToggle');
    if (!within) recentMenu.classList.add('hidden');
  }
});

// Initial recent cities render
renderRecentDropdown();
