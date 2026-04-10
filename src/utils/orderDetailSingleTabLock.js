/**
 * Provides exclusive single-tab access to an OrderDetail view.
 *
 * Primary mechanism: Web Locks API (navigator.locks).
 * The lock is held as long as the component is mounted; releasing it frees
 * the key for other tabs.
 *
 * Fallback (BroadcastChannel): used when Web Locks is unavailable.
 * Protocol:
 *   1. Each instance generates a random tabId and registers a channel listener.
 *   2. It broadcasts PING { orderKey, tabId }.
 *   3. Any other tab already holding that orderKey replies OCCUPIED { orderKey, tabId }.
 *   4. After a 200 ms window, if an OCCUPIED message was received from a different
 *      tabId, the *lexicographically greater* tabId is considered the duplicate
 *      (so exactly one tab remains primary on simultaneous start).
 *   5. The primary tab responds to future PINGs with OCCUPIED to block late arrivals.
 *
 * Usage:
 *   const { primary, release, watchForRelease } = await acquireOrderDetailTabLock(orderKey);
 *   if (!primary) {
 *     // show duplicate-tab modal, skip data load
 *     const cancelWatch = watchForRelease((newRelease) => {
 *       // primary tab closed — we are now primary; dismiss modal & load data
 *     });
 *   }
 *   // on component destroy:
 *   release();          // if primary
 *   cancelWatch?.();    // if was blocked — stops the polling
 */

const CHANNEL_NAME = 'mtmpro_order_detail_tab';
const LOCK_PREFIX = 'mtmpro-order-detail-';
const PING_WINDOW_MS = 200;
const POLL_INTERVAL_MS = 1500;

// ─── Web Locks path ───────────────────────────────────────────────────────────

function acquireViaWebLocks(orderKey) {
  return new Promise((resolve) => {
    navigator.locks.request(
      LOCK_PREFIX + orderKey,
      { ifAvailable: true },
      (lock) => {
        if (!lock) {
          // Another tab already holds this lock — we are the duplicate.
          // Provide a watchForRelease helper that polls until the lock is free.
          const watchForRelease = (onAcquired) => {
            let cancelled = false;

            const tryAcquire = () => {
              if (cancelled) return;

              navigator.locks.request(
                LOCK_PREFIX + orderKey,
                { ifAvailable: true },
                (innerLock) => {
                  if (cancelled) return Promise.resolve();

                  if (!innerLock) {
                    // Still held by another tab — try again after a delay.
                    setTimeout(tryAcquire, POLL_INTERVAL_MS);
                    return Promise.resolve();
                  }

                  // We won the lock — become the new primary.
                  return new Promise((holdResolve) => {
                    onAcquired(holdResolve);
                  });
                }
              );
            };

            tryAcquire();
            return () => {
              cancelled = true;
            };
          };

          resolve({ primary: false, release: () => {}, watchForRelease });
          return Promise.resolve();
        }

        // We are the primary tab. Build a deferred promise so the lock is
        // kept alive until release() is called from beforeDestroy.
        return new Promise((holdResolve) => {
          resolve({
            primary: true,
            release: holdResolve,
            watchForRelease: null,
          });
        });
      }
    );
  });
}

// ─── BroadcastChannel fallback ────────────────────────────────────────────────

function randomId() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function acquireViaChannel(orderKey) {
  return new Promise((resolve) => {
    const tabId = randomId();
    const channel = new BroadcastChannel(CHANNEL_NAME);
    let occupiedByOther = null; // tabId of the tab that replied OCCUPIED

    channel.onmessage = ({ data }) => {
      if (!data || data.orderKey !== orderKey) return;

      if (data.type === 'PING' && data.tabId !== tabId) {
        // Another tab announced itself for our key — tell it we're here.
        channel.postMessage({ type: 'OCCUPIED', orderKey, tabId });
      }

      if (data.type === 'OCCUPIED' && data.tabId !== tabId) {
        occupiedByOther = data.tabId;
      }
    };

    // Announce ourselves.
    channel.postMessage({ type: 'PING', orderKey, tabId });

    setTimeout(() => {
      if (occupiedByOther !== null) {
        // Both tabs started; the lexicographically greater tabId becomes the duplicate.
        const weDuplicate = tabId > occupiedByOther;
        if (weDuplicate) {
          channel.close();

          // Provide a watchForRelease helper that re-runs the full acquire
          // protocol on a poll interval until we win.
          const watchForRelease = (onAcquired) => {
            let cancelled = false;

            const tryAcquire = () => {
              if (cancelled) return;

              const pollChannel = new BroadcastChannel(CHANNEL_NAME);
              const pollTabId = randomId();
              let pollOccupied = false;

              pollChannel.onmessage = ({ data: d }) => {
                if (!d || d.orderKey !== orderKey) return;
                if (d.type === 'OCCUPIED' && d.tabId !== pollTabId) {
                  pollOccupied = true;
                }
                if (d.type === 'PING' && d.tabId !== pollTabId) {
                  pollChannel.postMessage({
                    type: 'OCCUPIED',
                    orderKey,
                    tabId: pollTabId,
                  });
                }
              };

              pollChannel.postMessage({
                type: 'PING',
                orderKey,
                tabId: pollTabId,
              });

              setTimeout(() => {
                if (cancelled) {
                  pollChannel.close();
                  return;
                }
                if (pollOccupied) {
                  pollChannel.close();
                  setTimeout(tryAcquire, POLL_INTERVAL_MS);
                  return;
                }
                // Nobody replied — we are now primary.
                const release = () => {
                  pollChannel.onmessage = null;
                  pollChannel.close();
                };
                onAcquired(release);
              }, PING_WINDOW_MS);
            };

            tryAcquire();
            return () => {
              cancelled = true;
            };
          };

          resolve({ primary: false, release: () => {}, watchForRelease });
          return;
        }
      }

      // We are primary: keep the channel open to block late arrivals.
      const release = () => {
        channel.onmessage = null;
        channel.close();
      };
      resolve({ primary: true, release, watchForRelease: null });
    }, PING_WINDOW_MS);
  });
}

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * Attempts to acquire an exclusive tab lock for the given orderKey.
 * @param {string} orderKey  Unique identifier for the order, e.g. `${storeId}/${aliasId}`
 * @returns {Promise<{
 *   primary: boolean,
 *   release: () => void,
 *   watchForRelease: ((onAcquired: (release: () => void) => void) => (() => void)) | null
 * }>}
 */
export function acquireOrderDetailTabLock(orderKey) {
  if (typeof navigator !== 'undefined' && navigator.locks?.request) {
    return acquireViaWebLocks(orderKey);
  }
  if (typeof BroadcastChannel !== 'undefined') {
    return acquireViaChannel(orderKey);
  }
  // Neither API available — treat as primary so the page still loads.
  return Promise.resolve({
    primary: true,
    release: () => {},
    watchForRelease: null,
  });
}
