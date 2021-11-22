<template>
  <!-- <v-container fluid> -->
  <div>
    <!-- <v-app id="screen"> -->
    <template v-if="!$auth.authLoading">
      <v-navigation-drawer
        v-model="drawer"
        app
        clipped
        :expand-on-hover="$auth.isGlobalAdmin && $vuetify.breakpoint.mdAndUp"
        :permanent="$auth.isGlobalAdmin && $vuetify.breakpoint.mdAndUp"
        v-if="
          $auth.isAuthenticated &&
            ($auth.isGlobalAdmin ||
              (($auth.isStoreAdmin || $auth.isStoreUser) &&
                $vuetify.breakpoint.width <= 800))
        "
        class="elevation-3"
      >
        <v-list>
          <v-list-item-group>
            <template v-if="$auth.isGlobalAdmin">
              <template v-for="link in globalLinks">
                <v-list-item :key="'global-' + link.title" :to="link.path" link>
                  <v-list-item-icon class="mr-4">
                    <v-icon size="22" color="grey darken-2">{{
                      link.icon
                    }}</v-icon>
                  </v-list-item-icon>

                  <v-list-item-content>
                    <v-list-item-title>{{ link.title }}</v-list-item-title>
                  </v-list-item-content>
                </v-list-item>
              </template>
            </template>

            <template
              v-if="
                $auth.isGlobalAdmin || $auth.isStoreAdmin || $auth.isStoreUser
              "
            >
              <template v-if="$auth.isGlobalAdmin">
                <v-list-item
                  :class="[
                    { 'navigation-drawer-store-menu': $auth.isGlobalAdmin }
                  ]"
                  :ripple="false"
                  disabled
                >
                  <v-list-item-content>
                    <v-list-item-title class="text-uppercase"
                      >Store</v-list-item-title
                    >
                  </v-list-item-content>
                </v-list-item>
              </template>
              <template>
                <v-list-item
                  v-for="link in storeLinks"
                  :key="'store-' + link.title"
                  :to="link.path"
                  link
                  :disabled="storeId === null"
                  :class="[
                    { 'navigation-drawer-store-menu': $auth.isGlobalAdmin },
                    {
                      'navigation-drawer-store-menu-store-admin':
                        $auth.isStoreAdmin
                    },
                    {
                      'navigation-drawer-store-menu-store-admin':
                        $auth.isStoreUser
                    }
                  ]"
                >
                  <v-list-item-icon class="mr-4">
                    <v-icon>{{ link.icon }}</v-icon>
                  </v-list-item-icon>
                  <v-list-item-content>
                    <v-list-item-title>{{ link.title }}</v-list-item-title>
                  </v-list-item-content>
                </v-list-item>
              </template>
            </template>
          </v-list-item-group>
        </v-list>
        <template v-slot:append v-if="$auth.isGlobalAdmin">
          <v-list-item class="primary" dark link @click="logout">
            <v-list-item-icon class="mr-4">
              <v-icon size="22" color="white">mdi-logout</v-icon>
            </v-list-item-icon>
            <v-list-item-content>
              <v-list-item-title>Logout</v-list-item-title>
            </v-list-item-content>
          </v-list-item>
        </template>
      </v-navigation-drawer>
      <!-- for store admin -->

      <!--Header Bar-->
      <v-app-bar
        app
        color="secondary"
        dark
        clipped-left
        class="mb-4"
        scroll-threshold="100"
        hide-on-scroll
        height="54"
        elevation="0"
      >
        <!--  -->
        <v-btn
          v-if="$route.path !== '/'"
          @click.stop="drawer = !drawer"
          icon
          :class="[
            'mr-2',
            { 'app-bar-hamburger': $auth.isGlobalAdmin },
            { 'app-bar-hamburger-store-admin': $auth.isStoreAdmin },
            { 'app-bar-hamburger-store-admin': $auth.isStoreUser }
          ]"
        >
          <v-icon size="30">mdi-menu</v-icon>
        </v-btn>

        <!-- Store Name -->
        <v-chip
          v-if="$auth.isGlobalAdmin && storeId !== null"
          color="orange"
          class="mr-3"
          label
          small
          >Managing</v-chip
        >
        <div
          class="store-name"
          v-if="$vuetify.breakpoint.mdAndUp && storeId !== null"
        >
          {{ storeName }}
        </div>

        <!--Store Menu-->
        <template
          v-if="$auth.isGlobalAdmin || $auth.isStoreAdmin || $auth.isStoreUser"
        >
          <v-toolbar-items
            v-if="$vuetify.breakpoint.smAndUp"
            :class="
              [
                { 'app-bar-store-menu': $auth.isGlobalAdmin },
                { 'app-bar-store-menu-store-admin': $auth.isStoreAdmin },
                { 'app-bar-store-menu-store-admin': $auth.isStoreUser }
              ] && $vuetify.breakpoint.mdAndUp
                ? 'ml-9'
                : 'ml-n4'
            "
          >
            <template>
              <v-btn
                v-for="link in storeLinks"
                text
                depressed
                class="primary-menu px-6"
                :key="'store-' + link.title"
                :to="link.path"
                :disabled="storeId === null"
              >
                <v-icon :disabled="storeId === null" size="21" class="mr-2">{{
                  link.icon
                }}</v-icon>
                {{ link.title }}
              </v-btn>
            </template>
          </v-toolbar-items>
        </template>
        <v-spacer></v-spacer>
        <v-tooltip bottom>
          <template v-slot:activator="{ on, attrs }">
            <v-btn
              v-if="!$auth.isGlobalAdmin"
              icon
              @click="toggleHelp()"
              v-bind="attrs"
              v-on="on"
              class="toolbar-btn mr-1"
              :class="{ 'v-btn--active': helpDrawer }"
            >
              <v-icon dark color="white" size="21"
                >mdi-help-circle-outline</v-icon
              >
            </v-btn>
          </template>
          <span>Help</span>
        </v-tooltip>
        <v-tooltip bottom v-if="$vuetify.breakpoint.mdAndUp">
          <template v-slot:activator="{ on, attrs }">
            <v-btn
              v-if="!$auth.isGlobalAdmin"
              icon
              @click="toggleFullscreen"
              v-bind="attrs"
              v-on="on"
              class="toolbar-btn mr-1"
              :class="{ 'v-btn--active': fullscreen }"
            >
              <v-icon v-if="!fullscreen" dark color="background" size="26"
                >mdi-fullscreen</v-icon
              >
              <v-icon v-else dark color="background" size="26"
                >mdi-fullscreen-exit</v-icon
              >
            </v-btn>
          </template>
          <span v-if="!fullscreen">Fullscreen</span>
          <span v-else>Exit Fullscreen</span>
        </v-tooltip>
        <v-tooltip bottom v-if="!$auth.isStoreUser">
          <template v-slot:activator="{ on, attrs }">
            <v-btn
              icon
              :to="'/admin-settings'"
              v-bind="attrs"
              v-on="on"
              :disabled="storeId === null"
              class="toolbar-btn"
            >
              <v-icon size="20">mdi-cog</v-icon>
            </v-btn>
          </template>
          Admin Settings
        </v-tooltip>
        <v-menu
          left
          bottom
          offset-y
          v-if="$auth.isAuthenticated"
          transition="slide-y-transition"
          :open-on-hover="$vuetify.breakpoint.mdAndUp"
          close-delay="200"
          close-on-click
          close-on-content-click
        >
          <!-- open-on-hover -->
          <template v-slot:activator="{ on, attrs }">
            <v-avatar
              size="38"
              v-bind="attrs"
              v-on="on"
              style="border: 0px white solid"
              class="elevation-3 ml-3"
              ><img :src="$auth.user.picture" class="img-optimize"
            /></v-avatar>
          </template>

          <v-list>
            <v-list-item to="/profile" class="pl-4 pr-10">
              <v-list-item-icon class="mr-3">
                <v-icon size="22">mdi-account-box-outline</v-icon>
              </v-list-item-icon>
              <v-list-item-title>My Profile</v-list-item-title>
            </v-list-item>

            <v-list-item @click="openSupportSite()" class="pl-4 pr-10">
              <v-list-item-icon class="mr-3">
                <v-icon size="22">mdi-help-circle-outline</v-icon>
              </v-list-item-icon>
              <v-list-item-title>Help and Support</v-list-item-title>
            </v-list-item>

            <v-list-item @click="logout" class="pl-4 pr-10">
              <v-list-item-icon class="mr-3">
                <v-icon size="22">mdi-logout</v-icon>
              </v-list-item-icon>
              <v-list-item-title>Logout</v-list-item-title>
            </v-list-item>
          </v-list>
        </v-menu>
      </v-app-bar>

      <!--Content-->
      <v-main class="background mb-5">
        <span v-if="$auth.isGlobalAdmin">{{ setDrawer }}</span>
        <router-view v-show="!$store.getters.isLoading"></router-view>
        <v-overlay v-show="$store.getters.isLoading" opacity="0" z-index="0">
          <v-progress-circular
            indeterminate
            color="#ebebeb"
            size="68"
            width="2"
            class="d-flex align-center justify-center"
            ><v-img
              style="margin-top:-2px; margin-left: 1px"
              src="../assets/imgs/load_ico.png"
              max-height="20px"
              max-width="25px"
            ></v-img
          ></v-progress-circular>
        </v-overlay>
      </v-main>
      <download-popup></download-popup>
    </template>
    <template v-else>
      <!-- Overlay fix -->
      <v-overlay>
        <div class="load-ico">
          <v-img
            src="../assets/imgs/load_ico.png"
            max-height="22px"
            max-width="26px"
          ></v-img>
        </div>
        <v-progress-circular
          indeterminate
          color="#ebebeb"
          size="68"
          width="2"
        ></v-progress-circular>
      </v-overlay>
    </template>
    <v-snackbars
      :messages.sync="messages"
      color="rgba(0, 0, 0, 0.75)"
      :timeout="3000"
      bottom
      center
      transition="slide-y-reverse-transition"
    >
      <template v-slot:action="{ close, index, message, id }">
        <v-btn text @click="close()" class="d-none">Close</v-btn>
      </template>
    </v-snackbars>
    <!-- <v-snackbar
      v-model="snackbarVisible"
      :timeout="timeout"
      :color="snackbarColor"
      transition="slide-y-reverse-transition"
      dark
    >
      {{ snackbarMessage }} -->
    <!--
        <v-btn
          v-if="snackbarCloseButton"
          color="white"
          text
          @click="snackbarVisible = false"
        >
          Close
        </v-btn>
  -->
    <!-- </v-snackbar> -->
    <Snackbar transition="slide-y-reverse-transition"></Snackbar>
    <Prompt :message="promptMessage" :title="promptTitle" ref="prompt" />
    <HelpDrawer ref="helpDrawer" @toggle="this.toggleHelp" />
    <!-- </v-app> -->
    <div id="printable"></div>
  </div>
  <!-- </v-container> -->
  <!-- </fullscreen> -->
