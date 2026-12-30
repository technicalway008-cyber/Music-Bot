import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { API_BASE } from './api.js';

export function useSocket(enabled, { onPlayerState, onChannelsUpdate }) {
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!enabled) return;

    const socket = io(API_BASE || undefined, {
      withCredentials: true,
      transports: ['websocket', 'polling'],
    });

    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));
    socket.on('player:state', (state) => onPlayerState?.(state));
    socket.on('channels:update', (channels) => onChannelsUpdate?.(channels));

    return () => {
      socket.disconnect();
    };
  }, [enabled]);

  return { connected };
}
