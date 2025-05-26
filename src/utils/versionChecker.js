let currentVersion = null;

export function checkVersionSkew(onSkewDetected) {
  fetch('/version.json', { cache: 'no-cache' })
    .then((res) => res.json())
    .then(({ version }) => {
      if (!currentVersion) {
        currentVersion = version;
      } else if (currentVersion !== version) {
        console.warn('New version detected.');
        onSkewDetected();
      }
    })
    .catch((err) => {
      console.error('Version check failed:', err);
    });
}
