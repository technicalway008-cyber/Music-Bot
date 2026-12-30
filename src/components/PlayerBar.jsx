import { useEffect, useState } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  Repeat1,
  Square,
  Volume2,
  VolumeX,
  ListMusic,
  Loader2,
  AlertCircle,
  Radio,
} from 'lucide-react';

function fmtTime(sec = 0) {
  const t = Math.max(0, Math.floor(sec));
  const m = Math.floor(t / 60);
  const s = t % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function PlayerBar({
  player,
  queueOpen,
  onToggleQueue,
  onTogglePlay,
  onSkip,
  onPrevious,
  onStop,
  onVolumeChange,
  onCycleLoop,
  onToggleShuffle,
}) {
  const [localElapsed, setLocalElapsed] = useState(player.elapsed || 0);
  const [muted, setMuted] = useState(false);
  const [prevVol, setPrevVol] = useState(player.volume ?? 0.7);

  useEffect(() => {
    setLocalElapsed(player.elapsed || 0);
  }, [player.elapsed, player.current?.uid, player.status]);

  useEffect(() => {
    if (player.status !== 'playing') return;
    const id = setInterval(() => {
      setLocalElapsed((s) => {
        const dur = player.current?.duration || 0;
        return dur ? Math.min(dur, s + 1) : s + 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [player.status, player.current?.duration]);

  const duration = player.current?.duration || 0;
  const pct = duration > 0 ? Math.min(100, (localElapsed / duration) * 100) : 0;

  const handleMuteToggle = () => {
    if (muted || player.volume === 0) {
      setMuted(false);
      onVolumeChange(prevVol > 0 ? prevVol : 0.7);
    } else {
      setPrevVol(player.volume);
      setMuted(true);
      onVolumeChange(0);
    }
  };

  return (
    <footer className="player-bar">
      {/* Left: Now Playing */}
      <div className="player-left">
        {player.current ? (
          <>
            <img
              src={player.current.thumbnail}
              alt={player.current.title}
              className="player-thumb"
            />
            <div className="player-track-info">
              <span className="player-title" title={player.current.title}>
                {player.current.title}
              </span>
              <span className="player-artist">
                <span className={`source-pill ${player.current.source}`}>
                  {player.current.source === 'spotify' ? 'Spotify' : 'YouTube'}
                </span>
                {player.current.artist}
              </span>
            </div>
          </>
        ) : (
          <div className="player-idle-text">
            <span>Nothing playing</span>
            <span className="muted-tiny">
              {player.channelName ? `Connected to ${player.channelName}` : 'No voice channel'}
            </span>
          </div>
        )}
      </div>

      {/* Center: Transport + Progress */}
      <div className="player-center">
        <div className="player-buttons">
          <button
            className={`ctrl-btn ${player.shuffle ? 'active' : ''}`}
            onClick={onToggleShuffle}
            title="Shuffle"
          >
            <Shuffle size={16} />
          </button>

          <button
            className="ctrl-btn"
            onClick={onPrevious}
            disabled={!player.hasPrevious}
            title="Previous"
          >
            <SkipBack size={18} fill="currentColor" />
          </button>

          <button
            className="ctrl-play"
            onClick={onTogglePlay}
            disabled={!player.current && player.status === 'idle'}
            title={player.status === 'playing' ? 'Pause' : 'Play'}
          >
            {player.status === 'loading' ? (
              <Loader2 size={18} className="spin" />
            ) : player.status === 'playing' ? (
              <Pause size={18} fill="currentColor" />
            ) : (
              <Play size={18} fill="currentColor" />
            )}
          </button>

          <button
            className="ctrl-btn"
            onClick={onSkip}
            disabled={!player.current && player.queue.length === 0}
            title="Skip"
          >
            <SkipForward size={18} fill="currentColor" />
          </button>

          <button
            className={`ctrl-btn ${player.loopMode !== 'off' ? 'active' : ''}`}
            onClick={onCycleLoop}
            title={`Loop: ${player.loopMode}`}
          >
            {player.loopMode === 'track' ? <Repeat1 size={16} /> : <Repeat size={16} />}
          </button>

          <button
            className="ctrl-btn stop"
            onClick={onStop}
            disabled={!player.current && player.queue.length === 0}
            title="Stop & clear queue"
          >
            <Square size={14} fill="currentColor" />
          </button>
        </div>

        <div className="player-progress">
          <span className="time-label">{fmtTime(localElapsed)}</span>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${pct}%` }} />
          </div>
          <span className="time-label">
            {duration > 0 ? fmtTime(duration) : '--:--'}
          </span>
        </div>

        {player.lastError && (
          <div className="player-error-inline" title={player.lastError}>
            <AlertCircle size={12} /> {player.lastError}
          </div>
        )}
      </div>

      {/* Right: VC badge, Queue, Volume */}
      <div className="player-right">
        {player.channelName && (
          <div className="vc-pill" title={`Playing in ${player.channelName}`}>
            <Radio size={12} />
            <span>{player.channelName}</span>
          </div>
        )}

        <button
          className={`ctrl-btn queue-btn ${queueOpen ? 'active' : ''}`}
          onClick={onToggleQueue}
          title="Toggle queue"
        >
          <ListMusic size={18} />
          {player.queue.length > 0 && (
            <span className="queue-count-dot">{player.queue.length}</span>
          )}
        </button>

        <div className="volume-wrap">
          <button className="ctrl-btn" onClick={handleMuteToggle} title="Mute / Unmute">
            {player.volume === 0 ? <VolumeX size={17} /> : <Volume2 size={17} />}
          </button>
          <input
            type="range"
            min="0"
            max="1.5"
            step="0.05"
            value={player.volume ?? 0.7}
            onChange={(e) => {
              setMuted(false);
              onVolumeChange(Number(e.target.value));
            }}
            className="volume-slider"
          />
        </div>
      </div>
    </footer>
  );
}
