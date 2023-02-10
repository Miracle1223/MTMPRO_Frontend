<template>
  <!-- <v-container fluid> -->
  <div>
    <v-navigation-drawer
      v-model="drawer"
      app
      clipped
      :mini-variant="$auth.isGlobalAdmin && $vuetify.breakpoint.mdAndUp"
      :width="$auth.isGlobalAdmin ? 200 : ''"
      :expand-on-hover="$auth.isGlobalAdmin && $vuetify.breakpoint.mdAndUp"
      :permanent="$auth.isGlobalAdmin && $vuetify.breakpoint.mdAndUp"
      v-if="
        $auth.isAuthenticated &&
        ($auth.isGlobalAdmin ||
          (($auth.isStoreOwner || $auth.isStoreAdmin || $auth.isStoreUser) &&
            $vuetify.breakpoint.width <= 800))
      "
      style="border-right: 1px solid #ddd"
    >
      <v-list class="py-0">
        <v-list-item-group>
          <template v-if="$auth.isGlobalAdmin">
            <template v-for="link in globalLinks">
              <v-list-item :key="'global-' + link.title" :to="link.path" link>
                <v-list-item-icon class="mr-3">
                  <v-icon size="20" color="grey darken-2">{{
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
              $auth.isGlobalAdmin ||
              $auth.isStoreOwner ||
              $auth.isStoreAdmin ||
              $auth.isStoreUser
            "
          >
            <template v-if="$auth.isGlobalAdmin">
              <v-list-item
                :class="[
                  { 'navigation-drawer-store-menu': $auth.isGlobalAdmin },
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
                v-for="link in filteredStoreLinks"
                :key="'store-' + link.title"
                :to="link.path"
                link
                :disabled="storeId === null"
                :class="[
                  { 'navigation-drawer-store-menu': $auth.isGlobalAdmin },
                  {
                    'navigation-drawer-store-menu-store-admin':
                      $auth.isStoreOwner || $auth.isStoreAdmin,
                  },
                  {
                    'navigation-drawer-store-menu-store-admin':
                      $auth.isStoreUser,
                  },
                ]"
              >
                <!-- <v-list-item-icon class="mr-4">
                  <v-icon>{{ link.icon }}</v-icon>
                </v-list-item-icon> -->
                <v-list-item-content>
                  <v-list-item-title>{{ link.title }}</v-list-item-title>
                </v-list-item-content>
              </v-list-item>
            </template>
          </template>
        </v-list-item-group>
      </v-list>
      <template v-slot:append v-if="$auth.isGlobalAdmin">
        <v-list dense class="py-0">
          <v-list-item class="orange darken-4" dark link @click="logout">
            <v-list-item-icon>
              <v-icon size="21" color="white">mdi-logout</v-icon>
            </v-list-item-icon>
            <v-list-item-content>
              <v-list-item-title>Logout</v-list-item-title>
            </v-list-item-content>
          </v-list-item></v-list
        >
      </template>
    </v-navigation-drawer>
    <!-- for store admin -->

    <!--Header Bar-->
    <v-app-bar
      app
      absolute
      color="secondary"
      dark
      clipped-left
      class="mb-4"
      height="46"
      flat
      scr
    >
      <!--         scroll-threshold="100"
      hide-on-scroll -->
      <v-btn
        v-if="$route.path !== '/'"
        @click.stop="drawer = !drawer"
        icon
        small
        :class="[
          'ml-0',
          { 'app-bar-hamburger': $auth.isGlobalAdmin },
          { 'app-bar-hamburger-store-admin': $auth.isStoreAdmin },
          { 'app-bar-hamburger-store-admin': $auth.isStoreOwner },
          { 'app-bar-hamburger-store-admin': $auth.isStoreUser },
        ]"
      >
        <v-icon size="21">mdi-menu</v-icon>
      </v-btn>

      <!-- Store Name -->
      <v-chip
        v-if="$auth.isGlobalAdmin && storeId !== null"
        color="orange darken-4"
        class="mr-3"
        label
        small
        >Managing #{{ storeId }}</v-chip
      >
      <div
        class="store-name"
        v-if="$vuetify.breakpoint.mdAndUp && storeId !== null"
      >
        {{ portalName }}
      </div>

      <!--Store Menu-->
      <template
        v-if="
          $auth.isGlobalAdmin ||
          $auth.isStoreOwner ||
          $auth.isStoreAdmin ||
          $auth.isStoreUser
        "
      >
        <v-toolbar-items
          v-if="$vuetify.breakpoint.smAndUp"
          :class="
            [
              { 'app-bar-store-menu': $auth.isGlobalAdmin },
              { 'app-bar-store-menu-store-admin': $auth.isStoreOwner },
              { 'app-bar-store-menu-store-admin': $auth.isStoreAdmin },
              { 'app-bar-store-menu-store-admin': $auth.isStoreUser },
            ] && $vuetify.breakpoint.mdAndUp
              ? 'ml-9'
              : 'ml-n4'
          "
        >
          <template>
            <v-btn
              v-for="link in filteredStoreLinks"
              text
              depressed
              class="primary-menu px-4"
              :key="'store-' + link.title"
              :to="link.path"
              :disabled="storeId === null"
              :ripple="false"
            >
              <!-- <v-icon :disabled="storeId === null" size="17" class="mr-2">{{
                link.icon
              }}</v-icon> -->
              {{ link.title }}
            </v-btn>
          </template>
        </v-toolbar-items>
      </template>
      <v-spacer></v-spacer>
      <!-- Add New Button -->
      <v-menu
        right
        bottom
        offset-y
        v-if="$auth.isAuthenticated && storeId"
        nudge-bottom="12"
        transition="slide-y-transition"
      >
        <!-- open-on-click -->
        <template v-slot:activator="{ on, attrs }">
          <v-btn
            v-bind="attrs"
            v-on="on"
            dark
            depressed
            small
            class="mr-3"
            color="grey--text text--lighten-3"
          >
            <v-icon left size="16">mdi-plus</v-icon>
            New
          </v-btn>
        </template>
        <v-list dense class="py-1">
          <v-list-item selectable @click="$refs.DialogCustomerInfo.open()">
            <v-list-item-title>Customer</v-list-item-title></v-list-item
          >
          <v-list-item @click="$refs.DialogAddOrder.open()">
            <v-list-item-title>Order</v-list-item-title></v-list-item
          >

          <!-- <v-list-item selectable>
            <v-list-item-title>Alteration</v-list-item-title></v-list-item
          > -->
        </v-list>
      </v-menu>
      <v-tooltip bottom>
        <template v-slot:activator="{ on, attrs }">
          <v-btn
            v-if="!$auth.isGlobalAdmin"
            icon
            small
            :to="'/help/new'"
            v-bind="attrs"
            v-on="on"
            class="toolbar-btn mr-2"
          >
            <v-icon dark color="white" size="16"
              >mdi-help-circle-outline</v-icon
            >
          </v-btn>
        </template>
        <span>Help</span>
      </v-tooltip>
      <v-tooltip bottom v-if="!$auth.isStoreUser">
        <template v-slot:activator="{ on, attrs }">
          <v-btn
            icon
            small
            :to="'/admin-settings'"
            v-bind="attrs"
            v-on="on"
            :disabled="storeId === null"
            class="toolbar-btn"
          >
            <v-icon size="17" style="margin-top: 0.1em">mdi-cog</v-icon>
          </v-btn>
        </template>
        Settings
      </v-tooltip>
      <v-menu
        left
        bottom
        offset-y
        v-if="$auth.isAuthenticated"
        nudge-bottom="12"
        min-width="220"
      >
        <!-- transition="slide-y-transition" -->

        <!-- open-on-click -->
        <template v-slot:activator="{ on, attrs }">
          <v-avatar
            size="30"
            v-bind="attrs"
            v-on="on"
            style="border: 0px white solid"
            class="ml-3"
            ><img :src="$auth.user.picture" class="img-optimize user"
          /></v-avatar>
        </template>

        <v-list dense class="py-0">
          <v-list-item style="height: fit-content !important">
            <v-list-item-icon class="mr-2 pt-1 pr-1">
              <v-avatar size="44">
                <img :src="$auth.user.picture" class="img-optimize user" />
              </v-avatar>
            </v-list-item-icon>
            <v-list-item-content class="py-3 pr-3" style="width: min-content">
              <v-list-item-title
                >{{ $auth.user["https://api.mtmpro.com/firstName"] }}
                {{
                  $auth.user["https://api.mtmpro.com/lastName"]
                }}</v-list-item-title
              >
              <v-list-item-subtitle class="pt-1"
                ><v-chip
                  x-small
                  color="grey lighten-3"
                  v-html="
                    $auth.isStoreOwner
                      ? 'Account Owner'
                      : $auth.isStoreAdmin
                      ? 'Admin'
                      : $auth.isStoreUser
                      ? 'Associate'
                      : $auth.isGlobalAdmin
                      ? 'Global Admin'
                      : ''
                  "
                ></v-chip>
              </v-list-item-subtitle>
            </v-list-item-content>
          </v-list-item>
          <v-divider class="my-1"></v-divider>
          <v-list-item to="/profile" class="pl-4 pr-4">
            <v-list-item-icon class="mr-2">
              <v-icon size="18">mdi-account-edit</v-icon>
            </v-list-item-icon>
            <v-list-item-title>My Profile </v-list-item-title></v-list-item
          >
          <v-list-item
            v-if="$auth.isStoreOwner"
            @click="$refs.BillingPrompt.open()"
            target="_blank"
            class="pl-4 pr-4"
          >
            <v-list-item-icon class="mr-2">
              <v-icon size="17">mdi-credit-card-outline </v-icon>
            </v-list-item-icon>
            <v-list-item-title>Account Billing </v-list-item-title>
          </v-list-item>
          <v-list-item
            v-if="$auth.isStoreAdmin || $auth.isStoreOwner"
            href="https://mtmpro.slack.com"
            target="_blank"
            class="pl-4 pr-4"
          >
            <v-list-item-icon class="mr-2">
              <v-icon size="17">mdi-slack</v-icon>
            </v-list-item-icon>
            <v-list-item-title>Slack Community </v-list-item-title>
          </v-list-item>
          <v-list-item
            @click="$router.push('/help/new')"
            class="mt-1 pl-4 pr-10"
          >
            <v-list-item-icon class="mr-2">
              <v-icon size="17">mdi-help-circle-outline</v-icon>
            </v-list-item-icon>
            <v-list-item-title>Help</v-list-item-title>
          </v-list-item>
          <!-- <v-list-item @click="logout" class="pl-4 pr-10">
            <v-list-item-icon class="mr-2">
              <v-icon size="17">mdi-swap-horizontal</v-icon>
            </v-list-item-icon>
            <v-list-item-title>Switch User</v-list-item-title>
          </v-list-item> -->
          <v-list-item @click="logout" class="pl-4 pr-10 mb-1">
            <v-list-item-icon class="mr-2">
              <v-icon size="17">mdi-logout-variant</v-icon>
            </v-list-item-icon>
            <v-list-item-title>Logout</v-list-item-title>
          </v-list-item>
        </v-list>
      </v-menu>
    </v-app-bar>

    <!--Content-->
    <v-main class="white mb-5">
      <span v-if="$auth.isGlobalAdmin">{{ setDrawer }}</span>

      <router-view v-show="!$store.getters.isLoading"></router-view>
      <v-fade-transition hide-on-leave>
        <v-overlay
          v-show="$store.getters.isLoading"
          opacity="0"
          z-index="0"
          class="transparent"
        >
          <!-- page loader -->
          <div v-if="storeLogo" class="text-center">
            <v-img
              class="img-loader"
              :src="storeLogo"
              max-height="180px"
              max-width="400px"
              contain
            ></v-img>
            <!-- <v-progress-circular
              indeterminate
              color="black"
              style="opacity: 0.1"
              size="30"
              width="2"
              class="mt-4"
            /> -->
          </div>
          <v-progress-circular
            v-if="!storeLogo"
            indeterminate
            color="#e8e8e8"
            size="62"
            width="2"
            class="d-flex align-center justify-center"
          >
            <v-img
              class="d-flex"
              src="../../assets/imgs/load_ico.png"
              max-height="23px"
              max-width="28px"
              contain
              style="margin-top: -2px; margin-left: 1px"
            ></v-img>
          </v-progress-circular>
        </v-overlay>
      </v-fade-transition>
    </v-main>
  </div>
