import { useEffect, useRef } from 'react';

const WS_URL = 'ws://localhost:8080';

export type SyncMessageType = 'chores' | 'members';

interface SyncMessage {
  type: SyncMessageType;
  payload: unknown;
}

type Listener = (payload: unknown) => void;

// ── Singleton connection shared across all consumers ──

const listeners = new Map<SyncMessageType, Set<Listener>>();
let socket: WebSocket | null = null;
let reconnectTimer: ReturnType<typeof setTimeout> | undefined;
let refCount = 0;

function handleMessage(event: MessageEvent) {
  try {
    const msg = JSON.parse(event.data as string) as SyncMessage;
    if (!msg.type || !msg.payload) return;
    const subs = listeners.get(msg.type);
    if (subs) {
      for (const cb of subs) cb(msg.payload);
    }
  } catch {
    // Ignore malformed messages
  }
}

function connect() {
  socket = new WebSocket(WS_URL);
  socket.addEventListener('message', handleMessage);
  socket.addEventListener('close', () => {
    // Only reconnect if there are still active consumers
    if (refCount > 0) {
      reconnectTimer = setTimeout(connect, 3000);
    }
  });
  // onerror is always followed by onclose, so reconnect fires there
}

function acquire() {
  refCount++;
  if (refCount === 1) connect();
}

function release() {
  refCount--;
  if (refCount === 0) {
    clearTimeout(reconnectTimer);
    if (socket) {
      socket.removeEventListener('message', handleMessage);
      socket.onclose = null; // prevent reconnect on intentional teardown
      socket.close();
      socket = null;
    }
  }
}

function subscribe(type: SyncMessageType, cb: Listener) {
  let set = listeners.get(type);
  if (!set) {
    set = new Set();
    listeners.set(type, set);
  }
  set.add(cb);
  return () => {
    set!.delete(cb);
  };
}

// ── Public API ──

/**
 * Send a typed sync message to all other connected clients.
 */
export function sendSyncMessage(type: SyncMessageType, payload: unknown): void {
  if (socket?.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify({ type, payload }));
  }
}

/**
 * Hook that subscribes to a specific message type over the shared WebSocket.
 * The connection is reference-counted: it opens when the first consumer mounts
 * and closes when the last one unmounts.
 */
export function useWebSocket(type: SyncMessageType, onMessage: (payload: unknown) => void): void {
  const cbRef = useRef(onMessage);
  useEffect(() => {
    cbRef.current = onMessage;
  });

  useEffect(() => {
    acquire();
    const unsubscribe = subscribe(type, (payload) => cbRef.current(payload));
    return () => {
      unsubscribe();
      release();
    };
  }, [type]);
}
