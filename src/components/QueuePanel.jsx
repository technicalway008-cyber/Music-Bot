import { X, Trash2, ArrowUp, ArrowDown, ListMusic } from 'lucide-react';

export function QueuePanel({
  open,
  onClose,
  current,
  queue,
  onRemove,
  onMove,
  onClear,
}) {
  if (!open) return null;

  return (
    <aside className="queue-panel">
      <div className="queue-header">
        <div className="queue-title">
          <ListMusic size={18} />
          <span>Queue</span>
          <span className="queue-badge">{queue.length}</span>
        </div>
        <div className="queue-header-actions">
          {queue.length > 0 && (
            <button className="btn-text-danger" onClick={onClear} title="Clear queue">
              Clear
            </button>
          )}
          <button className="icon-btn" onClick={onClose} title="Close queue">
            <X size={16} />
          </button>
        </div>
      </div>

      <div className="queue-scroll">
        {current && (
          <div className="queue-section">
            <div className="section-label">Now Playing</div>
            <div className="queue-item current">
              <img src={current.thumbnail} alt={current.title} className="queue-thumb" />
              <div className="queue-item-info">
                <span className="queue-item-title">{current.title}</span>
                <span className="queue-item-artist">
                  <span className={`source-dot ${current.source}`} />
                  {current.artist}
                </span>
              </div>
              <span className="queue-dur">{current.durationText}</span>
            </div>
          </div>
        )}

        <div className="queue-section">
          <div className="section-label">Next Up</div>
          {queue.length === 0 ? (
            <div className="queue-empty">Queue is empty. Add tracks from YouTube or Spotify!</div>
          ) : (
            queue.map((track, idx) => (
              <div key={track.uid} className="queue-item">
                <img src={track.thumbnail} alt={track.title} className="queue-thumb" />
                <div className="queue-item-info">
                  <span className="queue-item-title">{track.title}</span>
                  <span className="queue-item-artist">
                    <span className={`source-dot ${track.source}`} />
                    {track.artist}
                    {track.requestedBy?.name ? ` • ${track.requestedBy.name}` : ''}
                  </span>
                </div>
                <div className="queue-item-controls">
                  <button
                    className="icon-btn tiny"
                    disabled={idx === 0}
                    onClick={() => onMove(idx, idx - 1)}
                    title="Move up"
                  >
                    <ArrowUp size={13} />
                  </button>
                  <button
                    className="icon-btn tiny"
                    disabled={idx === queue.length - 1}
                    onClick={() => onMove(idx, idx + 1)}
                    title="Move down"
                  >
                    <ArrowDown size={13} />
                  </button>
                  <button
                    className="icon-btn tiny danger"
                    onClick={() => onRemove(track.uid)}
                    title="Remove from queue"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </aside>
  );
}
