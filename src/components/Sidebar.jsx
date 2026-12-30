import {
  Disc3,
  Volume2,
  Radio,
  LogOut,
  PhoneOff,
  Users,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';

export function Sidebar({
  mode,
  onModeChange,
  guild,
  channels,
  activeChannelId,
  onJoinChannel,
  onLeaveChannel,
  onRefreshChannels,
  user,
  onLogout,
  botReady,
  connected,
}) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon small">
          <Disc3 size={20} />
        </div>
        <div className="brand-text">
          <span className="brand-title">VibeDeck</span>
          <span className="brand-sub">
            <span className={`status-dot ${botReady && connected ? 'online' : 'offline'}`} />
            {guild?.name || (botReady ? 'Connected' : 'Bot Offline')}
          </span>
        </div>
      </div>

      {/* Platform Switcher */}
      <div className="sidebar-section">
        <div className="section-label">Music Source</div>
        <div className="mode-switcher">
          <button
            className={`mode-btn yt ${mode === 'youtube' ? 'active' : ''}`}
            onClick={() => onModeChange('youtube')}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2C0 8.1 0 12 0 12s0 3.9.5 5.8a3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1c.5-1.9.5-5.8.5-5.8s0-3.9-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z" />
            </svg>
            YouTube
          </button>
          <button
            className={`mode-btn sp ${mode === 'spotify' ? 'active' : ''}`}
            onClick={() => onModeChange('spotify')}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
            </svg>
            Spotify
          </button>
        </div>
      </div>

      {/* Voice Channels */}
      <div className="sidebar-section flex-1 overflow-auto">
        <div className="section-label-row">
          <span className="section-label">Voice Channels</span>
          <div className="section-actions">
            <button
              className="icon-btn"
              title="Refresh voice channels"
              onClick={onRefreshChannels}
            >
              <RefreshCw size={13} />
            </button>
            {activeChannelId && (
              <button
                className="icon-btn danger"
                title="Disconnect bot from voice channel"
                onClick={onLeaveChannel}
              >
                <PhoneOff size={13} />
              </button>
            )}
          </div>
        </div>

        <div className="channel-list">
          {channels.length === 0 ? (
            <div className="channel-empty">
              {botReady
                ? 'No voice channels found.'
                : 'Connect your Discord bot to list voice channels.'}
            </div>
          ) : (
            channels.map((ch) => {
              const isActive = ch.id === activeChannelId;
              return (
                <button
                  key={ch.id}
                  className={`channel-item ${isActive ? 'active' : ''}`}
                  onClick={() => onJoinChannel(ch.id)}
                  title={isActive ? 'Bot is in this channel' : `Move bot to ${ch.name}`}
                >
                  <div className="channel-icon">
                    {ch.type === 'stage' ? <Radio size={15} /> : <Volume2 size={15} />}
                  </div>
                  <div className="channel-info">
                    <span className="channel-name">{ch.name}</span>
                    {ch.parentName && (
                      <span className="channel-parent">{ch.parentName}</span>
                    )}
                  </div>
                  <span className="channel-count">
                    <Users size={11} />
                    {ch.memberCount}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Authorized User Footer */}
      <div className="sidebar-user">
        <img src={user.avatar} alt={user.username} className="user-avatar" />
        <div className="user-meta">
          <span className="user-name">{user.globalName || user.username}</span>
          <span className="user-role">
            <ShieldCheck size={11} />
            {user.roles?.[0]?.name || (user.isAdmin ? 'Admin' : 'Authorized')}
          </span>
        </div>
        <button className="icon-btn" title="Sign out" onClick={onLogout}>
          <LogOut size={15} />
        </button>
      </div>
    </aside>
  );
}
