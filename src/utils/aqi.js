export const getAqiStatus = (aqi) => {
  if (aqi <= 50) return { label: 'Baik', tone: 'emerald', accent: 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/30' };
  if (aqi <= 100) return { label: 'Sedang', tone: 'amber', accent: 'bg-amber-500/15 text-amber-300 ring-1 ring-amber-400/30' };
  if (aqi <= 150) return { label: 'Tidak sehat untuk kelompok sensitif', tone: 'orange', accent: 'bg-orange-500/15 text-orange-300 ring-1 ring-orange-400/30' };
  if (aqi <= 200) return { label: 'Tidak sehat', tone: 'red', accent: 'bg-red-500/15 text-red-300 ring-1 ring-red-400/30' };
  return { label: 'Sangat tidak sehat', tone: 'rose', accent: 'bg-rose-500/15 text-rose-300 ring-1 ring-rose-400/30' };
};

export const getAqiColor = (aqi) => {
  if (aqi <= 50) return '#34d399';
  if (aqi <= 100) return '#fbbf24';
  if (aqi <= 150) return '#f97316';
  if (aqi <= 200) return '#ef4444';
  return '#fb7185';
};

export const formatLocationLabel = (location = '') => {
  if (!location) return 'Current Location';
  return location.replace(/\s+/g, ' ').trim();
};
