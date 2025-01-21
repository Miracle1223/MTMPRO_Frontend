<template>
  <v-dialog v-model="isOpen" persistent content-class="modal">
    <v-card class="pt-8 px-2">
      <v-img
        class="teal"
        :src="require('../assets/imgs/logo_wt.png')"
        height="100"
        contain
      ></v-img>
      <v-card-title class="justify-center">Install MTMPRO</v-card-title>
      <v-card-text>
        Install this application on your homescreen for quick and easy access
        when you're on the go.
      </v-card-text>
      <v-divider></v-divider>
      <v-card-actions class="justify-center">
        <v-row no-gutters>
          <v-col cols="12" sm="6" class="py-1 px-sm-1">
            <v-btn
              width="100%"
              class="primary white--text"
              @click="downloadApp"
            >
              Add to Home Screen
            </v-btn>
          </v-col>
          <v-col cols="12" sm="6" class="py-1 px-sm-1">
            <v-btn width="100%" @click="close">Cancel</v-btn>
          </v-col>
        </v-row>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
  import Cookies from 'js-cookie';
  import Vue from 'vue';
  import VueScreenSize from 'vue-screen-size';
  Vue.use(VueScreenSize);
  export default {
    data() {
      return {
        isOpen: false,
        deferredPrompt: null,
      };
    },
    created() {
      window.addEventListener('beforeinstallprompt', (e) => {
        //Stop default mini bar from appearing for shortcut
        // e.preventDefault();
        if (Cookies.get('add-to-home-screen') === undefined) {
          // Stash the event so it can be triggered later.
          this.deferredPrompt = e;
        }
      });
    },
    mounted() {
      if (
        this.$vssWidth < 770 &&
        !window.matchMedia('(display-mode: standalone)').matches &&
        this.deferredPrompt
      ) {
        this.open();
      }
    },
    methods: {
      open() {
        this.isOpen = true;
      },
      close() {
        Cookies.set('add-to-home-screen', null, { expires: 2 });
        this.isOpen = false;
      },
      downloadApp() {
        this.close();
        this.deferredPrompt.prompt();
      },
    },
  };
</script>
<style scoped lang="scss">
  .v-dialog__content::v-deep .v-dialog {
    width: 50% !important;
    @media screen and (max-width: 600px) {
      width: 90% !important;
    }
    @media screen and (min-width: 1904px) {
      width: 30% !important;
    }
  }
</style>
