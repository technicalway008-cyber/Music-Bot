import { useCallback, useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { api } from './api.js';
import { useSocket } from './socket.js';
import { LoginScreen } from './components/LoginScreen.jsx';
import { Sidebar } from './components/Sidebar.jsx';
import { YouTubeView } from './components/YouTubeView.jsx';
import { SpotifyView } from './components/SpotifyView.jsx';
import { QueuePanel } from './components/QueuePanel.jsx';
import { PlayerBar } from './components/PlayerBar.jsx';

const DEFAULT_PLAYER = {
  status: 'idle',
  lastError: null,
  channelId: null,
  channelName: null,
  current: null,
  elapsed: 0,
  queue: [],
  volume: 0.7,
  loopMode: 'off',
  shuffle: false,
  hasPrevious: false,
};

export default function App() {
  const [authLoading, setAuthLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [botReady, setBotReady] = useState(false);
  const [guild, setGuild] = useState(null);
  const [spotifyApiEnabled, setSpotifyApiEnabled] = useState(false);
  const [channels, setChannels] = useState([]);
  const [player, setPlayer] = useState(DEFAULT_PLAYER);

  const [mode, setMode] = useState('youtube'); // 'youtube' | 'spotify'
  const [queueOpen, setQueueOpen] = useState(true);
  const [toast, setToast] = useState(null);

  const [ytResults, setYtResults] = useState([]);
  const [ytLoading, setYtLoading] = useState(false);
  const [spResults, setSpResults] = useState([]);
  const [spLoading, setSpLoading] = useState(false);

  const authError = new URLSearchParams(window.location.search).get('auth_error');

  const showToast = useCallback((message, type = 'info') => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => {
      setToast((prev) => (prev && Date.now() - prev.id >= 2900 ? null : prev));
    }, 3000);
  }, []);

  const isAuthorized = Boolean(user && user.allowed);

  // Check authentication session
  useEffect(() => {
    api
      .me()
      .then((data) => {
        setUser(data.user || null);
        setBotReady(Boolean(data.botReady));
      })
      .catch(() => {
        setUser(null);
      })
      .finally(() => setAuthLoading(false));
  }, []);

  // Load initial dashboard state when authorized
  const loadStatus = useCallback(async () => {
    try {
      const data = await api.status();
      setBotReady(data.botReady);
      setGuild(data.guild);
      setSpotifyApiEnabled(data.spotifyApiEnabled);
      setChannels(data.channels || []);
      setPlayer(data.player || DEFAULT_PLAYER);
    } catch (err) {
      showToast(err.message, 'error');
    }
  }, [showToast]);

  const handleSearch = useCallback(
    async (query, source) => {
      if (source === 'spotify') {
        setSpLoading(true);
      } else {
        setYtLoading(true);
      }
      try {
        const data = await api.search(query, source);
        if (source === 'spotify') {
          setSpResults(data.items || []);
        } else {
          setYtResults(data.items || []);
        }
      } catch (err) {
        showToast(err.message, 'error');
      } finally {
        if (source === 'spotify') {
          setSpLoading(false);
        } else {
          setYtLoading(false);
        }
      }
    },
    [showToast]
  );

  useEffect(() => {
    if (!isAuthorized) return;
    loadStatus();
    handleSearch('trending music videos', 'youtube');
    handleSearch('top hits 2026', 'spotify');
  }, [isAuthorized, loadStatus, handleSearch]);

  // Real-time Socket.IO updates
  const { connected } = useSocket(isAuthorized, {
    onPlayerState: (next) => setPlayer(next),
    onChannelsUpdate: (next) => setChannels(next || []),
  });

  const handleLogout = async () => {
    await api.logout().catch(() => {});
    setUser(null);
    window.history.replaceState({}, '', '/');
  };

  const handleJoinChannel = async (channelId) => {
    try {
      const data = await api.joinChannel(channelId);
      setPlayer(data.player);
      showToast(`Joined ${data.player.channelName}`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleLeaveChannel = async () => {
    try {
      const data = await api.leaveChannel();
      setPlayer(data.player);
      showToast('Disconnected from voice channel', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleRefreshChannels = async () => {
    try {
      const data = await api.channels();
      setChannels(data.channels || []);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handlePlayTrack = async (track, playNow = true) => {
    if (!player.channelId) {
      showToast('Join a voice channel on the left first!', 'error');
      return;
    }
    try {
      const data = await api.play({ track, playNow });
      setPlayer(data.player);
      showToast(
        playNow ? `Playing "${track.title}"` : `Added "${track.title}" to queue`,
        'success'
      );
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleSubmitUrl = async (url, source) => {
    if (!player.channelId) {
      showToast('Join a voice channel on the left first!', 'error');
      return;
    }
    try {
      const data = await api.play({ url, source, playNow: false });
      setPlayer(data.player);
      showToast(
        data.added > 1
          ? `Added ${data.added} tracks to queue!`
          : 'Added link to queue!',
        'success'
      );
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (authLoading) {
    return (
      <div className="boot-screen">
        <Loader2 size={32} className="spin" />
        <span>Loading VibeDeck...</span>
      </div>
    );
  }

  if (!isAuthorized) {
    return <LoginScreen user={user} authError={authError} onLogout={handleLogout} />;
  }

  return (
    <div className={`app-shell theme-${mode}`}>
      <div className="app-body">
        <Sidebar
          mode={mode}
          onModeChange={setMode}
          guild={guild}
          channels={channels}
          activeChannelId={player.channelId}
          onJoinChannel={handleJoinChannel}
          onLeaveChannel={handleLeaveChannel}
          onRefreshChannels={handleRefreshChannels}
          user={user}
          onLogout={handleLogout}
          botReady={botReady}
          connected={connected}
        />

        <main className="main-content">
          {mode === 'youtube' ? (
            <YouTubeView
              results={ytResults}
              loading={ytLoading}
              onSearch={handleSearch}
              onPlayTrack={(t) => handlePlayTrack(t, true)}
              onQueueTrack={(t) => handlePlayTrack(t, false)}
              onSubmitUrl={handleSubmitUrl}
              hasVoiceChannel={Boolean(player.channelId)}
            />
          ) : (
            <SpotifyView
              results={spResults}
              loading={spLoading}
              spotifyApiEnabled={spotifyApiEnabled}
              onSearch={handleSearch}
              onPlayTrack={(t) => handlePlayTrack(t, true)}
              onQueueTrack={(t) => handlePlayTrack(t, false)}
              onSubmitUrl={handleSubmitUrl}
              hasVoiceChannel={Boolean(player.channelId)}
            />
          )}
        </main>

        <QueuePanel
          open={queueOpen}
          onClose={() => setQueueOpen(false)}
          current={player.current}
          queue={player.queue}
          onRemove={(uid) => api.removeQueueItem(uid).then((d) => setPlayer(d.player))}
          onMove={(from, to) =>
            api.moveQueueItem(from, to).then((d) => setPlayer(d.player))
          }
          onClear={() => api.clearQueue().then((d) => setPlayer(d.player))}
        />
      </div>

      <PlayerBar
        player={player}
        queueOpen={queueOpen}
        onToggleQueue={() => setQueueOpen((o) => !o)}
        onTogglePlay={() => api.toggle().then((d) => setPlayer(d.player))}
        onSkip={() => api.skip().then((d) => setPlayer(d.player))}
        onPrevious={() => api.previous().then((d) => setPlayer(d.player))}
        onStop={() => api.stop().then((d) => setPlayer(d.player))}
        onVolumeChange={(v) => api.setVolume(v).then((d) => setPlayer(d.player))}
        onCycleLoop={() => api.cycleLoop().then((d) => setPlayer(d.player))}
        onToggleShuffle={() => api.toggleShuffle().then((d) => setPlayer(d.player))}
      />

      {toast && (
        <div className={`toast toast-${toast.type}`} role="status">
          {toast.message}
        </div>
      )}
    </div>
  );
}
