<template>
  <v-app>
    <template v-if="!$auth.authLoading">
      <v-navigation-drawer app clipped v-if="$auth.isAuthenticated">
        <v-list dense>
          <v-list-item-group color="primary">
            <!-- <router-link to=''></router-link> -->
            <v-list-item to="/global-admin" link>
              <v-list-item-icon>
                <v-icon color="primary">mdi-view-dashboard</v-icon>
              </v-list-item-icon>

              <v-list-item-content>
                <v-list-item-title>Dashboard</v-list-item-title>
              </v-list-item-content>
            </v-list-item>
            <v-list-item link to="/stores">
              <v-list-item-icon>
                <v-icon color="primary">mdi-store-outline</v-icon>
              </v-list-item-icon>

              <v-list-item-content>
                <v-list-item-title>Stores</v-list-item-title>
              </v-list-item-content>
            </v-list-item>
          </v-list-item-group>
        </v-list>
      </v-navigation-drawer>

      <v-app-bar app color="primary" dark clipped-left>
        <v-img
          src="./assets/imgs/logo_large.png"
          class="shrink mr-4"
          contain
          transition="scale-transition"
          width="40"
        ></v-img>
        <v-toolbar-title class="display-1 ">
          MTM<span class="font-weight-light">PRO</span>
        </v-toolbar-title>
        <v-spacer></v-spacer>
        <v-btn v-if="$auth.isAuthenticated" icon to="/profile">
          <v-icon>mdi-account-circle</v-icon>
        </v-btn>
      </v-app-bar>

      <v-content>
        <v-container fluid>
          <router-view v-show="!$store.getters.isLoading"></router-view>
          <v-overlay
            v-show="$store.getters.isLoading"
            absolute
            color="white"
            opacity="1"
          >
            <v-progress-circular
              indeterminate
              size="64"
              color="primary"
            ></v-progress-circular>
          </v-overlay>
        </v-container>
      </v-content>

      <v-footer padless>
        <v-col class="text-center overline" cols="12">
          Website by philbaker.io |
          <template v-if="!$auth.loading">
            <a v-if="!$auth.isAuthenticated" @click="login">Log in</a>
            <a v-if="$auth.isAuthenticated" @click="logout">Log out</a>
          </template>
        </v-col>
      </v-footer>
    </template>
    <template v-else>
      <v-overlay color="primary" opacity="1">
        <v-progress-circular indeterminate size="64"></v-progress-circular>
      </v-overlay>
    </template>

    <v-snackbar
      v-model="snackbarVisible"
      :timeout="timeout"
      :color="snackbarColor"
    >
      {{ snackbarMessage }}
      <v-btn
        v-if="snackbarCloseButton"
        color="white"
        text
        @click="snackbarVisible = false"
      >
        Close
      </v-btn>
    </v-snackbar>
  </v-app>
</template>

<script lang="ts">
import Vue from "vue";
export default Vue.extend({
  name: "App",

  data: () => ({
    snackbarVisible: false,
    timeout: null,
    snackbarColor: null,
    snackbarMessage: null,
    snackbarCloseButton: false
  }),
  created() {
    this.resetSnackbar();
  },
  methods: {
    login() {
      this.$auth.loginWithRedirect();
    },
    // Log the user out
    logout() {
      this.$auth.logout({
        returnTo: window.location.origin
      });
    },
    openSnackbar(obj) {
      const vm = this;
      vm.snackbarMessage = obj.message;
      vm.snackbarColor = obj.color;
      if (obj.timeout) {
        vm.timeout = obj.timeout;
      }
      vm.snackbarVisible = true;
      setTimeout(() => {
        vm.resetSnackbar();
      }, vm.timeout);
    },
    resetSnackbar() {
      this.snackbarMessage = null;
      this.snackbarColor = null;
      this.timeout = 3000;
      this.snackbarCloseButton = false;
      this.snackbarVisible = false;
    }
  }
});
</script>

<style lang="scss" scoped></style>
