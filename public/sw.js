self.addEventListener("push", (event) => {
  let payload = {};

  try {
    payload = event.data ? event.data.json() : {};
  } catch {
    payload = {
      title: "Daily Poster",
      body: event.data ? event.data.text() : "Your Daily Poster is ready.",
    };
  }

  const title = payload.title || "Daily Poster";
  const options = {
    body: payload.body || "Your Daily Poster is ready.",
    icon: payload.icon || "/sps-logo.png",
    badge: payload.badge || "/sps-logo.png",
    data: {
      url: payload.url || "/",
    },
    tag: payload.tag || "daily-poster",
    renotify: false,
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  event.waitUntil((async () => {
    const target = new URL(
      event.notification.data?.url || "/",
      self.location.origin
    );

    if (target.origin !== self.location.origin) {
      return;
    }

    const windows = await self.clients.matchAll({
      type: "window",
      includeUncontrolled: true,
    });

    for (const client of windows) {
      if ("focus" in client) {
        await client.navigate(target.href);
        return client.focus();
      }
    }

    if (self.clients.openWindow) {
      return self.clients.openWindow(target.href);
    }
  })());
});
