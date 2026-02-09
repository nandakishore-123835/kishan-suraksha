import { useState, useEffect } from 'react';
import { weather as weatherApi } from '../api/client';
import './Weather.css';

const WEATHER_CODES = {
  0: 'Clear',
  1: 'Mainly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Foggy',
  48: 'Fog',
  51: 'Drizzle',
  61: 'Rain',
  63: 'Rain',
  65: 'Heavy rain',
  71: 'Snow',
  80: 'Rain showers',
  81: 'Rain showers',
  82: 'Heavy showers',
  95: 'Thunderstorm',
  96: 'Thunderstorm with hail',
};

function getWeatherDesc(code) {
  return WEATHER_CODES[code] || 'Unknown';
}

export default function Weather() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    weatherApi
      .get()
      .then(setData)
      .catch((e) => setError(e.message));
  }, []);

  if (error) return <div className="card"><p className="muted">Error: {error}</p></div>;
  if (!data) return <div className="card"><p className="muted">Loading weather…</p></div>;

  const current = data.current;
  const daily = data.daily;
  const todayCode = current?.weather_code;
  const temp = current?.temperature_2m;
  const precip = current?.precipitation;
  const wind = current?.wind_speed_10m;
  const humidity = current?.relative_humidity_2m;

  return (
    <div className="weather-page">
      <h1 className="page-title">🌦️ Weather & Alerts</h1>
      <p className="page-sub">Real-time weather for your farm location (Open-Meteo).</p>

      <div className="weather-current card">
        <h2>Current weather</h2>
        <div className="weather-main">
          <span className="weather-temp">{temp != null ? `${temp}°C` : '—'}</span>
          <span className="weather-desc">{getWeatherDesc(todayCode)}</span>
        </div>
        <div className="weather-details">
          <span>💧 Precipitation: {precip != null ? `${precip} mm` : '—'}</span>
          <span>💨 Wind: {wind != null ? `${wind} km/h` : '—'}</span>
          <span>🌫️ Humidity: {humidity != null ? `${humidity}%` : '—'}</span>
        </div>
      </div>

      {daily?.time && (
        <div className="card">
          <h2>3-day forecast</h2>
          <div className="forecast-grid">
            {daily.time.slice(0, 3).map((date, i) => (
              <div key={date} className="forecast-day">
                <strong>{new Date(date).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}</strong>
                <p>Max: {daily.temperature_2m_max?.[i] != null ? `${daily.temperature_2m_max[i]}°C` : '—'}</p>
                <p>Min: {daily.temperature_2m_min?.[i] != null ? `${daily.temperature_2m_min[i]}°C` : '—'}</p>
                <p>Rain: {daily.precipitation_sum?.[i] != null ? `${daily.precipitation_sum[i]} mm` : '—'}</p>
                <span className="weather-desc-sm">{getWeatherDesc(daily.weather_code?.[i])}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="card tip">
        <h2>💡 Crop safety tip</h2>
        <p>Heavy rain or storm forecast? Cover crops, secure structures, and clear drainage. Check Alerts for advisories.</p>
      </div>
    </div>
  );
}
