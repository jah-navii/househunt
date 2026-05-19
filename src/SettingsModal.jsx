import { useState } from 'react';
import { X } from 'lucide-react';
import { saveSettings } from './storage';

export default function SettingsModal({ settings, onClose, onSave }) {
  const [form, setForm] = useState({ ...settings });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSave = () => {
    saveSettings(form);
    onSave(form);
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <h2 className="modal-title" style={{ margin: 0 }}>Settings</h2>
          <button className="btn btn-ghost" onClick={onClose}><X size={16} /></button>
        </div>

        <div className="settings-section">
          <div className="settings-title">People</div>
          <div className="form-grid">
            <div className="form-group">
              <label>Your name</label>
              <input type="text" value={form.yourName} onChange={e => set('yourName', e.target.value)} />
            </div>
            <div className="form-group">
              <label>Sister's name</label>
              <input type="text" value={form.sisName} onChange={e => set('sisName', e.target.value)} />
            </div>
          </div>
        </div>

        <div className="settings-section">
          <div className="settings-title">Office addresses</div>
          <p style={{ fontSize: 13, color: 'var(--text3)', marginBottom: 12 }}>
            Used to calculate commute distance for each listing. Enter full addresses including city.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div className="form-group">
              <label>Your office</label>
              <input type="text" placeholder="e.g. Prestige Tech Park, Marathahalli, Bangalore" value={form.yourOffice} onChange={e => set('yourOffice', e.target.value)} />
            </div>
            <div className="form-group">
              <label>{form.sisName}'s office</label>
              <input type="text" placeholder="e.g. Embassy Tech Village, Outer Ring Road, Bangalore" value={form.sisOffice} onChange={e => set('sisOffice', e.target.value)} />
            </div>
          </div>
        </div>

        <div className="settings-section">
          <div className="settings-title">Google Maps API</div>
          <p style={{ fontSize: 13, color: 'var(--text3)', marginBottom: 12 }}>
            Get a free key from{' '}
            <a href="https://console.cloud.google.com/apis/library/distance-matrix-backend.googleapis.com" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--purple-text)' }}>
              Google Cloud Console
            </a>
            {' '}— enable the Distance Matrix API. Free tier covers thousands of requests per month.
          </p>
          <div className="form-group">
            <label>API key</label>
            <input type="text" placeholder="AIza…" value={form.mapsApiKey} onChange={e => set('mapsApiKey', e.target.value)} />
          </div>
        </div>

        <div className="form-actions">
          <button className="btn" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave}>Save settings</button>
        </div>
      </div>
    </div>
  );
}
