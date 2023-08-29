export default {
  computed: {
    isMac() {
      const userAgent = navigator.userAgent.toLowerCase();
      return userAgent.includes("mac") && !userAgent.includes("like mac os");
    },
    isIos() {
      //Detects if device is on iOS
      const isDeviceIos = () => {
        return (
          [
            "iPad Simulator",
            "iPhone Simulator",
            "iPod Simulator",
            "iPad",
            "iPhone",
            "iPod",
          ].includes(navigator.platform) ||
          // iPad on iOS 13 detection
          (navigator.userAgent.includes("Mac") && "ontouchend" in document)
        );
      };
      if (isDeviceIos()) {
        return true;
      } else {
        return false;
      }
    },
    isMobile() {
      if (
        /Android|webOS|BlackBerry|IEMobile|Opera Mini/i.test(
          navigator.userAgent
        )
      ) {
        return true;
      } else {
        return false;
      }
    },
    isStandAlone() {
      // Detects if device is in standalone mode
      const isInStandaloneMode = () =>
        window.matchMedia("(display-mode: standalone)").matches ||
        window.navigator.standalone ||
        document.referrer.includes("android-app://");

      // Checks if should display install popup notification:
      if (isInStandaloneMode()) {
        return true;
      } else {
        return false;
      }
    },
  },
};
