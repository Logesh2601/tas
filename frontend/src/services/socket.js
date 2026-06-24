import { io } from 'socket.io-client';

// Connect to the same origin — works in both dev and production
const SOCKET_URL = window.location.origin;

const socket = io(SOCKET_URL, {
  autoConnect: true,
  reconnection: true,
  reconnectionDelay: 1000,
  reconnectionAttempts: 5
});

export default socket;
