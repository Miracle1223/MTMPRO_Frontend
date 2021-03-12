<template>
  <div>
    <v-app id="screen">
      <template v-if="!$auth.authLoading">
        <v-navigation-drawer
          v-model="drawer"
          app
          clipped
          v-if="
            $auth.isAuthenticated &&
              ($auth.isGlobalAdmin ||
                (($auth.isStoreAdmin || $auth.isStoreUser) &&
                  $vuetify.breakpoint.width <= 800))
          "
        >
          <v-list>
            <v-list-item-group>
              <template v-if="$auth.isGlobalAdmin">
                <v-list-item :ripple="false" disabled>
                  <v-list-item-content>
                    <v-list-item-title class="text-uppercase"
                      >Global
                    </v-list-item-title>
                  </v-list-item-content>
                </v-list-item>
                <v-divider></v-divider>
                <template v-for="link in globalLinks">
                  <v-list-item
                    :key="'global-' + link.title"
                    :to="link.path"
                    link
                  >
                    <v-list-item-icon>
                      <v-icon>{{ link.icon }}</v-icon>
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
                    :ripple="false"
                    disabled
                  >
                    <v-list-item-content>
                      <v-list-item-title class="text-uppercase"
                        >Store</v-list-item-title
                      >
                    </v-list-item-content>
                  </v-list-item>
                  <v-divider></v-divider>
                </template>
                <template v-if="!$auth.isStoreUser">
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
                      }
                    ]"
                  >
                    <!--
                    <v-list-item-icon>
                      <v-icon :disabled="storeId === null">{{
                        link.icon
                      }}</v-icon>
                    </v-list-item-icon>
  -->

                    <v-list-item-content>
                      <v-list-item-title>{{ link.title }}</v-list-item-title>
                    </v-list-item-content>
                  </v-list-item>
                </template>
                <template v-else>
                  <v-list-item
                    v-for="link in storeLinksUser"
                    :key="'store-' + link.title"
                    :to="link.path"
                    link
                    :disabled="storeId === null"
                    :class="[
                      {
                        'navigation-drawer-store-menu-store-admin':
                          $auth.isStoreUser
                      }
                    ]"
                  >
                    <!--
                    <v-list-item-icon>
                      <v-icon :disabled="storeId === null">{{
                        link.icon
                      }}</v-icon>
                    </v-list-item-icon>
  -->

                    <v-list-item-content>
                      <v-list-item-title>{{ link.title }}</v-list-item-title>
                    </v-list-item-content>
                  </v-list-item>
                </template>
              </template>
            </v-list-item-group>
          </v-list>
        </v-navigation-drawer>
        <!-- for store admin -->

        <!--Header Bar-->
        <v-app-bar
          app
          color="secondary"
          absolute
          dark
          clipped-left
          class="mb-4"
        >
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
            <v-icon>mdi-menu</v-icon>
          </v-btn>

          <!-- Store Name -->
          <div class="store-name">
            {{ storeName }}
          </div>

          <!--Store Menu-->
          <template
            v-if="
              $auth.isGlobalAdmin || $auth.isStoreAdmin || $auth.isStoreUser
            "
          >
            <v-toolbar-items
              class="ml-9"
              :class="[
                { 'app-bar-store-menu': $auth.isGlobalAdmin },
                { 'app-bar-store-menu-store-admin': $auth.isStoreAdmin },
                { 'app-bar-store-menu-store-admin': $auth.isStoreUser }
              ]"
            >
              <template v-if="!$auth.isStoreUser">
                <v-btn
                  v-for="link in storeLinks"
                  text
                  depressed
                  class="primary-menu px-5"
                  :key="'store-' + link.title"
                  :to="link.path"
                  :disabled="storeId === null"
                >
                  <!--<v-icon :disabled="storeId === null">{{ link.icon }}</v-icon>-->
                  {{ link.title }}
                </v-btn>
              </template>
              <template v-else>
                <v-btn
                  v-for="link in storeLinksUser"
                  text
                  depressed
                  class="primary-menu px-5"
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
          <v-tooltip bottom>
            <template v-slot:activator="{ on, attrs }">
              <v-btn
                icon
                :to="'/admin-settings'"
                class="mr-2"
                v-bind="attrs"
                v-on="on"
              >
                <v-icon size="22">mdi-cog</v-icon>
              </v-btn>
            </template>
            Settings
          </v-tooltip>
          <!-- <v-toolbar-items>
          <v-btn text depressed
          :to="'/admin-settings'"
          class="mr-2"

          >
            <v-icon class="mr-2">mdi-cog</v-icon>
          Settings
          </v-btn>
          </v-toolbar-items> -->
          <v-tooltip bottom>
            <template v-slot:activator="{ on, attrs }">
              <v-btn
                icon
                @click="toggleFullscreen"
                class="mr-4 full-ico"
                v-bind="attrs"
                v-on="on"
              >
                <v-icon v-if="!fullscreen" dark color="background" size="30"
                  >mdi-fullscreen</v-icon
                >
                <v-icon v-else dark color="background" size="30"
                  >mdi-fullscreen-exit</v-icon
                >
              </v-btn>
            </template>
            <span v-if="!fullscreen">View Fullscreen</span>
            <span v-else>Exit Fullscreen</span>
          </v-tooltip>
          <v-menu
            left
            bottom
            offset-y
            v-if="$auth.isAuthenticated"
            transition="slide-y-transition"
          >
            <!-- open-on-hover -->
            <template v-slot:activator="{ on, attrs }">
              <v-avatar size="48" v-bind="attrs" v-on="on"
                ><img :src="$auth.user.picture"
              /></v-avatar>
            </template>

            <v-list>
              <v-list-item to="/profile">
                <v-list-item-icon class="mr-3">
                  <v-icon color="grey lighten-1">mdi-account-circle</v-icon>
                </v-list-item-icon>
                <v-list-item-title>My Profile</v-list-item-title>
              </v-list-item>

              <v-list-item @click="openSupportSite">
                <v-list-item-icon class="mr-3">
                  <v-icon color="grey lighten-1">mdi-help-circle</v-icon>
                </v-list-item-icon>
                <v-list-item-title>Help and Support</v-list-item-title>
              </v-list-item>

              <v-list-item @click="logout">
                <v-list-item-icon class="mr-3">
                  <v-icon color="grey lighten-1">mdi-logout</v-icon>
                </v-list-item-icon>
                <v-list-item-title>Logout</v-list-item-title>
              </v-list-item>
            </v-list>
          </v-menu>
        </v-app-bar>

        <!--Content-->
        <v-main class="background mt-3 pb-5">
          <span v-if="$auth.isGlobalAdmin">{{ setDrawer }}</span>
          <router-view v-show="!$store.getters.isLoading"></router-view>
          <v-overlay v-show="$store.getters.isLoading" opacity="0" z-index="0">
            <div class="load-ico">
              <v-img
                src="../assets/imgs/load_ico.png"
                max-height="25px"
                max-width="28px"
              ></v-img>
            </div>
            <v-progress-circular
              indeterminate
              color="#d8d8d8"
              size="70"
              width="2"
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
              max-height="25px"
              max-width="28px"
            ></v-img>
          </div>
          <v-progress-circular
            indeterminate
            color="#d8d8d8"
            size="70"
            width="2"
          ></v-progress-circular>
        </v-overlay>
      </template>

      <v-snackbar
        v-model="snackbarVisible"
        :timeout="timeout"
        :color="snackbarColor"
        transition="slide-y-reverse-transition"
        dark
        elevation="4"
      >
        {{ snackbarMessage }}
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
      </v-snackbar>
      <Snackbar transition="slide-y-reverse-transition"></Snackbar>
      <Prompt :message="promptMessage" :title="promptTitle" ref="prompt" />
    </v-app>
    <div id="printable"></div>
  </div>
  <!-- </fullscreen> -->
