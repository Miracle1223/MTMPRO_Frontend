<template>
  <v-app id="screen">
    <div id="google_translate_element" class="d-none"></div>
    <router-view></router-view>
  </v-app>
</template>

<script>
  export default {
    mounted() {
      // Only load once
      // if (!document.getElementById('google-translator-script')) {
      //   const script = document.createElement('script');
      //   script.src =
      //     '//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
      //   script.id = 'google-translator-script';
      //   document.body.appendChild(script);
      //   // Make init available globally
      //   window.googleTranslateElementInit = () => {
      //     if (window.google && window.google.translate) {
      //       new window.google.translate.TranslateElement(
      //         {
      //           includedLanguages: 'en,es,zh-CN',
      //           autoDisplay: true,
      //         },
      //         'google_translate_element'
      //       );
      //     }
      //   };
      // }
    },
  };
</script>

<style scoped lang="scss"></style>
