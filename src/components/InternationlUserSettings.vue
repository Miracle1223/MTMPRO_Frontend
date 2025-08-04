<template>
  <div class="my-2">
    <div id="google_translate_element" class="d-none"></div>

    <v-btn
      @click="isOpen = true"
      class="ml-2"
      elevation="0"
      color="transparent"
    >
      <v-icon size="28">mdi-web</v-icon>
    </v-btn>

    <v-dialog v-model="isOpen" max-width="350">
      <v-card>
        <v-card-title>International User Settings</v-card-title>
        <v-card-text class="pt-0">
          <v-select
            v-if="googleTranslateLoaded"
            v-model="selectedLanguage"
            :items="languages"
            item-text="native"
            item-value="code"
            outlined
            hide-details
            class="notranslate"
            :menu-props="{
              bottom: true,
              offsetY: true,
              maxHeight: '200px',
              closeOnContentClick: true,
              contentClass: 'language-dropdown',
            }"
            label="Language"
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
                <span class="notranslate">{{ item.native }}</span>
              </div>
            </template>
            <template v-slot:item="{ item }">
              <v-list-item-icon>
                <img
                  :src="item.flag"
                  alt="flag"
                  width="20"
                  height="20"
                  class="mr-3"
                />
              </v-list-item-icon>
              <v-list-item-content>
                <v-list-item-title>
                  <div class="d-flex align-center notranslate">
                    <span class="notranslate">{{ item.native }}</span>
                  </div>
                </v-list-item-title>
              </v-list-item-content>
            </template>
          </v-select>
        </v-card-text>

        <v-card-actions class="justify-center mt-4">
          <v-btn
            color="primary"
            :loading="isSaving"
            :disabled="
              selectedLanguage === currentLanguage || !selectedLanguage
            "
            @click="save"
          >
            Save
          </v-btn>
          <v-btn text @click="isOpen = false">Cancel</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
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
          {
            code: 'en',
            label: 'EN',
            native: 'English',
            flag: '/english_flag.png',
          },
          {
            code: 'es',
            label: 'ES',
            native: 'Español',
            flag: '/spain_flag.png',
          },
          {
            code: 'it',
            label: 'IT',
            native: 'Italiano',
            flag: '/italy_flag.png',
          },
          {
            code: 'zh-CN',
            label: 'ZH',
            native: '中文',
            flag: '/china_flag.png',
          },
          {
            code: 'ja',
            label: 'JA',
            native: '日本語',
            flag: '/japan_flag.png',
          },
        ],

        googleTranslateLoaded: false,
        isOpen: false,
        isSaving: false,
        selectedLanguage: null,
      };
    },
    computed: {
      ...mapGetters({
        currentLanguage: 'language/currentLanguage',
      }),
      isAuthorizedForTranslate() {
        return (
          this.$auth?.isAuthenticated &&
          (this.$auth?.isManufAdmin || this.$auth?.isManufRep)
        );
      },
    },
    watch: {
      isOpen(newVal) {
        if (newVal) {
          this.selectedLanguage = this.currentLanguage;
        }
      },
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
    async mounted() {
      if (this.isAuthorizedForTranslate) {
        await this.initializeGoogleTranslate();
      }
    },
    beforeDestroy() {
      this.removeGoogleTranslate();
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

      async save() {
        if (
          !this.selectedLanguage ||
          this.selectedLanguage === this.currentLanguage
        ) {
          this.close();
          return;
        }

        this.isSaving = true;

        try {
          await this.changeLanguage(this.selectedLanguage);
          if (this.$auth.isAuthenticated && this.$auth?.user?.sub) {
            let resp = await this.updateUserLanguage({
              userId: this.$auth.user.sub,
              langCode: this.selectedLanguage,
            });
            if (resp?.data?.id) {
              this.applyGoogleTranslate(this.selectedLanguage);
              this.close();
            }
          }
        } catch (error) {
        } finally {
          this.isSaving = false;
        }
      },

      close() {
        this.isOpen = false;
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
        if (googleTranslateElement) googleTranslateElement.innerHTML = '';
        document.getElementById(GOOGLE_TRANSLATE_SCRIPT_ID)?.remove();
        this.clearGoogleTranslateCookies();
        if (window.google?.translate) delete window.google.translate;
        this.googleTranslateLoaded = false;
      },
    },
  };
</script>
