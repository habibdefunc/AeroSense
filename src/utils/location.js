export const getCurrentLocation = () => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by this browser.'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      },
      (error) => {
        reject(error);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      },
    );
  });
};

export const buildMapLink = ({ latitude, longitude, label }) => {
  const query = `${latitude},${longitude}`;
  return `https://www.google.com/maps?q=${encodeURIComponent(query)}&z=12&output=embed`;
};

export const formatCoordinates = ({ latitude, longitude }) => {
  return `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
};
