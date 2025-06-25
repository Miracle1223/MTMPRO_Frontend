<template>
  <div class="my-2">
    <div style="max-width: 150px">
      <v-select
        :value="currentLanguage"
        :items="languages"
        item-text="label"
        item-value="code"
        dense
        outlined
        hide-details
        :menu-props="{
          bottom: true,
          offsetY: true,
          maxHeight: '200px',
          closeOnContentClick: true,
          nudgeBottom: 4,
        }"
        @change="handleLanguageChange"
        class="notranslate"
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
            <div
              class="d-flex align-center notranslate"
              style="width: 100%; padding: 8px 0"
            >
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
  </div>
</template>

<script>
  import { mapGetters, mapActions } from 'vuex';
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
      };
    },
    computed: {
      ...mapGetters({ currentLanguage: 'language/currentLanguage' }),
    },
    mounted() {
      this.initializeLanguage();
    },
    watch: {
      '$auth.user': {
        async handler(newVal) {
          if (newVal && this.$auth.isAuthenticated) {
            const userLang = newVal.language || 'en';
            if (this.currentLanguage !== userLang) {
              await this.changeLanguage(userLang);
            }
          }
        },
        deep: true,
      },
    },
    methods: {
      ...mapActions({
        changeLanguage: 'language/changeLanguage',
        updateUserLanguage: 'language/updateUserLanguage',
      }),
      async initializeLanguage() {
        // Set language based on user preference or default to English
        const defaultLang = this.$auth.isAuthenticated
          ? this.$auth.user?.language || 'en'
          : 'en';

        await this.changeLanguage(defaultLang);
      },
      async handleLanguageChange(langCode) {
        if (!langCode || langCode === this.currentLanguage) return;

        try {
          // Update language in store and Google Translate
          await this.changeLanguage(langCode);

          // Update user language preference if authenticated
          if (this.$auth.isAuthenticated) {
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
    },
  };
</script>
