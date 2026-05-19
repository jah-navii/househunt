import { useState } from 'react';
import { X } from 'lucide-react';
import { genId } from './storage';
import { getDistances } from './maps';

const FURNISHING_OPTIONS = ['Fully furnished', 'Semi furnished', 'Unfurnished'];
const STATUS_OPTIONS = ['new', 'discussing', 'shortlisted', 'rejected'];

export default function ListingModal({ onClose, onSave, settings, existing }) {
  const editing = !!existing;
  const [form, setForm] = useState({
    url: existing?.url || '',
    title: existing?.title || '',
    address: existing?.address || '',
    rent: existing?.rent || '',
    deposit: existing?.deposit || '',
    brokerage: existing?.brokerage || '',
    bhk: existing?.bhk || '',
    furnishing: existing?.furnishing || 'Semi furnished',
    status: existing?.status || 'new',
    notes: existing?.notes || '',
  });
  const [loading, setLoading] = useState(false);
  const [distLoading, setDistLoading] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleFetchDistances = async () => {
    if (!form.address) return alert('Enter the listing address first.');
    if (!settings.mapsApiKey) return alert('Add your Google Maps API key in Settings first.');
    if (!settings.yourOffice && !settings.sisOffice) return alert('Add office addresses in Settings first.');
    setDistLoading(true);
    const d = await getDistances(form.address, settings.yourOffice, settings.sisOffice, settings.mapsApiKey);
    setDistLoading(false);
    setForm(f => ({ ...f, _distYours: d.yours, _distSis: d.sis }));
  };

  const handleSubmit = async () => {
    if (!form.title) return alert('Please enter a title for the listing.');
    setLoading(true);
    let distYours = form._distYours || existing?.distYours || null;
    let distSis = form._distSis || existing?.distSis || null;

    if (form.address && settings.mapsApiKey && !distYours && !distSis) {
      const d = await getDistances(form.address, settings.yourOffice, settings.sisOffice, settings.mapsApiKey);
      distYours = d.yours;
      distSis = d.sis;
    }

    const listing = {
      id: existing?.id || genId(),
      url: form.url,
      title: form.title,
      address: form.address,
      rent: form.rent ? Number(form.rent) : null,
      deposit: form.deposit,
      brokerage: form.brokerage,
      bhk: form.bhk,
      furnishing: form.furnishing,
      status: form.status,
      notes: form.notes,
      distYours,
      distSis,
      comments: existing?.comments || [],
      addedAt: existing?.addedAt || new Date().toISOString(),
      addedBy: existing?.addedBy || settings.yourName,
    };
    setLoading(false);
    onSave(listing);
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <h2 className="modal-title" style={{ margin: 0 }}>{editing ? 'Edit listing' : 'Add listing'}</h2>
          <button className="btn btn-ghost" onClick={onClose}><X size={16} /></button>
        </div>

        <div className="form-grid">
          <div className="form-group full">
            <label>Listing URL</label>
            <input type="url" placeholder="https://nobroker.in/property/…" value={form.url} onChange={e => set('url', e.target.value)} />
          </div>
          <div className="form-group full">
            <label>Title *</label>
            <input type="text" placeholder="e.g. 2 BHK Sector 2, HSR Layout" value={form.title} onChange={e => set('title', e.target.value)} />
          </div>
          <div className="form-group full">
            <label>Full address (for distance calculation)</label>
            <div style={{ display: 'flex', gap: 8 }}>
              <input type="text" placeholder="e.g. 27th Main, Sector 2, HSR Layout, Bangalore" value={form.address} onChange={e => set('address', e.target.value)} style={{ flex: 1 }} />
              <button className="btn btn-sm" onClick={handleFetchDistances} disabled={distLoading}>
                {distLoading ? 'Loading…' : '📍 Get distances'}
              </button>
            </div>
            {(form._distYours || form._distSis || existing?.distYours || existing?.distSis) && (
              <div style={{ display: 'flex', gap: 8, marginTop: 6, flexWrap: 'wrap' }}>
                {(form._distYours || existing?.distYours) && (
                  <span style={{ fontSize: 12, background: 'var(--surface2)', padding: '4px 8px', borderRadius: 6, color: 'var(--text2)' }}>
                    {settings.yourName}: {(form._distYours || existing?.distYours)?.distance} · {(form._distYours || existing?.distYours)?.duration}
                  </span>
                )}
                {(form._distSis || existing?.distSis) && (
                  <span style={{ fontSize: 12, background: 'var(--surface2)', padding: '4px 8px', borderRadius: 6, color: 'var(--text2)' }}>
                    {settings.sisName}: {(form._distSis || existing?.distSis)?.distance} · {(form._distSis || existing?.distSis)?.duration}
                  </span>
                )}
              </div>
            )}
          </div>
          <div className="form-group">
            <label>Monthly rent (₹)</label>
            <input type="number" placeholder="25000" value={form.rent} onChange={e => set('rent', e.target.value)} />
          </div>
          <div className="form-group">
            <label>Deposit / Advance</label>
            <input type="text" placeholder="e.g. 1.5L or 6 months" value={form.deposit} onChange={e => set('deposit', e.target.value)} />
          </div>
          <div className="form-group">
            <label>Brokerage</label>
            <input type="text" placeholder="e.g. None or 1 month rent" value={form.brokerage} onChange={e => set('brokerage', e.target.value)} />
          </div>
          <div className="form-group">
            <label>BHK / Type</label>
            <input type="text" placeholder="e.g. 2 BHK" value={form.bhk} onChange={e => set('bhk', e.target.value)} />
          </div>
          <div className="form-group">
            <label>Furnishing</label>
            <select value={form.furnishing} onChange={e => set('furnishing', e.target.value)}>
              {FURNISHING_OPTIONS.map(o => <option key={o}>{o}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Status</label>
            <select value={form.status} onChange={e => set('status', e.target.value)}>
              {STATUS_OPTIONS.map(o => <option key={o} value={o}>{o.charAt(0).toUpperCase() + o.slice(1)}</option>)}
            </select>
          </div>
          <div className="form-group full">
            <label>Notes</label>
            <textarea placeholder="Anything else worth noting…" value={form.notes} onChange={e => set('notes', e.target.value)} />
          </div>
        </div>

        <div className="form-actions">
          <button className="btn" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
            {loading ? 'Saving…' : editing ? 'Save changes' : 'Add listing'}
          </button>
        </div>
      </div>
    </div>
  );
}
