// This is the line you're asking about.
// Replace the placeholder with the actual Public Key from your terminal.
const VAPID_PUBLIC_KEY = 'BPKhUykm7-R7i7CNmapaV1800qFRH1aJaj__I0C7ZZCz_lO90FFcwt-yHNzD2pZIaifjH4laWhJZDlCJRTxCRaQ';

/**
 * Converts a VAPID key string to a Uint8Array.
 */
function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

/**
 * Registers the service worker and subscribes the user to push notifications.
 */
export async function subscribeUserToPush() {
  try {
    // Register the service worker
    const registration = await navigator.serviceWorker.register('/service-worker.js');
    
    // Subscribe to the push manager
    const subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
    });

    // Send the subscription object to your backend to save it
    const token = localStorage.getItem('token');
    await fetch('http://localhost:5000/api/notifications/subscribe', {
      method: 'POST',
      body: JSON.stringify(subscription),
      headers: {
        'Content-Type': 'application/json',
        'x-auth-token': token,
      },
    });

    alert('You have successfully subscribed to notifications!');
  } catch (error) {
    console.error('Failed to subscribe the user: ', error);
    alert('Failed to subscribe to notifications. Please ensure you grant permission.');
  }
}