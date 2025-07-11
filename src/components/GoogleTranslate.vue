<template>
  <div class="my-2">
    <div id="google_translate_element" class="d-none"></div>

    <v-select
      v-if="googleTranslateLoaded"
      :value="currentLanguage"
      :items="languages"
      item-text="label"
      item-value="code"
      dense
      outlined
      style="max-width: 120px"
      hide-details
      :menu-props="{
        bottom: true,
        offsetY: true,
        maxHeight: '200px',
        closeOnContentClick: true,
        nudgeBottom: 4,
        width: '100%',
        contentClass: 'language-dropdown',
      }"
      @change="handleLanguageChange"
      class="notranslate w-100"
    >
      <template v-slot:selection="{ item }">
        <div class="d-flex align-center notranslate" v-if="item">
          <img
            :src="item.flag"
            alt="flag"
            width="20"
            height="20"
            class="mr-2"
          />
          <span class="notranslate">{{ item.label }}</span>
        </div>
      </template>
      <template v-slot:item="{ item }">
        <v-list-item-content>
          <div class="d-flex align-center notranslate">
            <img
              :src="item.flag"
              alt="flag"
              width="20"
              height="20"
              class="mr-3"
            />
            <span class="notranslate">{{ item.label }}</span>
          </div>
        </v-list-item-content>
      </template>
    </v-select>
  </div>
</template>

<script>
  import { mapGetters, mapActions } from 'vuex';

  const GOOGLE_TRANSLATE_SCRIPT_ID = 'google-translator-script';
  const GOOGLE_TRANSLATE_LANGS = 'en,es,it,zh-CN,ja';

  export default {
    name: 'GoogleTranslateComponent',
    data() {
      return {
        languages: [
          { code: 'en', label: 'EN', flag: '/english_flag.png' },
          { code: 'es', label: 'ES', flag: '/spain_flag.png' },
          { code: 'it', label: 'IT', flag: '/italy_flag.png' },
          { code: 'zh-CN', label: 'ZH', flag: '/china_flag.png' },
          { code: 'ja', label: 'JA', flag: '/japan_flag.png' },
        ],
        googleTranslateLoaded: false,
      };
    },
    computed: {
      ...mapGetters({ currentLanguage: 'language/currentLanguage' }),

      isAuthorizedForTranslate() {
        // Ensure $auth and its properties exist to prevent errors
        return (
          this.$auth?.isAuthenticated &&
          (this.$auth?.isManufAdmin || this.$auth?.isManufRep)
        );
      },
    },
    async mounted() {
      if (this.isAuthorizedForTranslate) {
        await this.initializeGoogleTranslate();
      }
    },
    // Add a beforeDestroy hook to clean up
    beforeDestroy() {
      this.removeGoogleTranslate();
    },

    watch: {
      '$auth.user': {
        async handler(newVal) {
          if (!newVal || !this.$auth.isAuthenticated) {
            this.removeGoogleTranslate();
            return;
          }

          const userLang = newVal.language || 'en';
          if (this.currentLanguage !== userLang) {
            await this.changeLanguage(userLang);
          }

          if (this.googleTranslateLoaded) {
            this.applyGoogleTranslate(userLang);
          }
        },
        deep: true,
      },
    },
    methods: {
      ...mapActions({
        changeLanguage: 'language/changeLanguage',
        updateUserLanguage: 'language/updateUserLanguage',
        updateGoogleTranslateWidget: 'language/updateGoogleTranslateWidget',
        clearGoogleTranslateCookies: 'language/clearGoogleTranslateCookies',
      }),

      async initializeGoogleTranslate() {
        const userLang = this.$auth.user?.language || 'en';
        await this.changeLanguage(userLang);

        if (this.googleTranslateLoaded) {
          this.applyGoogleTranslate(userLang);
          return;
        }

        const initWidget = () => {
          new window.google.translate.TranslateElement(
            {
              includedLanguages: GOOGLE_TRANSLATE_LANGS,
              autoDisplay: false,
            },
            'google_translate_element'
          );
          this.googleTranslateLoaded = true;
          this.applyGoogleTranslate(userLang);
        };

        if (!document.getElementById(GOOGLE_TRANSLATE_SCRIPT_ID)) {
          const script = document.createElement('script');
          script.id = GOOGLE_TRANSLATE_SCRIPT_ID;
          script.src =
            '//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
          document.body.appendChild(script);
          window.googleTranslateElementInit = initWidget;
        } else {
          const checkInterval = setInterval(() => {
            if (window.google?.translate) {
              clearInterval(checkInterval);
              initWidget();
            }
          }, 100);
          setTimeout(() => clearInterval(checkInterval), 5000);
        }
      },

      async handleLanguageChange(langCode) {
        if (!langCode || langCode === this.currentLanguage) return;

        try {
          // Update language in store and Google Translate
          await this.changeLanguage(langCode);

          // Update user language preference if authenticated
          if (this.$auth.isAuthenticated && this.$auth?.user?.sub) {
            const payload = {
              userId: this.$auth.user.sub,
              langCode,
            };
            await this.updateUserLanguage(payload);
          }
        } catch (error) {
          console.error('Language update failed:', error);
        }
      },

      applyGoogleTranslate(langCode) {
        this.updateGoogleTranslateWidget(langCode);
      },

      removeGoogleTranslate() {
        if (!this.googleTranslateLoaded) return;

        document.querySelector('.goog-te-banner-frame')?.remove();
        const googleTranslateElement = document.getElementById(
          'google_translate_element'
        );
        if (googleTranslateElement) {
          googleTranslateElement.innerHTML = '';
        }
        document.getElementById(GOOGLE_TRANSLATE_SCRIPT_ID)?.remove();

        this.clearGoogleTranslateCookies();

        if (window.google?.translate) {
          delete window.google.translate;
        }

        this.googleTranslateLoaded = false;
      },
    },
  };
</script>
