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

    <v-dialog v-model="isOpen" max-width="500">
      <v-card>
        <v-card-title>International User Settings</v-card-title>

        <v-card-text class="pt-1">
          <!-- LANGUAGE -->
          <div class="font-weight-bold mb-2">Language</div>
          <v-select
            v-if="googleTranslateLoaded"
            v-model="selectedLanguage"
            @change="handleLanguageChange"
            :items="languages"
            item-text="native"
            item-value="code"
            dense
            outlined
            hide-details
            class="notranslate mb-4"
            :menu-props="{
              bottom: true,
              offsetY: true,
              maxHeight: '200px',
              closeOnContentClick: true,
              contentClass: 'language-dropdown',
            }"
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
              <v-list-item-content>
                <div class="d-flex align-center notranslate">
                  <img
                    :src="item.flag"
                    alt="flag"
                    width="20"
                    height="20"
                    class="mr-3"
                  />
                  <span class="notranslate">{{ item.native }}</span>
                </div>
              </v-list-item-content>
            </template>
          </v-select>

          <!-- DATE FORMAT DROPDOWN -->
          <div class="font-weight-bold mb-2">Date Preference</div>
          <v-select
            v-model="selectedDateFormat"
            :items="availableDateFormats"
            item-disabled="disabled"
            dense
            outlined
            hide-details
            class="mb-2"
            translate="no"
          >
            <template v-slot:item="{ item }">
              <span translate="no" :class="{ 'text--disabled': item.disabled }">
                {{ item.label }}
              </span>
            </template>
            <template v-slot:selection="{ item }">
              <v-list-item-content>
                <span translate="no">{{ item.label }}</span>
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
          { label: 'Select', value: '' },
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
      isGlyphCompatibleLanguage() {
        return (
          this.selectedLanguage === 'zh-CN' || this.selectedLanguage === 'ja'
        );
      },
      availableDateFormats() {
        return this.baseDateFormatOptions.map((option) => {
          if (option.value === 'GLYPH') {
            return {
              ...option,
              disabled: !this.isGlyphCompatibleLanguage,
            };
          }
          return option;
        });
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

      handleLanguageChange(newLanguage) {
        // Reset date format when switching to a language that doesn't support glyph
        if (
          this.selectedDateFormat === 'GLYPH' &&
          newLanguage !== 'zh-CN' &&
          newLanguage !== 'ja'
        ) {
          this.selectedDateFormat = '';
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
