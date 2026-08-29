const WAQI_BASE_URL = 'https://api.waqi.info';

const getToken = () => {
  const token = import.meta.env.VITE_WAQI_TOKEN;
  if (!token) {
    throw new Error('Missing VITE_WAQI_TOKEN in .env');
  }
  return token;
};

const resolveValue = (value) => {
  if (typeof value === 'number') {
    return Number.isInteger(value) ? value : Number(value.toFixed(1));
  }

  if (typeof value === 'string') {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  return 0;
};

const formatMeasurement = (label, value) => {
  if (label === 'CO') return `${resolveValue(value).toFixed(1)} ppm`;
  if (label === 'PM2.5' || label === 'PM10') return `${resolveValue(value).toFixed(0)} µg/m³`;
  return `${resolveValue(value).toFixed(0)} ppb`;
};

const getPollutantStatus = (label, value) => {
  if (!Number.isFinite(value) || value <= 0) return null;

  const thresholds = {
    'PM2.5': { good: 12, moderate: 35, unhealthy: 55 },
    PM10: { good: 54, moderate: 154, unhealthy: 254 },
    'NO₂': { good: 53, moderate: 100, unhealthy: 200 },
    'O₃': { good: 54, moderate: 70, unhealthy: 100 },
    'SO₂': { good: 35, moderate: 75, unhealthy: 185 },
    CO: { good: 4.4, moderate: 9.4, unhealthy: 12 },
  };

  const range = thresholds[label] || { good: 50, moderate: 100, unhealthy: 200 };

  if (value <= range.good) return 'Baik';
  if (value <= range.moderate) return 'Sedang';
  if (value <= range.unhealthy) return 'Tidak sehat';
  return 'Sangat tidak sehat';
};

const getMetricValue = (iaqi, key) => {
  const metric = iaqi?.[key];
  if (metric && metric.v != null && metric.v !== '') return resolveValue(metric.v);
  if (metric != null && metric !== '' && metric !== 'N/A') return resolveValue(metric);
  return null;
};

const getForecastStatus = (aqi) => {
  if (aqi <= 50) return { label: 'Good', tone: 'emerald' };
  if (aqi <= 100) return { label: 'Moderate', tone: 'amber' };
  if (aqi <= 150) return { label: 'Unhealthy for Sensitive Groups', tone: 'orange' };
  if (aqi <= 200) return { label: 'Unhealthy', tone: 'red' };
  return { label: 'Very Unhealthy', tone: 'rose' };
};

const formatForecastDay = (value) => {
  if (!value) return 'Today';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('en-US', { weekday: 'short' }).format(date);
};

const FIELD_LABELS = {
  pm25: 'PM2.5',
  pm10: 'PM10',
  o3: 'Ozone',
  no2: 'Nitrogen Dioxide',
  so2: 'Sulphur Dioxide',
  co: 'Carbon Monoxyde',
  t: 'Temperature',
  w: 'Wind',
  r: 'Rain (precipitation)',
  h: 'Relative Humidity',
  d: 'Dew',
  p: 'Atmospheric Pressure',
};

export const normalizeAqiData = (payload) => {
  const iaqi = payload?.iaqi ?? {};
  const cityData = payload?.city ?? {};
  const geo = Array.isArray(cityData.geo) ? cityData.geo : [0, 0];

  const pollutantList = [
    { key: 'pm25', label: FIELD_LABELS.pm25 },
    { key: 'pm10', label: FIELD_LABELS.pm10 },
    { key: 'o3', label: FIELD_LABELS.o3 },
    { key: 'no2', label: FIELD_LABELS.no2 },
    { key: 'so2', label: FIELD_LABELS.so2 },
    { key: 'co', label: FIELD_LABELS.co },
  ];

  const pollutants = pollutantList
    .map(({ key, label }) => {
      const value = getMetricValue(iaqi, key);

      if (value == null) {
        return null;
      }

      return {
        label,
        value: formatMeasurement(label, value),
        level: getPollutantStatus(label, value),
      };
    })
    .filter(Boolean);

  const aqiValue = resolveValue(payload?.aqi ?? 0);
  const recommendation =
    aqiValue <= 50
      ? 'Baik untuk aktivitas luar ruangan.'
      : aqiValue <= 100
        ? 'Kondisi sedang. Siapkan masker ringan.'
        : aqiValue <= 150
          ? 'Kelompok sensitif sebaiknya membatasi aktivitas luar ruangan.'
          : 'Hindari aktivitas luar ruangan yang lama dan gunakan masker.';

  const weatherFields = [
    { key: 'wg', label: FIELD_LABELS.w, suffix: ' km/h', formatter: (v) => `${v.toFixed(1)} km/h` },
    { key: 'h', label: FIELD_LABELS.h, suffix: '%', formatter: (v) => `${v.toFixed(0)}%` },
    { key: 't', label: FIELD_LABELS.t, suffix: '°C', formatter: (v) => `${v.toFixed(0)}°C` },
    { key: 'p', label: FIELD_LABELS.p, suffix: ' hPa', formatter: (v) => `${v.toFixed(0)} hPa` },
    { key: 'r', label: FIELD_LABELS.r, suffix: ' mm', formatter: (v) => `${v.toFixed(1)} mm` },
    { key: 'd', label: FIELD_LABELS.d, suffix: '°C', formatter: (v) => `${v.toFixed(0)}°C` },
  ];

  const weather = weatherFields.reduce((acc, { key, label, formatter }) => {
    const value = getMetricValue(iaqi, key);
    if (value == null) return acc;

    acc[label] = formatter(value);
    return acc;
  }, {});

  const humidityValue = weather[FIELD_LABELS.h] || '62%';

  const forecastDaily = payload?.forecast?.daily ?? {};
  const forecast = (() => {
    const candidates = [
      forecastDaily.pm25,
      forecastDaily.pm10,
      forecastDaily.o3,
      forecastDaily.no2,
      forecastDaily.aqi,
    ].filter(Array.isArray);

    const base = candidates[0] ?? [];
    if (!base.length) return [];

    return base.slice(0, 7).map((entry, index) => {
      const pm25 = forecastDaily.pm25?.[index];
      const temp = forecastDaily.t?.[index];
      const humidity = forecastDaily.h?.[index];
      const wind = forecastDaily.wg?.[index];

      const source = pm25 ?? entry;
      const aqiValue = resolveValue(source?.avg ?? source?.value ?? source?.max ?? source?.min ?? entry?.avg ?? 0);
      const status = getForecastStatus(aqiValue);

      return {
        day: formatForecastDay(source?.day ?? entry?.day ?? new Date().toISOString()),
        aqi: Math.round(aqiValue || 0),
        status: status.label,
        tone: status.tone,
        temperature: temp ? `${resolveValue(temp.avg ?? temp.max ?? 0).toFixed(0)}°` : '—',
        humidity: humidity ? `${resolveValue(humidity.avg ?? humidity.max ?? 0).toFixed(0)}%` : '—',
        wind: wind ? `${resolveValue(wind.avg ?? wind.max ?? 0).toFixed(0)} km/h` : '—',
      };
    });
  })();

  return {
    aqi: aqiValue,
    location: cityData.name || 'Unknown Location',
    coordinates: {
      latitude: resolveValue(geo[0]),
      longitude: resolveValue(geo[1]),
    },
    pollutants,
    dominant: payload?.dominentpol || 'pm25',
    wind: weather[FIELD_LABELS.w] || '—',
    humidity: humidityValue,
    temperature: weather[FIELD_LABELS.t] || '—',
    pressure: weather[FIELD_LABELS.p] || '—',
    rain: weather[FIELD_LABELS.r] || '—',
    dew: weather[FIELD_LABELS.d] || '—',
    recommendation,
    forecast,
  };
};

export const getAqiByCity = async (city) => {
  const token = getToken();
  const response = await fetch(`${WAQI_BASE_URL}/feed/${encodeURIComponent(city)}/?token=${token}`);
  const data = await response.json();

  if (!response.ok || data.status !== 'ok') {
    throw new Error(data.data?.message || 'WAQI city request failed');
  }

  return normalizeAqiData(data.data);
};

export const getAqiByCoordinates = async ({ latitude, longitude }) => {
  const token = getToken();
  const response = await fetch(
    `${WAQI_BASE_URL}/feed/geo:${latitude};${longitude}/?token=${token}`,
  );
  const data = await response.json();

  if (!response.ok || data.status !== 'ok') {
    throw new Error(data.data?.message || 'WAQI coordinates request failed');
  }

  return normalizeAqiData(data.data);
};