</template>

<script lang="ts">
import Vue from "vue";
import { mapGetters } from "vuex";
import Snackbar from "@/components/Snackbar.vue";
import { getInstance } from "@/auth/index";
import Prompt from "@/components/Prompt.vue";
import fullscreen from "vue-fullscreen";
import DownloadPopup from "@/components/DownloadPopup.vue";
import createAuth0Client from "@auth0/auth0-spa-js";
import LogRocket from "logrocket";
LogRocket.init("tyxmmp/mtmpro");
Vue.use(fullscreen);
// import Hotjar from "vue-hotjar";
// Vue.use(Hotjar, {
//   id: "1954207" // Hotjar Site ID
// });
export default Vue.extend({
  name: "App",
  data: () => ({
    snackbarVisible: false,
    timeout: null,
    snackbarColor: null,
    snackbarMessage: null,
    promptMessage: null,
    promptTitle: null,
    snackbarCloseButton: false,
    fullscreen: false,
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
      //      {
      //        title: "Dashboard",
      //        path: "/store-dashboard",
      //        icon: "mdi-view-dashboard"
      //      },
      {
        title: "Customers",
        path: "/customers",
        icon: "mdi-account-multiple"
      },
      {
        title: "Orders",
        path: "/orders",
        icon: "mdi-folder-multiple"
      }
      // {
      //   title: "Manage Forms",
      //   path: "/manage-forms",
      //   icon: "mdi-file-document-edit-outline"
      // },
      // {
      //   title: "Admin Settings",
      //   path: "/admin-settings",
      //   icon: "mdi-cog"
      // }
    ],
    storeLinksUser: [
      //      {
      //        title: "Dashboard",
      //        path: "/store-dashboard",
      //        icon: "mdi-view-dashboard"
      //      },
      {
        title: "Customers",
        path: "/customers",
        icon: "mdi-account-multiple"
      },
      {
        title: "Orders",
        path: "/orders",
        icon: "mdi-folder-multiple"
      }
    ],
    drawer: false,
    storeName: localStorage.getItem("storeName") || ""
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
    async openSupportSite() {
      const resp = await this.$http.get(
        `${process.env.VUE_APP_BASE_API_URL}/app/help-site-key`
      );
      const token = resp.data;
      this.supportToken = token;
      const url = "https://support.mtmpro.com/?token=" + token;
      window.open(url, "_blank");
    },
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
      vm.snackbarVisible = true;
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
    // toggle() {
    //   this.$refs["fullscreen"].toggle();
    // },
    // fullscreenChange(fullscreen) {
    //   this.fullscreen = fullscreen;
    // },
    toggleFullscreen() {
      if (!document.fullscreenElement) {
        this.fullscreen = fullscreen;
        // document.documentElement.requestFullscreen();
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
        // if (document.exitFullscreen) {
        //   document.exitFullscreen();
        // }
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
  components: { Snackbar, Prompt, DownloadPopup }
});
</script>

<style lang="scss" scoped>
//@import "../scss/typography.css";
.store-name {
  font-family: "Lusitana";
  text-transform: uppercase;
  letter-spacing: 0.1rem;
  font-size: 1.08rem;
  text-shadow: 1px 3px 1px rgba(0, 0, 0, 1);
}
.load-ico {
  position: absolute;
  margin-top: 22px;
  margin-left: 21px;
  opacity: 0.7;
}
.v-snack::v-deep .v-snack__wrapper {
  background-color: rgba(0, 0, 0, 0.75) !important;
  padding: 10px;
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
@media only screen and (max-width: 800px) {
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
  .full-ico {
    display: none;
  }
  .store-name::v-deep {
    font-size: 1rem;
  }
}
</style>
