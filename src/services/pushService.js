import api from './api.js';

/** Convert a base64url VAPID key into the Uint8Array PushManager expects. */
export function urlBase64ToUint8Array(base64String) {
  if (!base64String) return new Uint8Array();
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(base64);
  return Uint8Array.from(raw, (char) => char.charCodeAt(0));
}

export const pushService = {
  isSupported() {
    return typeof window !== 'undefined' && 'Notification' in window && 'serviceWorker' in navigator && 'PushManager' in window;
  },

  permission() {
    return typeof Notification !== 'undefined' ? Notification.permission : 'denied';
  },

  /** Register the SW, ask permission, and store the browser endpoint on the backend. */
  async enable(matchId = 'demo') {
    if (!this.isSupported()) return { status: 'unsupported' };
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') return { status: 'denied' };

    const registration = await navigator.serviceWorker.ready;
    const { data } = await api.get('/api/push/vapid-public-key');
    if (!data?.publicKey) throw new Error('Push public key unavailable');

    const existing = await registration.pushManager.getSubscription();
    const subscription =
      existing ||
      (await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(data.publicKey),
      }));

    await api.post('/api/push/subscribe', { subscription, matchId });
    return { status: 'subscribed', endpoint: subscription.endpoint };
  },

  async disable() {
    if (!this.isSupported()) return { status: 'unsupported' };
    const registration = await navigator.serviceWorker.getRegistration();
    const subscription = await registration?.pushManager?.getSubscription();
    if (subscription) {
      await api.delete('/api/push/subscribe', { data: { endpoint: subscription.endpoint } }).catch(() => {});
      await subscription.unsubscribe().catch(() => {});
    }
    return { status: 'idle' };
  },
};