</template>

<script lang="ts">
import VSnackbars from "v-snackbars";
import ServiceWorkerMixin from "@/serviceWorkerMixin.js";
import Vue from "vue";
import { mapGetters } from "vuex";
import Snackbar from "@/components/Snackbar.vue";
import Prompt from "@/components/Prompt.vue";
import fullscreen from "vue-fullscreen";
import DownloadPopup from "@/components/DownloadPopup.vue";
import HelpDrawer from "@/components/store/HelpDrawer.vue";
import LogRocket from "logrocket";
LogRocket.init("tyxmmp/mtmpro");
Vue.use(fullscreen);
// import Hotjar from "vue-hotjar";
// Vue.use(Hotjar, {
//   id: "1954207" // Hotjar Site ID
// });
import { openSupportSite } from "@/utils/supportSite";
export default Vue.extend({
  name: "App",
  mixins: [ServiceWorkerMixin],
  data: () => ({
    snackbarVisible: false,
    timeout: null,
    snackbarColor: null,
    snackbarMessage: null,
    promptMessage: null,
    promptTitle: null,
    snackbarCloseButton: false,
    fullscreen: false,
    helpDrawer: false,
    globalLinks: [
      // {
      //   title: "Dashboard",
      //   path: "/global-dashboard",
      //   icon: "mdi-view-dashboard"
      // },
      {
        title: "Stores",
        path: "/stores",
        icon: "mdi-store"
      },
      {
        title: "Manufacturers",
        path: "/manufacturers",
        icon: "mdi-factory"
      },
      {
        title: "Garments",
        path: "/garment-types",
        icon: "mdi-tshirt-v"
      },
      {
        title: "Managed Forms",
        path: "/managed-forms",
        icon: "mdi-form-dropdown"
      }
    ],
    storeLinks: [
      {
        title: "Home",
        path: "/store-dashboard",
        icon: "mdi-home"
      },
      {
        title: "Customers",
        path: "/customers",
        icon: "mdi-account-circle"
      },
      {
        title: "Orders",
        path: "/orders",
        icon: "mdi-folder-open"
      },
      {
        title: "Garments",
        path: "/garments",
        icon: "mdi-layers"
      }
    ],
    drawer: false,
    storeName: localStorage.getItem("storeName") || "",
    messages: []
  }),
  created() {
    this.resetSnackbar();
  },
  async mounted() {
    window.addEventListener("storeName-ls", event => {
      this.storeName = event["detail"].storage;
    });
  },
  methods: {
    openSupportSite,
    login() {
      this.$auth.loginWithRedirect();
    },
    // Log the user out
    logout() {
      this.$auth.logout({
        returnTo: window.location.origin
      });
      localStorage.removeItem("storeIdLocal");
      localStorage.removeItem("storeName");
    },
    openSnackbar(obj) {
      const vm = this;
      vm.snackbarMessage = obj.message;
      vm.snackbarColor = obj.color;
      if (obj.timeout) {
        vm.timeout = obj.timeout;
      }
      // vm.snackbarVisible = true;
      console.log(vm.snackbarColor, "obj");
      this.messages.push(obj.message);
      setTimeout(() => {
        vm.resetSnackbar();
      }, vm.timeout);
    },
    openPrompt(obj) {
      const { message = null, title = null } = obj || {};
      this.promptMessage = message;
      this.promptTitle = title;
      this.$refs.prompt.open();
    },
    resetSnackbar() {
      this.snackbarMessage = null;
      this.snackbarColor = null;
      this.timeout = 4000;
      this.snackbarCloseButton = false;
      this.snackbarVisible = false;
    },
    toggleHelp() {
      this.helpDrawer = !this.helpDrawer;
      if (this.helpDrawer == true) {
        this.$refs.helpDrawer.open();
      } else {
        this.$refs.helpDrawer.close();
      }
    },
    toggleFullscreen() {
      if (!document.fullscreenElement) {
        this.fullscreen = fullscreen;
        if (document.documentElement.requestFullscreen) {
          document.documentElement.requestFullscreen();
          // @ts-ignore
        } else if (document.documentElement.webkitRequestFullscreen) {
          /* Safari */
          // @ts-ignore
          document.documentElement.webkitRequestFullscreen();
          // @ts-ignore
        } else if (document.documentElement.msRequestFullscreen) {
          /* IE11 */
          // @ts-ignore
          document.documentElement.msRequestFullscreen();
        }
        this.fullscreen === true;
      } else {
        this.fullscreen = !fullscreen;
        if (document.exitFullscreen) {
          document.exitFullscreen();
          // @ts-ignore
        } else if (document.webkitExitFullscreen) {
          /* Safari */
          // @ts-ignore
          document.webkitExitFullscreen();
          // @ts-ignore
        } else if (document.msExitFullscreen) {
          /* IE11 */
          // @ts-ignore
          document.msExitFullscreen();
        }
        this.fullscreen === false;
      }
    }
  },
  computed: {
    ...mapGetters(["storeId"]),
    setDrawer() {
      const vm = this;
      vm.drawer = true;
      return "";
    }
  },
  components: { Snackbar, Prompt, DownloadPopup, HelpDrawer, VSnackbars }
});
</script>
<style lang="scss" scoped>
.primary-menu::v-deep {
  i {
    opacity: 0.45;
  }
  &:hover i {
    opacity: 1;
  }
  &.v-btn--active i {
    opacity: 1;
  }
}
.toolbar-btn::v-deep {
  i {
    opacity: 0.7;
  }
  &:hover i {
    opacity: 1;
  }
  &.v-btn--active i {
    opacity: 1;
  }
}
.store-name {
  font-family: "Montserrat";
  text-transform: uppercase;
  letter-spacing: 0.15rem;
  font-size: 1.1rem;
  font-weight: 400;
  text-shadow: 1px 3px 1px rgba(0, 0, 0, 1);
}
.load-ico {
  position: absolute;
  margin-top: 22px;
  margin-left: 21px;
  opacity: 0.7;
}
.app-bar-store-menu,
.app-bar-store-menu-store-admin {
  display: flex;
}
.app-bar-hamburger {
  display: none;
}
// for store admin
.app-bar-hamburger-store-admin,
.navigation-drawer-store-menu,
.navigation-drawer-store-menu-store-admin {
  display: none;
}
// active primary menu item (default bg is light)
.theme--dark.v-btn--active:before,
.theme--dark.v-btn--active:hover:before,
.theme--dark.v-btn:focus:before {
  opacity: 0.4 !important;
  background-color: black !important;
}

@media only screen and (max-width: 1263px) {
  .app-bar-hamburger {
    display: block;
  }
}
@media only screen and (max-width: 600px) {
  .toolbar-btn::v-deep {
    i {
      opacity: 1;
    }
  }
  .app-bar-store-menu {
    display: none;
  }
  .app-bar-store-menu-store-admin {
    display: none;
  }
  .navigation-drawer-store-menu {
    display: flex;
  }
  .navigation-drawer-store-menu-store-admin {
    display: flex;
  }
  .app-bar-hamburger-store-admin {
    display: block;
  }
  .store-name::v-deep {
    font-size: 1rem;
  }
}
</style>
