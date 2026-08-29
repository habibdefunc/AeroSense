const NOMINATIM_BASE_URL = 'https://nominatim.openstreetmap.org';

export const getLocationDetails = async ({ latitude, longitude }) => {
  const response = await fetch(
    `${NOMINATIM_BASE_URL}/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`,
  );

  if (!response.ok) {
    throw new Error('Unable to fetch location details.');
  }

  const data = await response.json();
  const address = data.address ?? {};

  const street = address.road || address.pedestrian || address.path || '';
  const area = address.neighbourhood || address.suburb || address.village || address.hamlet || '';
  const city = address.city || address.town || address.municipality || address.county || '';
  const province = address.state || address.region || '';
  const country = address.country || '';

  const label = [street, area, city, province, country].filter(Boolean).slice(0, 5).join(', ');
  const shortLabel = [area || city, province, country].filter(Boolean).slice(0, 3).join(', ');

  return {
    label,
    shortLabel,
    street,
    area,
    city,
    province,
    country,
  };
};

export const searchPlaceByName = async (query) => {
  const response = await fetch(
    `${NOMINATIM_BASE_URL}/search?format=jsonv2&q=${encodeURIComponent(query)}&limit=1&addressdetails=1`,
  );

  if (!response.ok) {
    throw new Error('Unable to search location.');
  }

  const results = await response.json();
  const firstResult = results[0];

  if (!firstResult) {
    return null;
  }

  const address = firstResult.address ?? {};
  const street = address.road || address.pedestrian || address.path || '';
  const area = address.neighbourhood || address.suburb || address.village || address.hamlet || '';
  const city = address.city || address.town || address.municipality || address.county || '';
  const province = address.state || address.region || '';
  const country = address.country || '';
  const displayName = firstResult.display_name || [street, area, city, province, country].filter(Boolean).join(', ');

  return {
    latitude: Number(firstResult.lat),
    longitude: Number(firstResult.lon),
    displayName,
    details: {
      label: displayName,
      shortLabel: [area || city, province, country].filter(Boolean).slice(0, 3).join(', '),
      street,
      area,
      city,
      province,
      country,
    },
  };
};
