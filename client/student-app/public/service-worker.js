// This file is located at: student-app/public/service-worker.js

self.addEventListener('push', event => {
  const data = event.data.json();
  const options = {
    body: data.body,
    icon: '/logo192.png', // The icon that appears with the notification
    badge: '/logo192.png' // A smaller icon for Android
  };

  event.waitUntil(
    self.registration.showNotification(data.title, options)
  );
});