<template>
  <v-app>
    <template v-if="!$auth.authLoading">
      <!--Global Nav Drawer-->
      <template v-if="$auth.isGlobalAdmin">
        <v-navigation-drawer app clipped v-if="$auth.isAuthenticated">
          <v-list dense>
            <v-list-item-group>
              <v-list-item :ripple="false" disabled>
                <v-list-item-content>
                  <v-list-item-title class="text-uppercase"
                    >Global
                  </v-list-item-title>
                </v-list-item-content>
              </v-list-item>
              <v-divider></v-divider>
              <template v-for="link in globalLinks">
                <v-list-item :key="'global-' + link.title" :to="link.path" link>
                  <v-list-item-icon>
                    <v-icon>{{ link.icon }}</v-icon>
                  </v-list-item-icon>
                  <v-list-item-content>
                    <v-list-item-title>{{ link.title }}</v-list-item-title>
                  </v-list-item-content>
                </v-list-item>
              </template>
            </v-list-item-group>
          </v-list>
        </v-navigation-drawer>
      </template>

      <!--Store Responesive Nav-->

      <template v-if="!$auth.authLoading">
        <v-navigation-drawer
          app
          v-if="$auth.isAuthenticated"
          v-model="drawer"
          absolute
          temporary
        >
          <v-list dense>
            <v-list-item-group color="primary">
              <template v-if="$auth.isGlobalAdmin || $auth.isStoreAdmin">
                <template v-for="link in storeLinks">
                  <v-list-item
                    :key="'store-' + link.title"
                    :to="link.path"
                    link
                    :disabled="storeId === null"
                  >
                    <v-list-item-icon>
                      <v-icon color="primary" :disabled="storeId === null">{{
                        link.icon
                      }}</v-icon>
                    </v-list-item-icon>

                    <v-list-item-content>
                      <v-list-item-title>{{ link.title }}</v-list-item-title>
                    </v-list-item-content>
                  </v-list-item>
                </template>
              </template>
            </v-list-item-group>
          </v-list>
        </v-navigation-drawer>
      </template>

      <!--Header Bar-->
      <v-app-bar app color="secondary" dark>
        <v-btn icon class="mr-2" @click.stop="drawer = !drawer">
          <v-icon>mdi-menu</v-icon>
        </v-btn>
        <v-img
          src="./assets/imgs/logo_wt.png"
          max-height="48px"
          max-width="220px"
          contain
          transition="scale-transition"
          class="mr-12"
        ></v-img>

        <!--Store Menu-->
        <template v-if="$auth.isGlobalAdmin || $auth.isStoreAdmin">
          <v-toolbar-items>
            <template v-for="link in storeLinks">
              <v-btn
                large
                text
                depressed
                class="primary-menu"
                :key="'store-' + link.title"
                :to="link.path"
                :disabled="storeId === null"
              >
                <!--<v-icon :disabled="storeId === null">{{ link.icon }}</v-icon>-->
                {{ link.title }}
              </v-btn>
            </template>
          </v-toolbar-items>
        </template>

        <v-spacer></v-spacer>

        <v-menu left bottom offset-y v-if="$auth.isAuthenticated">
          <template v-slot:activator="{ on, attrs }">
            <v-btn icon v-bind="attrs" v-on="on">
              <v-icon>mdi-account-circle</v-icon>
            </v-btn>
          </template>

          <v-list>
            <v-list-item to="/profile">
              <v-list-item-title>Profile</v-list-item-title>
            </v-list-item>
            <v-list-item @click="logout">
              <v-list-item-title>Logout</v-list-item-title>
            </v-list-item>
          </v-list>
        </v-menu>
      </v-app-bar>

      <!--Content-->
      <v-content class="grey lighten-4">
        <v-container fluid>
          <router-view v-show="!$store.getters.isLoading"></router-view>
          <v-overlay
            v-show="$store.getters.isLoading"
            absolute
            color="grey lighten-4"
            opacity="1"
            style="z-index:0;"
          >
            <v-progress-circular
              indeterminate
              size="90"
              color="primary"
            ></v-progress-circular>
          </v-overlay>
        </v-container>
      </v-content>
    </template>
    <template v-else>
      <v-overlay
        v-show="$store.getters.isLoading"
        absolute
        color="grey lighten-4"
        opacity="1"
        style="z-index:0;"
      >
        <v-progress-circular
          indeterminate
          size="90"
          color="primary"
        ></v-progress-circular>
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
    <Snackbar></Snackbar>
  </v-app>
</template>

<script lang="ts">
import Vue from "vue";
import { mapGetters } from "vuex";
import Snackbar from "@/components/Snackbar.vue";
export default Vue.extend({
  name: "App",

  data: () => ({
    snackbarVisible: false,
    timeout: null,
    snackbarColor: null,
    snackbarMessage: null,
    snackbarCloseButton: false,

    globalLinks: [
      {
        title: "Dashboard",
        path: "/global-dashboard",
        icon: "mdi-view-dashboard"
      },
      {
        title: "Stores",
        path: "/stores",
        icon: "mdi-store-outline"
      },
      {
        title: "Manufacturers",
        path: "/manufacturers",
        icon: "mdi-office-building"
      },
      {
        title: "Garment Types",
        path: "/garment-types",
        icon: "mdi-tshirt-crew"
      }
    ],

    storeLinks: [
      {
        title: "Dashboard",
        path: "/store-dashboard",
        icon: "mdi-view-dashboard"
      },
      {
        title: "Customers",
        path: "/customers",
        icon: "mdi-account-multiple"
      },
      {
        title: "Orders",
        path: "/orders",
        icon: "mdi-folder-multiple"
      },
      {
        title: "Manage Forms",
        path: "/manage-forms",
        icon: "mdi-file-document-edit-outline"
      }
    ]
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
  },
  computed: {
    ...mapGetters(["storeId"])
  },
  components: { Snackbar }
});
</script>

<style lang="scss" scoped>
@import "./scss/typography.css";
.v-item--active .v-list-item__title,
.v-item--active .v-list-item__icon i {
  color: var(--v-primary-base) !important;
}
.primary-menu {
  text-transform: none;
  font-size: 0.95rem !important;
  font-weight: 300;
  letter-spacing: 0.08rem !important;
  padding: 0 24px !important;
}

.theme--dark.v-btn--active:before,
.theme--dark.v-btn--active:hover:before,
.theme--dark.v-btn:focus:before {
  opacity: 0.4 !important;
  background-color: black !important;
}
</style>
