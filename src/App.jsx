import { useState, useEffect } from 'react';
import { Home, Plus, Settings, Search } from 'lucide-react';
import { loadListings, saveListings, loadSettings } from './storage';
import ListingCard from './ListingCard';
import ListingModal from './ListingModal';
import SettingsModal from './SettingsModal';
import './index.css';

const FILTERS = ['all', 'new', 'discussing', 'shortlisted', 'rejected'];
const SORTS = [
  { value: 'date_desc', label: 'Newest first' },
  { value: 'rent_asc', label: 'Rent: low → high' },
  { value: 'rent_desc', label: 'Rent: high → low' },
];

export default function App() {
  const [listings, setListings] = useState(loadListings);
  const [settings, setSettings] = useState(loadSettings);
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('date_desc');
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => { saveListings(listings); }, [listings]);

  const updateListing = (updated) => {
    if (updated._editing) {
      setEditTarget({ ...updated, _editing: false });
      return;
    }
    setListings(ls => ls.map(l => l.id === updated.id ? updated : l));
  };

  const saveListing = (listing) => {
    setListings(ls => {
      const idx = ls.findIndex(l => l.id === listing.id);
      if (idx >= 0) { const n = [...ls]; n[idx] = listing; return n; }
      return [listing, ...ls];
    });
    setShowAdd(false);
    setEditTarget(null);
  };

  const deleteListing = (id) => {
    if (confirm('Remove this listing?')) setListings(ls => ls.filter(l => l.id !== id));
  };

  const filtered = listings
    .filter(l => filter === 'all' || l.status === filter)
    .filter(l => !search || l.title.toLowerCase().includes(search.toLowerCase()) || (l.address || '').toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (sort === 'rent_asc') return (a.rent || Infinity) - (b.rent || Infinity);
      if (sort === 'rent_desc') return (b.rent || 0) - (a.rent || 0);
      return new Date(b.addedAt) - new Date(a.addedAt);
    });

  const counts = FILTERS.reduce((acc, f) => {
    acc[f] = f === 'all' ? listings.length : listings.filter(l => l.status === f).length;
    return acc;
  }, {});

  const avgRent = listings.filter(l => l.rent && l.status !== 'rejected').reduce((s, l, _, a) => s + l.rent / a.length, 0);
  const shortlisted = listings.filter(l => l.status === 'shortlisted').length;

  const firstSetup = !settings.yourOffice && !settings.mapsApiKey && listings.length === 0;

  return (
    <div className="app">
      <div className="topbar">
        <div className="topbar-brand">
          <Home size={20} />
          <div>
            <div className="brand-title">HSR Layout hunt</div>
            <div className="brand-sub">{settings.yourName} &amp; {settings.sisName}</div>
          </div>
        </div>
        <div className="topbar-actions">
          <button className="btn btn-ghost" onClick={() => setShowSettings(true)}>
            <Settings size={15} />
          </button>
          <button className="btn btn-primary" onClick={() => setShowAdd(true)}>
            <Plus size={15} /> Add listing
          </button>
        </div>
      </div>

      {firstSetup && (
        <div style={{ background: 'var(--purple-bg)', border: '1px solid #AFA9EC', borderRadius: 10, padding: '14px 18px', marginBottom: 20, fontSize: 14, color: 'var(--purple-text)' }}>
          <strong>Welcome!</strong> Start by going to <button className="btn btn-ghost btn-sm" style={{ color: 'var(--purple-text)', fontWeight: 600 }} onClick={() => setShowSettings(true)}>⚙ Settings</button> to enter your names, office addresses, and Google Maps API key. Then add your first listing!
        </div>
      )}

      {listings.length > 0 && (
        <div className="stats-row">
          <div className="stat-card">
            <div className="stat-label">Total listings</div>
            <div className="stat-val">{listings.length}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Shortlisted</div>
            <div className="stat-val">{shortlisted}</div>
          </div>
          {avgRent > 0 && (
            <div className="stat-card">
              <div className="stat-label">Avg rent</div>
              <div className="stat-val">₹{Math.round(avgRent).toLocaleString('en-IN')}</div>
              <div className="stat-sub">active listings</div>
            </div>
          )}
          <div className="stat-card">
            <div className="stat-label">Discussing</div>
            <div className="stat-val">{counts.discussing}</div>
          </div>
        </div>
      )}

      {listings.length > 0 && (
        <div style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 12 }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text3)' }} />
              <input
                type="text"
                placeholder="Search listings…"
                value={search}
                onChange={e => setSearch(e.target.value)}
                style={{ paddingLeft: 32 }}
              />
            </div>
            <select className="sort-select" value={sort} onChange={e => setSort(e.target.value)}>
              {SORTS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>
          <div className="filters">
            {FILTERS.map(f => (
              <button key={f} className={`pill ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
                {f.charAt(0).toUpperCase() + f.slice(1)} {counts[f] > 0 ? `(${counts[f]})` : ''}
              </button>
            ))}
          </div>
        </div>
      )}

      {filtered.length === 0 && (
        <div className="empty-state">
          <Home size={40} />
          <p style={{ marginBottom: 16, fontSize: 16, color: 'var(--text2)' }}>
            {listings.length === 0 ? 'No listings yet' : 'No listings match this filter'}
          </p>
          {listings.length === 0 && (
            <button className="btn btn-primary" onClick={() => setShowAdd(true)}>
              <Plus size={15} /> Add your first listing
            </button>
          )}
        </div>
      )}

      <div className="listing-list">
        {filtered.map(l => (
          <ListingCard
            key={l.id}
            listing={l}
            settings={settings}
            onUpdate={updateListing}
            onDelete={deleteListing}
          />
        ))}
      </div>

      {(showAdd || editTarget) && (
        <ListingModal
          settings={settings}
          existing={editTarget}
          onClose={() => { setShowAdd(false); setEditTarget(null); }}
          onSave={saveListing}
        />
      )}

      {showSettings && (
        <SettingsModal
          settings={settings}
          onClose={() => setShowSettings(false)}
          onSave={s => { setSettings(s); setShowSettings(false); }}
        />
      )}
    </div>
  );
}
