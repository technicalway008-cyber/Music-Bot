import { useState } from 'react';
import { Search, Play, ListPlus, Link2, Loader2 } from 'lucide-react';

const QUICK_TAGS = ['All', 'Music', 'Lo-Fi', 'Phonk', 'Gaming', 'Pop Hits', 'Hip-Hop', 'Live'];

function formatViews(views) {
  if (!views) return '';
  if (views >= 1_000_000) return `${(views / 1_000_000).toFixed(1)}M views`;
  if (views >= 1_000) return `${(views / 1_000).toFixed(1)}K views`;
  return `${views} views`;
}

export function YouTubeView({
  results,
  loading,
  onSearch,
  onPlayTrack,
  onQueueTrack,
  onSubmitUrl,
  hasVoiceChannel,
}) {
  const [query, setQuery] = useState('');
  const [activeTag, setActiveTag] = useState('All');

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    if (/^https?:\/\//i.test(trimmed)) {
      onSubmitUrl(trimmed, 'youtube');
      setQuery('');
    } else {
      onSearch(trimmed, 'youtube');
    }
  };

  const handleTag = (tag) => {
    setActiveTag(tag);
    if (tag === 'All') {
      onSearch('trending music videos', 'youtube');
    } else {
      onSearch(`${tag} music`, 'youtube');
    }
  };

  return (
    <div className="platform-view yt-view">
      {/* YouTube-style top search bar */}
      <header className="yt-header">
        <div className="yt-logo">
          <svg width="26" height="18" viewBox="0 0 28 20" fill="none">
            <rect width="28" height="20" rx="5" fill="#FF0000" />
            <path d="M11.2 14.3V5.7L18.6 10L11.2 14.3Z" fill="white" />
          </svg>
          <span>YouTube</span>
        </div>

        <form className="yt-search-form" onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Search YouTube or paste a video link..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="submit" className="yt-search-btn" title="Search or play URL">
            {/^https?:\/\//i.test(query.trim()) ? <Link2 size={18} /> : <Search size={18} />}
          </button>
        </form>
      </header>

      {/* Chip bar */}
      <div className="yt-chips">
        {QUICK_TAGS.map((tag) => (
          <button
            key={tag}
            className={`yt-chip ${activeTag === tag ? 'active' : ''}`}
            onClick={() => handleTag(tag)}
          >
            {tag}
          </button>
        ))}
      </div>

      {!hasVoiceChannel && (
        <div className="vc-hint">
          Pick a voice channel on the left so the bot knows where to play.
        </div>
      )}

      {/* Video grid */}
      {loading ? (
        <div className="loading-state">
          <Loader2 size={28} className="spin" />
          <span>Searching YouTube...</span>
        </div>
      ) : (
        <div className="yt-grid">
          {results.map((video) => (
            <div key={video.id} className="yt-card">
              <div className="yt-thumb-wrap" onClick={() => onPlayTrack(video)}>
                <img src={video.thumbnail} alt={video.title} loading="lazy" />
                <span className="yt-duration">{video.durationText}</span>
                <div className="yt-thumb-overlay">
                  <div className="yt-play-circle">
                    <Play size={22} fill="currentColor" />
                  </div>
                </div>
              </div>

              <div className="yt-card-body">
                <h3 className="yt-title" title={video.title} onClick={() => onPlayTrack(video)}>
                  {video.title}
                </h3>
                <div className="yt-meta">
                  <span>{video.artist}</span>
                  <span>
                    {[formatViews(video.views), video.ago].filter(Boolean).join(' • ')}
                  </span>
                </div>
                <div className="yt-card-actions">
                  <button
                    className="btn-yt-play"
                    onClick={() => onPlayTrack(video)}
                    title="Play immediately in VC"
                  >
                    <Play size={13} fill="currentColor" /> Play
                  </button>
                  <button
                    className="btn-yt-queue"
                    onClick={() => onQueueTrack(video)}
                    title="Add to queue"
                  >
                    <ListPlus size={14} /> Queue
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
