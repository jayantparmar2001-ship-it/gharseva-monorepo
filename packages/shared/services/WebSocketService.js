import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { Platform } from 'react-native';
import { BASE_URL } from '../config/env';

// Polyfill for React Native to support STOMP string encoding (Web already has TextEncoder)
if (Platform.OS !== 'web') {
  require('text-encoding');
}

class WebSocketService {
  constructor() {
    this.stompClient = null;
    this.isConnected = false;
    this.onConnectedCallbacks = [];
  }

  connect(onConnected, onError) {
    if (this.isConnected && this.stompClient?.connected) {
      if (onConnected) onConnected();
      return;
    }

    if (onConnected) {
      this.onConnectedCallbacks.push(onConnected);
    }

    // Avoid recreating client if an activation attempt is already in flight
    if (this.stompClient?.active) {
      return;
    }

    const socketUrl = `${BASE_URL}/ws`;

    this.stompClient = new Client({
      // Create a fresh SockJS instance on every connect / reconnect attempt
      webSocketFactory: () => new SockJS(socketUrl),
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
      debug: __DEV__ ? (str) => console.log('STOMP:', str) : () => {},
    });

    this.stompClient.onConnect = () => {
      this.isConnected = true;
      const callbacks = [...this.onConnectedCallbacks];
      this.onConnectedCallbacks = [];
      callbacks.forEach((cb) => {
        try {
          cb();
        } catch (err) {
          console.error('WebSocket onConnect callback error:', err);
        }
      });
    };

    this.stompClient.onDisconnect = () => {
      this.isConnected = false;
    };

    this.stompClient.onWebSocketClose = () => {
      this.isConnected = false;
    };

    this.stompClient.onStompError = (frame) => {
      this.isConnected = false;
      console.error('Broker reported error:', frame?.headers?.message);
      if (onError) onError(frame);
    };

    this.stompClient.activate();
  }

  disconnect() {
    this.isConnected = false;
    this.onConnectedCallbacks = [];
    if (this.stompClient !== null) {
      const client = this.stompClient;
      this.stompClient = null;
      client.deactivate();
    }
  }

  subscribeToLocation(bookingId, callback) {
    if (!this.isConnected || !this.stompClient?.connected) return null;
    return this.stompClient.subscribe(`/topic/booking/${bookingId}`, (message) => {
      if (!message.body) return;
      try {
        callback(JSON.parse(message.body));
      } catch (err) {
        console.error('Failed to parse WebSocket location frame:', err);
      }
    });
  }

  publishLocation(bookingId, providerId, latitude, longitude, heading = 0) {
    if (!this.isConnected || !this.stompClient?.connected) return;
    this.stompClient.publish({
      destination: '/app/location.update',
      body: JSON.stringify({ bookingId, providerId, latitude, longitude, heading }),
    });
  }
}

const webSocketService = new WebSocketService();
export default webSocketService;
