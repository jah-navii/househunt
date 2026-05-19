const KEYS = {
  listings: 'hh_listings',
  settings: 'hh_settings',
};

export function loadListings() {
  try {
    return JSON.parse(localStorage.getItem(KEYS.listings) || '[]');
  } catch { return []; }
}

export function saveListings(listings) {
  localStorage.setItem(KEYS.listings, JSON.stringify(listings));
}

export function loadSettings() {
  try {
    const s = JSON.parse(localStorage.getItem(KEYS.settings) || '{}');
    return {
      yourName: s.yourName || 'You',
      sisName: s.sisName || 'Priya',
      yourOffice: s.yourOffice || '',
      sisOffice: s.sisOffice || '',
      mapsApiKey: s.mapsApiKey || '',
    };
  } catch {
    return { yourName: 'You', sisName: 'Priya', yourOffice: '', sisOffice: '', mapsApiKey: '' };
  }
}

export function saveSettings(settings) {
  localStorage.setItem(KEYS.settings, JSON.stringify(settings));
}

export function genId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}
