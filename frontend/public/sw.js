self.addEventListener("install", event => {
    self.skipWaiting();
    //After serviceworker install, this event will trigger and forces the new service worker to activate immediately without waiting.
});

self.addEventListener("activate", event => {
    clients.claim();
    //After activate triggered, this makes the active service worker take control of all open tabs/pages immediately without needing a reresh.
});

self.addEventListener("push", event => {
    let data = {title: "Default", body:"Default"};
    if(event.data) data = event.data.json();

    event.waitUntil(
        self.registration.showNotification(data.title,{
            body: data.body,
            icon: "/icon.png"
        })
    );
});