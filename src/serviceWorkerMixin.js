export default {
  data() {
    return {
      refreshing: false,
    };
  },
  created() {
    // Listen for controller change, which means a new SW took over
    navigator.serviceWorker?.addEventListener('controllerchange', () => {
      if (this.refreshing) return;
      this.refreshing = true;
      window.location.reload(); // No need for `true`, it's deprecated
    });

    // Listen for a custom event when a new service worker is available
    window.addEventListener('swUpdated', this.updateAvailable, { once: true });
    console.log('Service Worker update mixin activated');
  },
  methods: {
    updateAvailable(event) {
      // This gets called when you detect a new SW is available
      this.refreshApp(event.detail?.registration);
    },
    refreshApp(registration = null) {
      // Clear browser cache before reloading
      if ('caches' in window) {
        caches.keys().then((names) => {
          for (const name of names) {
            caches.delete(name);
          }
        });
      }

      const reloadPage = () => {
        setTimeout(() => {
          window.location.reload();
        }, 100); // slight delay to allow cache clearing
      };

      if (!registration) {
        navigator.serviceWorker?.getRegistration().then((reg) => {
          if (reg?.waiting) {
            this._sendSkipWaiting(reg.waiting);
          } else {
            reloadPage();
          }
        });
      } else if (registration.waiting) {
        this._sendSkipWaiting(registration.waiting);
      } else {
        reloadPage();
      }
    },
    _sendSkipWaiting(worker) {
      worker.postMessage({ type: 'SKIP_WAITING' });
    },
  },
};
