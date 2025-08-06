<template>
  <div class="my-2">
    <div id="google_translate_element" class="d-none"></div>
    <v-btn @click="isOpen = true" class="ml-2" icon>
      <v-icon size="20">mdi-web</v-icon>
    </v-btn>
    {{ storeDateFormat }}

    <v-dialog v-model="isOpen" max-width="350">
      <v-card class="pa-1">
        <v-card-title>International User Settings</v-card-title>

        <v-card-text class="pt-1">
          <!-- LANGUAGE -->
          <v-select
            v-if="googleTranslateLoaded"
            v-model="selectedLanguage"
            :items="languages"
            item-text="native"
            item-value="code"
            outlined
            hide-details
            class="notranslate mb-5"
            :menu-props="{
              bottom: true,
              offsetY: true,
              maxHeight: '200px',
              closeOnContentClick: true,
              contentClass: 'language-dropdown',
            }"
            label="Language"
          >
            <template v-slot:item="{ item }">
              <v-list-content>
                <img
                  :src="item.flag"
                  alt="flag"
                  width="20"
                  height="20"
                  class="mr-3"
                />
              </v-list-content>
              <v-list-item-content>
                <v-list-item-title>
                  <div class="d-flex align-center" translate="no">
                    <span class="notranslate">{{ item.native }}</span>
                  </div>
                </v-list-item-title>
              </v-list-item-content>
            </template>
          </v-select>

          <!-- DATE FORMAT DROPDOWN -->
          <v-select
            v-model="selectedDateFormat"
            :items="baseDateFormatOptions"
            item-disabled="disabled"
            item-text="label"
            item-value="value"
            outlined
            hide-details
            class="my-2 notranslate"
            label="Date Preference"
          >
            <template v-slot:item="{ item }">
              <v-list-item-content>
                <v-list-item-title>
                  <div class="d-flex align-center notranslate">
                    <span class="notranslate">{{ item.label }}</span>
                  </div>
                </v-list-item-title>
              </v-list-item-content>
            </template>
          </v-select>
        </v-card-text>

        <v-card-actions>
          <v-spacer></v-spacer>
          <ModalButtons
            @cancel="close"
            @save="save"
            :saveText="'Save'"
            :disabled="isSaveDisabled"
            :loading="isSaving"
          />
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
  import { mapGetters, mapActions } from 'vuex';
  import ModalButtons from './utility/ModalButtons.vue';

  const GOOGLE_TRANSLATE_SCRIPT_ID = 'google-translator-script';
  const GOOGLE_TRANSLATE_LANGS = 'en,es,it,zh-CN,ja';

  export default {
    name: 'GoogleTranslateComponent',
    components: {
      ModalButtons,
    },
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

        baseDateFormatOptions: [
          { label: 'European (DD/MM/YY)', value: 'EU' },
          { label: 'ISO (YYYY-MM-DD)', value: 'ISO' },
          { label: 'Glyph (YYYY年MM月DD日)', value: 'GLYPH' },
          { label: 'US (MM/DD/YY)', value: 'US' },
        ],

        googleTranslateLoaded: false,
        isOpen: false,
        isSaving: false,
        selectedLanguage: null,
        selectedDateFormat: null,
      };
    },
    computed: {
      ...mapGetters({
        currentLanguage: 'internationalUserSettings/currentLanguage',
        datePreference: 'internationalUserSettings/datePreference',
      }),
      isAuthorizedForTranslate() {
        return (
          this.$auth?.isAuthenticated &&
          (this.$auth?.isManufAdmin || this.$auth?.isManufRep)
        );
      },
      isSaveDisabled() {
        return (
          (!this.selectedLanguage ||
            this.selectedLanguage === this.currentLanguage) &&
          this.selectedDateFormat === this.datePreference
        );
      },
    },
    watch: {
      isOpen(newVal) {
        if (newVal) {
          this.selectedLanguage = this.currentLanguage;
          this.selectedDateFormat = this.datePreference;
        }
      },
      '$auth.user': {
        async handler(newVal) {
          if (!newVal || !this.$auth.isAuthenticated) {
            this.removeGoogleTranslate();
            return;
          }
          const userLang = newVal.language || 'en';
          const userDatePreference = newVal.datePreference || '';
          if (this.datePreference != userDatePreference) {
            this.changeDatePreference(userDatePreference);
          }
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
        const userDatePreference = this.$auth.user?.datePreference || '';
        this.changeDatePreference(userDatePreference);
        await this.initializeGoogleTranslate();
      }
    },
    beforeDestroy() {
      this.removeGoogleTranslate();
    },
    methods: {
      ...mapActions({
        changeLanguage: 'internationalUserSettings/changeLanguage',
        updateInternationalSettings:
          'internationalUserSettings/updateInternationalSettings',
        updateGoogleTranslateWidget:
          'internationalUserSettings/updateGoogleTranslateWidget',
        clearGoogleTranslateCookies:
          'internationalUserSettings/clearGoogleTranslateCookies',
        changeDatePreference: 'internationalUserSettings/changeDatePreference',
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
        const langChanged =
          this.selectedLanguage &&
          this.selectedLanguage !== this.currentLanguage;
        const dateFormatChanged =
          this.selectedDateFormat !== this.datePreference;

        if (!langChanged && !dateFormatChanged) {
          this.close();
          return;
        }

        this.isSaving = true;

        try {
          if (this.$auth.isAuthenticated && this.$auth?.user?.sub) {
            const resp = await this.updateInternationalSettings({
              userId: this.$auth.user.sub,
              langCode: this.selectedLanguage,
              datePreference: this.selectedDateFormat,
            });

            if (resp?.data?.id) {
              if (dateFormatChanged) {
                await this.changeDatePreference(this.selectedDateFormat);
              }

              if (langChanged) {
                await this.changeLanguage(this.selectedLanguage);
                this.applyGoogleTranslate(this.selectedLanguage);
              }
              const obj = {
                message: 'Settings updated successfully',
                color: 'success',
              };
              this.$root.openSnackbar(obj);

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
