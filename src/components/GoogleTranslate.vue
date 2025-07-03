<template>
  <div class="my-2">
    <div style="max-width: 150px">
      <v-select
        v-model="currentLanguage"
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
        @change="changeLanguage"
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
  export default {
    name: 'GoogleTranslateComponent',
    data() {
      return {
        currentLanguage: 'en',
        languages: [
          { code: 'en', label: 'EN', flag: '/english_flag.png' },
          { code: 'es', label: 'ES', flag: '/spain_flag.png' },
          { code: 'zh-CN', label: 'ZH', flag: '/china_flag.png' },
        ],
      };
    },
    mounted() {
      const match = document.cookie.match(new RegExp('(^| )lang=([^;]+)'));
      if (match && match[2]) {
        this.currentLanguage = match[2];
        this.changeLanguage(this.currentLanguage);
      }
    },
    methods: {
      changeLanguage(langCode) {
        if (!langCode) return;

        document.cookie = `lang=${langCode}; path=/; max-age=${
          60 * 60 * 24 * 30
        }`;

        const translateSelect = document.querySelector('.goog-te-combo');
        if (translateSelect) {
          for (let i = 0; i < translateSelect.options.length; i++) {
            if (translateSelect.options[i].value === langCode) {
              translateSelect.selectedIndex = i;
              translateSelect.dispatchEvent(new Event('change'));
              break;
            }
          }
        }

        this.$nextTick(() => {
          setTimeout(this.hideGoogleTranslateBar, 100);
          setTimeout(this.hideGoogleTranslateBar, 500);
        });
      },

      hideGoogleTranslateBar() {
        const skipEls = document.getElementsByClassName('skiptranslate');
        Array.from(skipEls).forEach((el) => (el.style.display = 'none'));

        const selectors = [
          '.goog-te-banner-frame',
          '.goog-te-menu-frame',
          '#google_translate_element',
          '.goog-te-gadget',
          '.goog-te-combo',
        ];
        selectors.forEach((sel) => {
          const el = document.querySelector(sel);
          if (el) el.style.display = 'none';
        });

        document.body.style.top = '';
        document.body.style.position = '';
        document.body.style.minHeight = '';
      },
    },
  };
</script>
