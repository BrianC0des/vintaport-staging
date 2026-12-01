export interface WeatherSuccess {
  available: true;
  location: 'Zamboanga Strait';
  temperatureC: number | null;
  windSpeedKmh: number | null;
  windGustsKmh: number | null;
  weatherCode: number | null;
  conditionLabel: string;
  waveHeightM: number | null;
  wavePeriodS: number | null;
  seaStateLabel: string;
  observedAt: string;
  source: 'Open-Meteo Weather & Marine API';
}

export interface WeatherUnavailable {
  available: false;
  source: 'Open-Meteo';
  error: 'Unavailable';
}

export type WeatherResponse = WeatherSuccess | WeatherUnavailable;

const FORECAST_URL =
  'https://api.open-meteo.com/v1/forecast?latitude=6.9214&longitude=122.0790&current=temperature_2m,wind_speed_10m,wind_gusts_10m,weather_code&timezone=Asia%2FManila';
const MARINE_URL =
  'https://marine-api.open-meteo.com/v1/marine?latitude=6.9214&longitude=122.0790&current=wave_height,wave_period&timezone=Asia%2FManila';

const CACHE_TTL_MS = 5 * 60 * 1000;

let cachedWeather: { data: WeatherResponse; expiresAt: number } | null = null;

function mapWmoWeatherCode(code: number | null): string {
  if (code === null) return 'Unknown';
  if (code === 0) return 'Clear sky';
  if (code === 1 || code === 2) return 'Partly cloudy';
  if (code === 3) return 'Overcast';
  if (code === 45 || code === 48) return 'Fog / mist';
  if (code >= 51 && code <= 57) return 'Drizzle';
  if (code >= 61 && code <= 67) return 'Rain';
  if (code >= 80 && code <= 82) return 'Rain showers';
  if (code >= 95 && code <= 99) return 'Thunderstorm';
  return `Weather code ${code}`;
}

function mapSeaState(waveHeightM: number | null): string {
  if (waveHeightM === null) return 'Unknown';
  if (waveHeightM < 0.5) return 'Calm to smooth';
  if (waveHeightM < 1.25) return 'Slight';
  if (waveHeightM < 2.5) return 'Moderate';
  if (waveHeightM < 4.0) return 'Rough';
  return 'Very rough / high';
}

export async function getLiveWeather(): Promise<WeatherResponse> {
  const now = Date.now();
  if (cachedWeather && now < cachedWeather.expiresAt) {
    return cachedWeather.data;
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);

    const [forecastRes, marineRes] = await Promise.all([
      fetch(FORECAST_URL, { signal: controller.signal }),
      fetch(MARINE_URL, { signal: controller.signal }).catch(() => null),
    ]);

    clearTimeout(timeout);

    if (!forecastRes.ok) {
      throw new Error(`Forecast HTTP ${forecastRes.status}`);
    }

    const forecastJson = (await forecastRes.json()) as {
      current?: {
        time?: string;
        temperature_2m?: number;
        wind_speed_10m?: number;
        wind_gusts_10m?: number;
        weather_code?: number;
      };
    };

    const current = forecastJson.current;
    if (!current) {
      throw new Error('Missing current forecast payload');
    }

    let waveHeightM: number | null = null;
    let wavePeriodS: number | null = null;

    if (marineRes && marineRes.ok) {
      const marineJson = (await marineRes.json()) as {
        current?: {
          wave_height?: number;
          wave_period?: number;
        };
      };
      if (typeof marineJson.current?.wave_height === 'number') {
        waveHeightM = marineJson.current.wave_height;
      }
      if (typeof marineJson.current?.wave_period === 'number') {
        wavePeriodS = marineJson.current.wave_period;
      }
    }

    const weatherCode =
      typeof current.weather_code === 'number' ? current.weather_code : null;

    const result: WeatherSuccess = {
      available: true,
      location: 'Zamboanga Strait',
      temperatureC:
        typeof current.temperature_2m === 'number' ? current.temperature_2m : null,
      windSpeedKmh:
        typeof current.wind_speed_10m === 'number' ? current.wind_speed_10m : null,
      windGustsKmh:
        typeof current.wind_gusts_10m === 'number' ? current.wind_gusts_10m : null,
      weatherCode,
      conditionLabel: mapWmoWeatherCode(weatherCode),
      waveHeightM,
      wavePeriodS,
      seaStateLabel: mapSeaState(waveHeightM),
      observedAt: typeof current.time === 'string' ? current.time : new Date().toISOString(),
      source: 'Open-Meteo Weather & Marine API',
    };

    cachedWeather = { data: result, expiresAt: now + CACHE_TTL_MS };
    return result;
  } catch {
    const unavailable: WeatherUnavailable = {
      available: false,
      source: 'Open-Meteo',
      error: 'Unavailable',
    };
    return unavailable;
  }
}
