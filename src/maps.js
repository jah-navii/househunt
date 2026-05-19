/**
 * Fetches driving distance + duration between two addresses using
 * the Google Maps Distance Matrix API.
 * Returns { distance: "5.2 km", duration: "18 min" } or null on failure.
 */
export async function getDistance(origin, destination, apiKey) {
  if (!apiKey || !origin || !destination) return null;
  try {
    const url = `https://maps.googleapis.com/maps/api/distancematrix/json?origins=${encodeURIComponent(origin)}&destinations=${encodeURIComponent(destination)}&mode=driving&key=${apiKey}`;
    const res = await fetch(url);
    const data = await res.json();
    const el = data?.rows?.[0]?.elements?.[0];
    if (el?.status === 'OK') {
      return {
        distance: el.distance.text,
        duration: el.duration.text,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export async function getDistances(listingAddress, yourOffice, sisOffice, apiKey) {
  const [yours, sis] = await Promise.all([
    getDistance(listingAddress, yourOffice, apiKey),
    getDistance(listingAddress, sisOffice, apiKey),
  ]);
  return { yours, sis };
}
