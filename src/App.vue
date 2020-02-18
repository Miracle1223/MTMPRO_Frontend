<template>
  <v-app>
    <template v-if="!$auth.authLoading">
      <v-app-bar app color="primary" dark>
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

        <v-toolbar-items>
          <v-btn to="/" text>
            Home
          </v-btn>
          <v-btn to="/about" text>
            About
          </v-btn>
          <v-btn
            v-if="$auth.isAuthenticated && $auth.isGlobalAdmin"
            to="/global-admin"
            text
          >
            Global Admin
          </v-btn>
          <v-btn v-if="$auth.isAuthenticated" to="/profile" text>
            Profile
          </v-btn>
        </v-toolbar-items>
      </v-app-bar>

      <v-content>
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
  </v-app>
</template>

<script lang="ts">
import Vue from "vue";
export default Vue.extend({
  name: "App",

  data: () => ({
    //
  }),
  methods: {
    login() {
      this.$auth.loginWithRedirect();
    },
    // Log the user out
    logout() {
      this.$auth.logout({
        returnTo: window.location.origin
      });
    }
  }
});
</script>
