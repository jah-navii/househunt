import { useState } from 'react';
import { ExternalLink, MapPin, MessageCircle, Heart, X, Edit2, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { genId } from './storage';

const STATUS_LABELS = { new: 'New', discussing: 'Discussing', shortlisted: 'Shortlisted', rejected: 'Rejected' };

function timeSince(iso) {
  const secs = Math.floor((Date.now() - new Date(iso)) / 1000);
  if (secs < 60) return 'just now';
  if (secs < 3600) return `${Math.floor(secs / 60)}m ago`;
  if (secs < 86400) return `${Math.floor(secs / 3600)}h ago`;
  return `${Math.floor(secs / 86400)}d ago`;
}

function getHostname(url) {
  try { return new URL(url).hostname.replace('www.', ''); }
  catch { return ''; }
}

export default function ListingCard({ listing, settings, onUpdate, onDelete }) {
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [commenter, setCommenter] = useState(settings.yourName);

  const setStatus = (status) => onUpdate({ ...listing, status });

  const addComment = () => {
    if (!commentText.trim()) return;
    const comment = {
      id: genId(),
      author: commenter,
      text: commentText.trim(),
      at: new Date().toISOString(),
    };
    onUpdate({ ...listing, comments: [...(listing.comments || []), comment] });
    setCommentText('');
  };

  const formatRent = (r) => r ? `₹${Number(r).toLocaleString('en-IN')}` : '—';

  const statusClass = `badge badge-${listing.status}`;
  const cardClass = `listing-card ${listing.status === 'shortlisted' ? 'shortlisted' : ''} ${listing.status === 'rejected' ? 'rejected' : ''}`;

  return (
    <div className={cardClass}>
      <div className="card-header">
        <div>
          <div className="card-title">{listing.title}</div>
          <div className="card-meta-source">
            {listing.url && <a href={listing.url} target="_blank" rel="noopener noreferrer" style={{ color: 'inherit', display: 'flex', alignItems: 'center', gap: 3 }}>
              <ExternalLink size={11} /> {getHostname(listing.url) || 'Link'}
            </a>}
            <span style={{ marginLeft: listing.url ? 6 : 0 }}>
              Added by {listing.addedBy} · {timeSince(listing.addedAt)}
            </span>
          </div>
        </div>
        <div className="card-header-right">
          <span className={statusClass}>{STATUS_LABELS[listing.status]}</span>
          <button className="btn btn-ghost btn-sm" onClick={() => onUpdate({ ...listing, _editing: true })} title="Edit">
            <Edit2 size={13} />
          </button>
        </div>
      </div>

      <div className="meta-grid">
        <div className="meta-cell">
          <div className="meta-cell-label">Rent / mo</div>
          <div className="meta-cell-val">{formatRent(listing.rent)}</div>
        </div>
        <div className="meta-cell">
          <div className="meta-cell-label">Deposit</div>
          <div className="meta-cell-val">{listing.deposit || '—'}</div>
        </div>
        <div className="meta-cell">
          <div className="meta-cell-label">Brokerage</div>
          <div className="meta-cell-val">{listing.brokerage || '—'}</div>
        </div>
        <div className="meta-cell">
          <div className="meta-cell-label">Furnishing</div>
          <div className="meta-cell-val" style={{ fontSize: 12 }}>{listing.furnishing || '—'}</div>
        </div>
      </div>

      {(listing.distYours || listing.distSis) && (
        <div className="dist-row">
          {listing.distYours && (
            <div className="dist-chip">
              <MapPin size={12} />
              <strong>{settings.yourName}:</strong> {listing.distYours.distance} · {listing.distYours.duration}
            </div>
          )}
          {listing.distSis && (
            <div className="dist-chip">
              <MapPin size={12} />
              <strong>{settings.sisName}:</strong> {listing.distSis.distance} · {listing.distSis.duration}
            </div>
          )}
        </div>
      )}

      {listing.notes && (
        <p style={{ fontSize: 13, color: 'var(--text2)', margin: '0 0 10px', padding: '8px 10px', background: 'var(--surface2)', borderRadius: 6 }}>
          {listing.notes}
        </p>
      )}

      <div className="card-actions">
        {listing.url && (
          <a href={listing.url} target="_blank" rel="noopener noreferrer" className="btn btn-sm">
            <ExternalLink size={13} /> Open listing
          </a>
        )}
        <button className="btn btn-sm" onClick={() => { setShowComments(v => !v); }}>
          <MessageCircle size={13} />
          {listing.comments?.length ? `${listing.comments.length} comment${listing.comments.length > 1 ? 's' : ''}` : 'Comment'}
          {showComments ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
        </button>
        {listing.status !== 'shortlisted' && (
          <button className="btn btn-sm" onClick={() => setStatus('shortlisted')} style={{ color: 'var(--green)' }}>
            <Heart size={13} /> Shortlist
          </button>
        )}
        {listing.status !== 'discussing' && listing.status !== 'rejected' && (
          <button className="btn btn-sm" onClick={() => setStatus('discussing')}>
            Discussing
          </button>
        )}
        {listing.status !== 'rejected' && (
          <button className="btn btn-sm btn-danger" onClick={() => setStatus('rejected')}>
            <X size={13} /> Reject
          </button>
        )}
        <button className="btn btn-sm btn-danger" style={{ marginLeft: 'auto' }} onClick={() => onDelete(listing.id)}>
          <Trash2 size={13} />
        </button>
      </div>

      {showComments && (
        <div className="comments-section">
          {listing.comments?.length > 0 && (
            <div className="comments-list">
              {listing.comments.map(c => (
                <div key={c.id} className="comment-row">
                  <div className={`avatar ${c.author === settings.yourName ? 'av-you' : 'av-sis'}`}>
                    {c.author.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="comment-inner">
                    <div className="comment-who">{c.author} · {timeSince(c.at)}</div>
                    <div className="comment-text">{c.text}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
          <div className="comment-input-row">
            <select
              className="comment-as"
              value={commenter}
              onChange={e => setCommenter(e.target.value)}
            >
              <option>{settings.yourName}</option>
              <option>{settings.sisName}</option>
            </select>
            <input
              className="comment-input"
              placeholder="Add a comment…"
              value={commentText}
              onChange={e => setCommentText(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addComment()}
            />
            <button className="btn btn-sm btn-primary" onClick={addComment}>Post</button>
          </div>
        </div>
      )}
    </div>
  );
}
