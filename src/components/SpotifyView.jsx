import { useState } from 'react';
import { Search, Play, Plus, Clock, Link2, Loader2, Sparkles } from 'lucide-react';

const GENRE_CARDS = [
  { label: 'Top Hits', query: 'global top hits 2026', color: '#E13300' },
  { label: 'Chill Vibes', query: 'chill pop playlist', color: '#1E3264' },
  { label: 'Hip-Hop', query: 'hip hop rap essentials', color: '#BA5D07' },
  { label: 'Late Night', query: 'late night synthwave rnb', color: '#503750' },
  { label: 'Workout', query: 'high energy workout phonk', color: '#148A08' },
  { label: 'Lo-Fi Beats', query: 'lofi hip hop study beats', color: '#477D95' },
];

export function SpotifyView({
  results,
  loading,
  spotifyApiEnabled,
  onSearch,
  onPlayTrack,
  onQueueTrack,
  onSubmitUrl,
  hasVoiceChannel,
}) {
  const [query, setQuery] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    if (/^https?:\/\//i.test(trimmed)) {
      onSubmitUrl(trimmed, 'spotify');
      setQuery('');
    } else {
      onSearch(trimmed, 'spotify');
    }
  };

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="platform-view sp-view">
      {/* Spotify-style top header */}
      <header className="sp-header">
        <div className="sp-logo">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="#1DB954">
            <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
          </svg>
          <span>Spotify</span>
        </div>

        <form className="sp-search-form" onSubmit={handleSubmit}>
          <span className="sp-search-icon">
            {/^https?:\/\//i.test(query.trim()) ? <Link2 size={18} /> : <Search size={18} />}
          </span>
          <input
            type="text"
            placeholder="What do you want to play? Search or paste Spotify link..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="submit" className="sp-go-btn">
            {/^https?:\/\//i.test(query.trim()) ? 'Play Link' : 'Search'}
          </button>
        </form>
      </header>

      <div className="sp-hero">
        <div>
          <h2>{greeting}</h2>
          <p className="sp-sub">
            {spotifyApiEnabled ? (
              <>
                <Sparkles size={13} /> Spotify API connected • audio streams cleanly via yt-dlp in
                Discord VC
              </>
            ) : (
              'Paste any Spotify track, album, or playlist link — or search by artist & song'
            )}
          </p>
        </div>
      </div>

      {/* Quick genre tiles */}
      <div className="sp-genres">
        {GENRE_CARDS.map((g) => (
          <button
            key={g.label}
            className="sp-genre-card"
            style={{ background: `linear-gradient(135deg, ${g.color}, #181818)` }}
            onClick={() => onSearch(g.query, 'spotify')}
          >
            <span>{g.label}</span>
            <span className="sp-genre-play">
              <Play size={14} fill="currentColor" />
            </span>
          </button>
        ))}
      </div>

      {!hasVoiceChannel && (
        <div className="vc-hint sp">
          Select a voice channel in the sidebar to start streaming to Discord.
        </div>
      )}

      {/* Track table */}
      {loading ? (
        <div className="loading-state">
          <Loader2 size={28} className="spin sp-spin" />
          <span>Searching Spotify catalog...</span>
        </div>
      ) : results.length > 0 ? (
        <div className="sp-table-wrap">
          <div className="sp-table-header">
            <span>#</span>
            <span>Title</span>
            <span className="col-album">Album</span>
            <span className="col-duration">
              <Clock size={14} />
            </span>
            <span />
          </div>

          <div className="sp-table-body">
            {results.map((track, idx) => (
              <div key={track.id} className="sp-row">
                <div className="sp-row-index">
                  <span className="idx-num">{idx + 1}</span>
                  <button
                    className="idx-play"
                    onClick={() => onPlayTrack(track)}
                    title="Play now"
                  >
                    <Play size={14} fill="currentColor" />
                  </button>
                </div>

                <div className="sp-row-main" onClick={() => onPlayTrack(track)}>
                  <img
                    src={track.thumbnail}
                    alt={track.title}
                    className="sp-cover"
                    loading="lazy"
                  />
                  <div className="sp-row-text">
                    <span className="sp-track-title">{track.title}</span>
                    <span className="sp-track-artist">{track.artist}</span>
                  </div>
                </div>

                <span className="col-album sp-album-text">{track.album || 'Single'}</span>
                <span className="col-duration sp-dur-text">{track.durationText}</span>

                <div className="sp-row-actions">
                  <button
                    className="sp-add-btn"
                    onClick={() => onQueueTrack(track)}
                    title="Add to queue"
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="empty-state">Search for a track or paste a Spotify link above.</div>
      )}
    </div>
  );
}