</template>

<script lang="ts">
import { mapGetters, mapActions } from "vuex";
import LogRocket from "logrocket";

export default {
  name: "ManufacturerApp",
  data() {
    return {
      manufacturerLinks: [
        {
          title: "Home",
          path: "/m/receiving",
        },
      ],
      drawer: false,
    };
  },
  async mounted() {
    if (this.portalId) {
      this.setPortal(await this.fetchPortal());
    }

    LogRocket.identify(this.getLogRocketName(), {
      portalId: this.portalId,
    });
  },
  methods: {
    ...mapActions(["setStore"]),
    login() {
      this.$auth.loginWithRedirect();
    },
    // Log the user out
    logout() {
      this.$auth.logout({
        returnTo: window.location.origin,
      });
      localStorage.removeItem("portalIdLocal");
      localStorage.removeItem("portalName");
      localStorage.removeItem("orderId");
    },
    async fetchPortal() {
      const vm = this;
      try {
        const resp = await vm.$http.get(`/m/portals/${vm.portalId}`);
        return resp.data;
      } catch (error) {
        return null;
      }
    },
    getLogRocketName() {
      return (
        this.curPortalName +
        " - " +
        this.$auth.user["https://api.mtmpro.com/firstName"] +
        " " +
        this.$auth.user["https://api.mtmpro.com/lastName"]
      );
    },
    getFullName() {
      return (
        this.$auth.user["https://api.mtmpro.com/firstName"] +
        " " +
        this.$auth.user["https://api.mtmpro.com/lastName"]
      );
    },
    getRole() {
      return this.$auth.user["https://api.mtmpro.com/roles"].includes(
        "mtmproManufAdmin"
      )
        ? "admin"
        : "non-admin";
    },
    loadUsetifulScript() {
      (function (w, d, s) {
        var a = d.getElementsByTagName("head")[0];
        var r = d.createElement("script");
        // @ts-ignore
        r.async = 1;
        r.src = s;
        r.setAttribute("id", "usetifulScript");
        r.dataset.token = "535cbc1a447441083bad089ad1da5581";
        a.appendChild(r);
      })(window, document, "https://www.usetiful.com/dist/usetiful.js");
    },
  },
  computed: {
    ...mapGetters([
      "portalId",
      "portalName",
      "curPortalName",
    ]),
  },
  watch: {
    async portalId(v) {
      if (v == null) {
        this.setPortal(null);
      } else {
        this.setPortal(await this.fetchPortal());
      }
    },
  },
};
</script>
<style lang="scss" scoped>
.img-loader::v-deep {
  .v-image__image {
    background-size: contain;
    filter: saturate(0);
    opacity: 0.15;
    image-rendering: -webkit-optimize-contrast;
  }
}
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
  letter-spacing: 0.18rem;
  font-size: 1rem;
  font-weight: 300;
  // text-shadow: 1px 3px 1px rgba(0, 0, 0, 1);
}
.load-ico {
  // position: absolute;
  margin-top: -4px;
  // margin-left: 21px;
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
  opacity: 1 !important; //0.4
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
