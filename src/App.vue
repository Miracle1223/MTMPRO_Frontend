<template>
  <v-app id="screen">
    <div id="google_translate_element" class="d-none"></div>
    <router-view></router-view>
  </v-app>
</template>

<script>
  export default {
    watch: {
      '$auth.isAuthenticated': {
        immediate: true,
        async handler(isAuthenticated) {
          if (!isAuthenticated) {
            this.resetGoogleTranslate();
          }
        },
      },
    },
    mounted() {
      this.initializeGoogleTranslate();
    },
    methods: {
      initializeGoogleTranslate() {
        // Only load once
        if (!document.getElementById('google-translator-script')) {
          const script = document.createElement('script');
          script.src =
            '//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
          script.id = 'google-translator-script';
          document.body.appendChild(script);

          // Make init available globally
          window.googleTranslateElementInit = () => {
            if (window.google && window.google.translate) {
              new window.google.translate.TranslateElement(
                {
                  includedLanguages: 'en,es,it,zh-CN,ja',
                  autoDisplay: true,
                },
                'google_translate_element'
              );
            }
          };
        }
      },
      resetGoogleTranslate() {
        // 1. Remove all Google Translate elements
        const elementsToRemove = [
          '.goog-te-banner-frame',
          '.goog-te-menu-frame',
          '#google_translate_element',
          '.goog-te-gadget',
          '.skiptranslate',
          '#google-translator-script',
        ];

        elementsToRemove.forEach((selector) => {
          document.querySelectorAll(selector).forEach((el) => el.remove());
        });

        // // 2. Clear Google Translate cookies
        document.cookie =
          'googtrans=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;';
        document.cookie = 'googtrans=/en/en; Path=/;';

        // // 3. Remove the global callback function
        window.googleTranslateElementInit = null;
        //
        // // 4. Reinitialize after a small delay to ensure cleanup is complete
        setTimeout(() => {
          this.initializeGoogleTranslate();

          // 5. Force English language after initialization
          setTimeout(() => {
            const select = document.querySelector('.goog-te-combo');
            if (select) {
              select.value = 'en';
              select.dispatchEvent(new Event('change'));
            }
          }, 1000);
        }, 300);
      },
    },
  };
</script>

<style lang="scss">
  body {
    top: 0px !important;
  }
  body > .skiptranslate {
    display: none;
  }
</style>
