import { useMemo, useRef, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CircleHelp,
  CloudFog,
  CloudRain,
  Frown,
  Gauge,
  GitBranch,
  Globe,
  Mail,
  MapPin,
  Meh,
  Navigation,
  ShieldCheck,
  Smile,
  Sparkles,
  Sun,
  Wind,
  Droplets,
  Thermometer,
  GaugeCircle,
} from 'lucide-react';
import SectionTitle from './components/SectionTitle';
import SearchBar from './components/SearchBar';
import AqiMeter from './components/AqiMeter';
import NavItem from './components/NavItem';
import ResultCard from './components/ResultCard';
import InfoCard from './components/InfoCard';
import { navItems, healthTips } from './data/navItems';
import { getAqiByCity, getAqiByCoordinates } from './lib/waqi';
import { getLocationDetails, searchPlaceByName } from './lib/geocode';
import { getAqiStatus, formatLocationLabel } from './utils/aqi';
import { formatCoordinates, getCurrentLocation } from './utils/location';

const mockOverview = {
  location: 'Jakarta, Indonesia',
  aqi: 86,
  latitude: -6.2088,
  longitude: 106.8456,
};

const sectionStyles = 'scroll-mt-28';

export default function App() {
  const [query, setQuery] = useState('');
  const [hasSearched, setHasSearched] = useState(false);
  const [location, setLocation] = useState('');
  const [coordinates, setCoordinates] = useState({
    latitude: mockOverview.latitude,
    longitude: mockOverview.longitude,
  });
  const [aqi, setAqi] = useState(0);
  const [pollutants, setPollutants] = useState([]);
  const [detailMetrics, setDetailMetrics] = useState([]);
  const [forecastData, setForecastData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [activeNav, setActiveNav] = useState('overview');
  const [errorMessage, setErrorMessage] = useState('');
  const [showMap, setShowMap] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [activeInfo, setActiveInfo] = useState(null);
  const [locationDetails, setLocationDetails] = useState({
    label: '',
    shortLabel: '',
    street: '',
    area: '',
    city: '',
    province: '',
    country: '',
  });

  const overviewRef = useRef(null);
  const citiesRef = useRef(null);
  const detailRef = useRef(null);
  const aboutRef = useRef(null);

  // Auto-detect location on page load
  useEffect(() => {
    const autoDetectLocation = async () => {
      try {
        const coords = await getCurrentLocation();
        await fetchAqiData({ coordinates: coords });
      } catch (error) {
        // Silently fail - user can manually search if geolocation is denied
        console.log('Auto-detection skipped:', error.message);
      }
    };

    autoDetectLocation();
  }, []);

  const status = useMemo(() => getAqiStatus(aqi), [aqi]);
  const recommendationText = useMemo(
    () => detailMetrics.find((item) => item.label === 'Recommendation')?.value || 'Kondisi sedang',
    [detailMetrics],
  );

  const locationSummary = useMemo(() => {
    const segments = [
      locationDetails.street,
      locationDetails.area || locationDetails.city,
      locationDetails.province,
      locationDetails.country,
    ].filter(Boolean);

    return segments.join(', ') || location || 'Lokasi saat ini';
  }, [location, locationDetails]);

  const getConditionStatus = (label, value) => {
    const numeric = Number.parseFloat(String(value ?? '').replace(/[^\d.]/g, '')) || 0;

    if (label === 'PM2.5') {
      if (numeric <= 12) return 'Baik';
      if (numeric <= 35) return 'Sedang';
      if (numeric <= 55) return 'Tidak sehat';
      return 'Sangat tidak sehat';
    }

    if (label === 'PM10') {
      if (numeric <= 54) return 'Baik';
      if (numeric <= 154) return 'Sedang';
      if (numeric <= 254) return 'Tidak sehat';
      return 'Sangat tidak sehat';
    }

    if (label === 'Ozone' || label === 'O₃') {
      if (numeric <= 54) return 'Baik';
      if (numeric <= 70) return 'Sedang';
      if (numeric <= 100) return 'Tidak sehat';
      return 'Sangat tidak sehat';
    }

    if (label === 'Nitrogen Dioxide' || label === 'NO₂') {
      if (numeric <= 53) return 'Baik';
      if (numeric <= 100) return 'Sedang';
      if (numeric <= 200) return 'Tidak sehat';
      return 'Sangat tidak sehat';
    }

    if (label === 'Sulphur Dioxide' || label === 'SO₂') {
      if (numeric <= 35) return 'Baik';
      if (numeric <= 75) return 'Sedang';
      if (numeric <= 185) return 'Tidak sehat';
      return 'Sangat tidak sehat';
    }

    if (label === 'Carbon Monoxyde' || label === 'CO') {
      if (numeric <= 4.4) return 'Baik';
      if (numeric <= 9.4) return 'Sedang';
      if (numeric <= 12) return 'Tidak sehat';
      return 'Sangat tidak sehat';
    }

    if (label === 'Wind' || label === 'Hembusan angin') {
      if (numeric <= 10) return 'Sedang';
      return 'Baik';
    }

    if (label === 'Relative Humidity' || label === 'Humidity') {
      if (numeric >= 40 && numeric <= 60) return 'Baik';
      if (numeric >= 30 && numeric <= 70) return 'Sedang';
      if (numeric <= 80) return 'Tidak sehat';
      return 'Sangat tidak sehat';
    }

    if (label === 'Temperature') {
      if (numeric <= 25) return 'Baik';
      if (numeric <= 30) return 'Sedang';
      return 'Tidak sehat';
    }

    return null;
  };

  const detailEntries = useMemo(() => {
    const normalizedMetrics = detailMetrics.filter(
      (item) => item.label !== 'Recommendation' && item.label !== 'Air Quality',
    );

    if (normalizedMetrics.length > 0) {
      return normalizedMetrics;
    }

    const weather = [
      {
        label: 'Wind',
        value: detailMetrics.find((item) => item.label === 'Wind')?.value || '—',
        level: getConditionStatus('Wind', detailMetrics.find((item) => item.label === 'Wind')?.value || '0 km/h'),
      },
      {
        label: 'Relative Humidity',
        value: detailMetrics.find((item) => item.label === 'Relative Humidity')?.value || '—',
        level: getConditionStatus('Relative Humidity', detailMetrics.find((item) => item.label === 'Relative Humidity')?.value || '0%'),
      },
    ];

    const pollutantList = pollutants.map((item) => ({
      label: item.label,
      value: item.value,
      level: item.level,
    }));

    return [...pollutantList, ...weather];
  }, [detailMetrics, pollutants]);

  const aqiGuides = useMemo(() => [
    { label: 'Baik', value: '0–50', description: 'Udara bersih dan aman untuk aktivitas luar ruangan.' },
    { label: 'Sedang', value: '51–100', description: 'Udara masih dapat ditoleransi, tetapi kelompok sensitif perlu hati-hati.' },
    { label: 'Tidak sehat untuk kelompok sensitif', value: '101–150', description: 'Anak-anak, lansia, dan penderita asma sebaiknya membatasi aktivitas luar ruangan.' },
    { label: 'Tidak sehat', value: '151–200', description: 'Semua orang mulai berisiko terasa tidak nyaman saat berada di luar ruangan dalam waktu lama.' },
    { label: 'Sangat tidak sehat', value: '201+', description: 'Risiko kesehatan meningkat signifikan; batasi aktivitas di luar ruangan.' },
  ], []);

  const weatherCards = useMemo(() => {
    const findValue = (label) => detailMetrics.find((item) => item.label === label)?.value || '—';

    return [
      { label: 'Temperature', value: findValue('Temperature'), icon: <Thermometer size={18} /> },
      { label: 'Humidity', value: findValue('Relative Humidity'), icon: <Droplets size={18} /> },
      { label: 'Wind', value: findValue('Wind'), icon: <Wind size={18} /> },
      { label: 'Rain', value: findValue('Rain (precipitation)'), icon: <CloudRain size={18} /> },
    ];
  }, [detailMetrics]);

  const metricMeaning = useMemo(() => ({
    'PM2.5': 'Partikel halus dari lalu lintas, asap, dan debu yang dapat masuk ke paru-paru. Kondisi baik biasanya sekitar 12 µg/m³ atau lebih rendah; sedang sekitar 35 µg/m³; tidak sehat di atas 55 µg/m³.',
    'PM10': 'Partikel lebih kasar dari debu, konstruksi, dan polusi jalan yang dapat mengiritasi saluran pernapasan dan paru-paru.',
    'Ozone': 'Ozon permukaan yang terbentuk oleh sinar matahari dan lalu lintas; nilai tinggi dapat mengiritasi mata dan paru-paru.',
    'Nitrogen Dioxide': 'Nitrogen dioksida dari kendaraan dan pembakaran; nilai yang lebih tinggi biasanya menandakan polusi lalu lintas.',
    'Sulphur Dioxide': 'Sulfur dioksida dari pembakaran bahan bakar dan industri; tingkat tinggi dapat memperburuk pernapasan.',
    'Carbon Monoxyde': 'Karbon monoksida dari pembakaran bahan bakar; nilai tinggi mengurangi pasokan oksigen ke tubuh.',
    'Wind': 'Kecepatan angin menunjukkan seberapa cepat polusi dapat tersebar. Di bawah 10 km/jam terasa tenang; 10–20 km/jam sedang; di atas 20 km/jam cenderung berangin atau kencang.',
    'Relative Humidity': 'Kelembapan memengaruhi kenyamanan dan bagaimana udara terasa. Kelembapan sangat tinggi dapat membuat polusi terasa lebih berat dan kurang nyaman.',
    'Temperature': 'Suhu memengaruhi perilaku polusi dan bagaimana udara terasa saat aktivitas luar ruangan.',
    'Atmospheric Pressure': 'Tekanan udara membantu menunjukkan pola cuaca dan dapat memengaruhi penyebaran partikel di udara.',
    'Rain (precipitation)': 'Hujan dapat menurunkan debu dan partikel tersuspensi sementara, tetapi juga bisa membuat udara terasa lembap.',
    'Dew': 'Titik embun menunjukkan seberapa lembap udara dan seberapa nyaman atau berat udara terasa.',
    'Dominant Pollutant': 'Ini adalah polutan yang paling berkontribusi terhadap skor AQI secara keseluruhan untuk lokasi ini.',
    'Humidity': 'Kelembapan memengaruhi kenyamanan dan bagaimana udara terasa. Kelembapan sangat tinggi dapat membuat polusi terasa lebih berat dan kurang nyaman.',
  }), []);

  const fetchAqiData = async ({ city, coordinates: coords, label, detailData }) => {
    setIsLoading(true);
    setErrorMessage('');

    try {
      const result = coords
        ? await getAqiByCoordinates(coords)
        : await getAqiByCity(city);

      let detailedLocation = label || formatLocationLabel(result.location);
      let geoDetails = detailData || {
        label: detailedLocation,
        shortLabel: '',
        street: '',
        area: '',
        city: '',
        province: '',
        country: '',
      };

      if (coords && !label) {
        const geoLabel = await getLocationDetails(coords);
        geoDetails = geoLabel;
        detailedLocation = geoLabel.label || detailedLocation;
      }

      setHasSearched(true);
      setShowMap(false);
      setAqi(result.aqi);
      setCoordinates(result.coordinates);
      setLocation(detailedLocation);
      setLocationDetails(geoDetails);
      setPollutants(result.pollutants);
      setForecastData(result.forecast || []);
      setQuery(coords ? '' : (result.location.split(',')[0] || city || ''));
      updateDetailMetrics(result);
    } catch (error) {
      const message =
        error?.message?.includes('Missing VITE_WAQI_TOKEN')
          ? 'Layanan kualitas udara belum dikonfigurasi. Silakan tambahkan token WAQI API Anda.'
          : error?.message?.includes('request failed')
            ? 'Kami tidak menemukan data kualitas udara untuk lokasi tersebut. Coba kota atau wilayah lain.'
            : 'Kami tidak dapat memuat data kualitas udara saat ini. Silakan coba beberapa saat lagi.';

      setErrorMessage(message);
      console.error('WAQI fetch error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleScrollToSection = (id) => {
    setActiveNav(id);
  };

  const handleSearch = async () => {
    const normalized = query.trim();
    if (!normalized) return;

    try {
      const place = await searchPlaceByName(normalized);

      if (place) {
        await fetchAqiData({
          coordinates: {
            latitude: place.latitude,
            longitude: place.longitude,
          },
          label: place.displayName,
          detailData: place.details,
        });
        return;
      }

      await fetchAqiData({ city: normalized });
    } catch (error) {
      setErrorMessage('Lokasi yang Anda cari tidak ditemukan. Coba cari nama kota, daerah, atau jalan yang lebih spesifik.');
      console.error('Place search failed:', error);
    }
  };

  const handleDetectLocation = async () => {
    try {
      const coords = await getCurrentLocation();
      await fetchAqiData({ coordinates: coords });
    } catch (error) {
      setErrorMessage('Akses lokasi diblokir, sehingga kami tidak dapat mendeteksi area Anda. Coba cari secara manual.');
      console.error('Location detection failed:', error);
    }
  };

  const handleResetSearch = () => {
    setHasSearched(false);
    setShowMap(false);
    setShowDetailModal(false);
    setLocation('');
    setCoordinates({ latitude: mockOverview.latitude, longitude: mockOverview.longitude });
    setAqi(0);
    setPollutants([]);
    setDetailMetrics([]);
    setForecastData([]);
    setLocationDetails({
      label: '',
      shortLabel: '',
      street: '',
      area: '',
      city: '',
      province: '',
      country: '',
    });
    setQuery('');
    setErrorMessage('');
  };

  const handleCityChipClick = async (city) => {
    setQuery(city);
    await fetchAqiData({ city });
  };

  const updateDetailMetrics = (result) => {
    const orderedEntries = [];

    const pollutantOrder = [
      'PM2.5',
      'PM10',
      'Ozone',
      'Nitrogen Dioxide',
      'Sulphur Dioxide',
      'Carbon Monoxyde',
      'Dominant Pollutant',
    ];

    const weatherOrder = [
      'Temperature',
      'Relative Humidity',
      'Wind',
      'Atmospheric Pressure',
      'Rain (precipitation)',
      'Dew',
    ];

    const pollutantLookup = new Map(
      (result.pollutants || []).map((item) => [item.label, { value: item.value, level: item.level }]),
    );

    pollutantOrder.forEach((label) => {
      const item = label === 'Dominant Pollutant'
        ? { value: result.dominant || result.dominantpol || '—', level: null }
        : pollutantLookup.get(label);

      if (item && item.value && item.value !== '—') {
        orderedEntries.push({ label, value: item.value, tone: 'cyan', level: item.level || null });
      }
    });

    weatherOrder.forEach((label) => {
      const value =
        label === 'Temperature'
          ? result.temperature
          : label === 'Relative Humidity'
            ? result.humidity || '62%'
            : label === 'Wind'
              ? result.wind
              : label === 'Atmospheric Pressure'
                ? result.pressure
                : label === 'Rain (precipitation)'
                  ? result.rain
                  : result.dew;

      if (value && value !== '—') {
        orderedEntries.push({
          label,
          value,
          tone: 'emerald',
          level: getConditionStatus(label, value),
        });
      }
    });

    orderedEntries.push({
      label: 'Recommendation',
      value: result.recommendation || 'Moderate conditions',
      tone: 'red',
      level: null,
    });

    setDetailMetrics(orderedEntries);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="sticky top-0 z-50 border-b border-slate-800/80 bg-slate-950/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 md:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-cyan-500/15 text-cyan-300 ring-1 ring-cyan-400/25">
              <Wind size={20} />
            </div>
            <div>
              <p className="text-lg font-semibold text-white">AeroSense</p>
              <p className="text-[11px] uppercase tracking-[0.24em] text-slate-400">Kecerdasan Udara</p>
            </div>
          </div>

          <div className="hidden items-center gap-2 md:flex">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleScrollToSection(item.id)}
                className={`rounded-full px-4 py-2 text-sm transition ${
                  activeNav === item.id ? 'bg-cyan-500/15 text-cyan-200 ring-1 ring-cyan-400/25' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleDetectLocation}
            disabled={isLoading}
            className="hidden items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-4 py-2 text-sm font-medium text-cyan-200 transition hover:bg-cyan-500/20 disabled:cursor-not-allowed disabled:opacity-60 md:inline-flex"
          >
            <Navigation size={16} />
            Deteksi lokasi saya
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pb-40 pt-8 md:pb-28 md:px-6 lg:px-8">
        {activeNav === 'overview' ? (
        <section ref={overviewRef} className={`${sectionStyles} grid gap-8 py-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center`}>
          <div>
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 rounded-full border border-cyan-500/20 bg-cyan-500/10 px-3 py-1.5 text-xs font-medium text-cyan-200"
            >
              <Sparkles size={14} />
              Insight kualitas udara real-time
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08 }}
              className="mt-6 max-w-xl text-4xl font-bold tracking-tight text-white md:text-6xl"
            >
              Bernapas lebih nyaman dengan <span className="text-cyan-300">AeroSense</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.14 }}
              className="mt-5 max-w-xl text-base text-slate-300 md:text-lg"
            >
              Pantau kualitas udara secara real-time di Indonesia dan seluruh dunia dengan pencarian kota instan serta deteksi lokasi otomatis.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.2 }}
              className="mt-8"
            >
              <SearchBar
                value={query}
                onChange={setQuery}
                onSearch={handleSearch}
                onDetectLocation={handleDetectLocation}
                loading={isLoading}
              />
            </motion.div>

            {errorMessage ? (
              <div className="mt-4 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                {errorMessage}
              </div>
            ) : null}
          </div>

          {hasSearched ? (
              <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.12 }}
              className="flex justify-center"
            >
              <AqiMeter aqi={aqi} status={status.label} />
            </motion.div>
          ) : null}
        </section>
        ) : null}

        {hasSearched && activeNav === 'overview' ? (
          <>
            <ResultCard
              location={locationSummary}
              aqi={aqi}
              status={status.label}
              statusTone={status.tone}
              recommendation={recommendationText}
              onReset={handleResetSearch}
              onToggleMap={() => setShowMap((prev) => !prev)}
              onShowDetail={() => setShowDetailModal(true)}
              showMap={showMap}
            />

            {showDetailModal ? (
              <div
                className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
                onClick={() => setShowDetailModal(false)}
              >
                <div
                  className="max-h-[86vh] w-full max-w-3xl overflow-y-auto rounded-[2rem] border border-slate-700 bg-[#071d2d] p-4 shadow-[0_18px_60px_rgba(15,23,42,0.65)] md:p-5"
                  onClick={(event) => event.stopPropagation()}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.22em] text-cyan-300">Detail lokasi</p>
                      <h3 className="mt-2 text-2xl font-bold text-white md:text-3xl">{locationSummary}</h3>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowDetailModal(false)}
                      className="rounded-full border border-slate-700 bg-slate-950 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:border-slate-500"
                    >
                      Tutup
                    </button>
                  </div>

                  <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                    {detailEntries.filter((item) => item.label !== 'Air Quality' && item.label !== 'Recommendation').map((item) => {
                      const fieldIcons = {
                        'PM2.5': <Gauge size={14} />,
                        'PM10': <Gauge size={14} />,
                        Ozone: <Sun size={14} />,
                        'Nitrogen Dioxide': <Wind size={14} />,
                        'Sulphur Dioxide': <CloudRain size={14} />,
                        'Carbon Monoxyde': <GaugeCircle size={14} />,
                        Temperature: <Thermometer size={14} />,
                        'Relative Humidity': <Droplets size={14} />,
                        Wind: <Wind size={14} />,
                        'Atmospheric Pressure': <Gauge size={14} />,
                        'Rain (precipitation)': <CloudRain size={14} />,
                        Dew: <Droplets size={14} />,
                      };

                      return (
                        <div key={item.label} className="rounded-[1.2rem] border border-slate-700 bg-slate-900/50 p-3 shadow-inner shadow-slate-950/40">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-600 bg-slate-950 text-cyan-200">
                                {fieldIcons[item.label] || <Activity size={14} />}
                              </span>
                              <p className="text-[9px] uppercase tracking-[0.2em] text-slate-400">{item.label}</p>
                            </div>
                            {metricMeaning[item.label] ? (
                              <button
                                type="button"
                                onClick={() => setActiveInfo(activeInfo === item.label ? null : item.label)}
                                className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-600 bg-slate-950 text-[10px] text-cyan-200 transition hover:border-cyan-400 hover:text-cyan-100"
                                aria-label={`Info ${item.label}`}
                                title={item.label}
                              >
                                <CircleHelp size={12} />
                              </button>
                            ) : null}
                          </div>

                          <p className="mt-3 text-2xl font-bold text-white">{item.value}</p>

                          {item.level ? (
                            <div className="mt-3 flex items-center justify-between gap-2">
                              <span className="text-[8px] uppercase tracking-[0.18em] text-slate-400">Status</span>
                              <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                                item.level === 'Good'
                                  ? 'bg-emerald-500/15 text-emerald-200 ring-1 ring-emerald-400/25'
                                  : item.level === 'Moderate'
                                    ? 'bg-amber-500/15 text-amber-200 ring-1 ring-amber-400/25'
                                    : item.level === 'Unhealthy'
                                      ? 'bg-red-500/15 text-red-200 ring-1 ring-red-400/25'
                                      : 'bg-rose-500/15 text-rose-200 ring-1 ring-rose-400/25'
                              }`}>
                                {item.level}
                              </span>
                            </div>
                          ) : null}

                          {activeInfo === item.label && metricMeaning[item.label] ? (
                            <p className="mt-3 text-xs leading-5 text-slate-300">{metricMeaning[item.label]}</p>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>

                </div>
              </div>
            ) : null}

            {showMap ? (
              <div className="glass-panel mt-6 overflow-hidden rounded-[2rem] border border-slate-800/80 bg-slate-950/70 shadow-[0_18px_60px_rgba(15,23,42,0.45)]">
                <div className="flex flex-col gap-4 border-b border-slate-800 px-4 py-4 sm:px-5 md:flex-row md:items-center md:justify-between">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.22em] text-cyan-300">Detail lokasi</p>
                    <p className="mt-2 text-sm text-slate-200 md:text-base">{location}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-cyan-500/10 px-2.5 py-1 text-[10px] font-medium text-cyan-200 ring-1 ring-cyan-400/30">
                      {locationDetails.area || locationDetails.city || 'Area'}
                    </span>
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${coordinates.latitude},${coordinates.longitude}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center rounded-full border border-slate-700 bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-slate-100 transition hover:border-cyan-500/40 hover:text-cyan-200"
                    >
                      Buka di Google Maps
                    </a>
                  </div>
                </div>

                <div className="grid gap-4 p-4 md:grid-cols-[0.78fr_1.22fr] md:p-5">
                  <div className="space-y-3 rounded-[1.5rem] border border-slate-800 bg-slate-900/60 p-4">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.22em] text-slate-400">Lokasi</p>
                      <p className="mt-2 text-base font-medium text-white">{locationDetails.street || 'Area terdeteksi'}</p>
                    </div>

                    <div className="grid gap-2 text-sm text-slate-300">
                      {locationDetails.area ? (
                        <div className="rounded-2xl border border-slate-800 bg-slate-950/60 px-3 py-2">
                          <span className="text-slate-400">Area:</span> {locationDetails.area}
                        </div>
                      ) : null}
                      {locationDetails.city ? (
                        <div className="rounded-2xl border border-slate-800 bg-slate-950/60 px-3 py-2">
                          <span className="text-slate-400">Kota:</span> {locationDetails.city}
                        </div>
                      ) : null}
                      {locationDetails.province ? (
                        <div className="rounded-2xl border border-slate-800 bg-slate-950/60 px-3 py-2">
                          <span className="text-slate-400">Provinsi:</span> {locationDetails.province}
                        </div>
                      ) : null}
                    </div>
                  </div>

                  <div className="relative overflow-hidden rounded-[1.5rem] border border-slate-800 bg-slate-900 shadow-inner shadow-slate-950/80">
                    <div className="h-[260px] w-full sm:h-[300px] md:h-[340px]">
                      <iframe
                        title="Detail lokasi"
                        src={`https://www.google.com/maps?q=${coordinates.latitude},${coordinates.longitude}&z=13&output=embed&markers=color:0x22d3ee%7C${coordinates.latitude},${coordinates.longitude}`}
                        className="h-full w-full border-0"
                        loading="lazy"
                        allowFullScreen
                        referrerPolicy="no-referrer-when-downgrade"
                      />
                    </div>
                  </div>
                </div>
              </div>
            ) : null}
          </>
        ) : null}
        {activeNav === 'about' ? (
          <section className={`${sectionStyles} mt-8 pb-10`}>
            <div className="mx-auto max-w-xl">
              <div className="rounded-[2rem] border border-slate-800 bg-slate-900/60 p-6 shadow-2xl shadow-slate-950/40 md:p-8">
                <div className="flex items-center justify-center">
                  <div className="flex h-20 w-20 items-center justify-center rounded-full bg-cyan-500/10 text-cyan-300 ring-1 ring-cyan-400/30">
                    <Activity size={34} />
                  </div>
                </div>

                <div className="mt-6 text-center">
                  <p className="text-xs uppercase tracking-[0.28em] text-cyan-300">Tentang</p>
                  <h2 className="mt-3 text-3xl font-bold text-white">HabibFnc</h2>
                  <p className="mt-3 text-sm leading-6 text-slate-300">
                    AeroSense adalah aplikasi dashboard kualitas udara yang dibuat untuk memantau kondisi udara secara cepat, mudah, dan informatif.
                  </p>
                </div>

                <div className="mt-6 space-y-3">
                  <a
                    href="https://github.com/HabibFnc"
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between rounded-2xl border border-slate-700 bg-slate-950/60 px-4 py-3 text-sm text-slate-200 transition hover:border-cyan-500/40 hover:text-cyan-200"
                  >
                    <span className="flex items-center gap-3">
                      <GitBranch size={18} className="text-cyan-300" />
                      GitHub
                    </span>
                    <span className="text-slate-400">HabibFnc</span>
                  </a>

                  <a
                    href="mailto:devdothabib@gmail.com"
                    className="flex items-center justify-between rounded-2xl border border-slate-700 bg-slate-950/60 px-4 py-3 text-sm text-slate-200 transition hover:border-cyan-500/40 hover:text-cyan-200"
                  >
                    <span className="flex items-center gap-3">
                      <Mail size={18} className="text-cyan-300" />
                      Email
                    </span>
                    <span className="text-slate-400">devdothabib@gmail.com</span>
                  </a>
                </div>
              </div>
            </div>
          </section>
        ) : null}
      </main>

      <div className="fixed inset-x-0 bottom-0 z-50 flex justify-center md:hidden">
        <div className="flex w-full items-center justify-center gap-2 border-t border-slate-800 bg-slate-950/95 p-2 backdrop-blur-xl">
          {navItems.map((item) => (
            <NavItem key={item.id} item={item} active={activeNav === item.id} onClick={handleScrollToSection} />
          ))}
        </div>
      </div>

      <footer className="border-t border-slate-800 bg-slate-950/80">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-6 text-sm text-slate-400 md:flex-row md:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-300">
              <Wind size={18} />
            </div>
            <span>AeroSense © {new Date().getFullYear()}</span>
          </div>
          <div className="flex items-center gap-4 text-slate-400">
            <div className="flex items-center gap-2">
              <span>Didukung oleh WAQI</span>
              <ArrowRight size={14} />
            </div>
            <a
              href="https://habibfnc.vercel.app"
              target="_blank"
              rel="noreferrer"
              className="text-cyan-300 transition hover:text-cyan-200"
              title="Kunjungi portofolio HabibFnc"
            >
              HabibFnc
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
