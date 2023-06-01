<template>
  <!-- <v-container fluid> -->
  <div>
    <!-- <v-app id="screen"> -->
    <template v-if="!$auth.authLoading">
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
            { 'app-bar-hamburger-store-admin': $auth.isManufAdmin },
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
        <!-- Portal Name -->
        <v-chip
          v-else-if="$auth.isGlobalAdmin && portalId !== null"
          color="orange darken-4"
          class="mr-3"
          label
          small
          >Managing Portal #{{ portalId }}</v-chip
        >
        <div
          class="store-name"
          v-if="$vuetify.breakpoint.mdAndUp && storeId !== null"
        >
          {{ storeName }}
        </div>
        <div
          class="store-name"
          v-else-if="$vuetify.breakpoint.mdAndUp && portalId !== null"
        >
          {{ portalName }}
        </div>
        <!--Store Menu-->
        <template
          v-if="
            ($auth.isGlobalAdmin && storeId) ||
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
        <!--Manufacturer Menu-->
        <template
          v-else-if="($auth.isGlobalAdmin && portalId) || $auth.isManufAdmin"
        >
          <v-toolbar-items
            v-if="$vuetify.breakpoint.smAndUp"
            :class="
              [
                { 'app-bar-store-menu': $auth.isGlobalAdmin },
                { 'app-bar-store-menu-store-admin': $auth.isManufAdmin },
              ] && $vuetify.breakpoint.mdAndUp
                ? 'ml-9'
                : 'ml-n4'
            "
          >
            <template>
              <v-btn
                v-for="link in manufacturerLinks"
                text
                depressed
                class="primary-menu px-4"
                :key="'portal-' + link.title"
                :to="link.path"
                :disabled="portalId === null"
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
              class="mr-5"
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
              :to="'/help/1'"
              v-bind="attrs"
              v-on="on"
              class="toolbar-btn mr-3"
            >
              <v-icon dark color="white" size="16"
                >mdi-help-circle-outline</v-icon
              >
            </v-btn>
          </template>
          <span>Help</span>
        </v-tooltip>
        <!-- Pin Icon -->
        <v-menu
          bottom
          offset-y
          persistent
          nudge-bottom="12"
          :close-on-content-click="false"
          transition="slide-y-transition"
        >
          <template v-slot:activator="{ on, attrs }">
            <v-btn icon small v-bind="attrs" v-on="on" class="toolbar-btn mr-4">
              <v-icon size="18" style="margin-top: 0.1em">mdi-pin</v-icon>
              <v-scale-transition appear="false"
                ><div
                  v-if="pinnedOrders.length"
                  class="notify-badge pin-color d-flex align-center justify-center"
                >
                  {{ pinnedOrders.length }}
                </div></v-scale-transition
              >
            </v-btn>
          </template>
          <v-card
            flat
            max-width="400"
            min-width="400"
            width="400"
            class="mb-0 pin-container"
          >
            <v-list dense class="my-0">
              <draggable
                v-if="pinnedOrders.length"
                :list="pinnedOrders"
                animation="200"
                :options="{ animation: 200, scroll: true, group: 'my-group' }"
                handle=".handle"
                force-fallback="true"
                @change="updateDragSortOrder"
              >
                <transition-group name="field" tag="div">
                  <v-list-item
                    v-for="pinnedOrder in pinnedOrders"
                    :key="pinnedOrder.id"
                    class="px-2"
                    @click="navigateToOrder(pinnedOrder, storeId)"
                  >
                    <v-list-item-content
                      style="max-width: 20px; margin-right: 8px"
                    >
                      <v-icon class="handle move vertical" size="20"
                        >mdi-drag-vertical</v-icon
                      >
                    </v-list-item-content>
                    <v-list-item-content style="min-width: 150px">
                      <v-list-item-title class="font-weight-bold">
                        {{ pinnedOrder.order.customer | name }}
                      </v-list-item-title>
                    </v-list-item-content>
                    <v-list-item-content>
                      <v-list-item-title>
                        {{ pinnedOrder.order.createdDate | filteredDate1 }}
                      </v-list-item-title>
                    </v-list-item-content>
                    <!-- <v-list-item-content>
                      <v-list-item-title>
                        {{ `${storeId}${pinnedOrder.order.aliasId}` }}
                      </v-list-item-title>
                    </v-list-item-content> -->
                    <v-list-item-content>
                      <v-list-item-title>
                        {{ pinnedOrder.order.garments.length
                        }}<span class="ml-1">garments</span>
                      </v-list-item-title>
                    </v-list-item-content>
                    <v-list-item-action
                      style="max-width: max-content"
                      class="ml-0"
                      ><v-btn
                        icon
                        text
                        small
                        @click.stop="unpinOrder(pinnedOrder)"
                        ><v-icon size="18">mdi-pin-off</v-icon></v-btn
                      ></v-list-item-action
                    >
                  </v-list-item>
                </transition-group>
              </draggable>
              <v-card-text v-else>No pinned orders</v-card-text>
            </v-list>
          </v-card>
        </v-menu>
        <!-- Notification Icon -->
        <v-menu
          left
          bottom
          offset-y
          persistent
          v-model="notificationMenu"
          v-if="$auth.isAuthenticated && isReviewProcess"
          nudge-bottom="12"
          :close-on-content-click="false"
          transition="slide-y-transition"
        >
          <template v-slot:activator="{ on, attrs }">
            <v-btn icon small v-bind="attrs" v-on="on" class="toolbar-btn mr-4">
              <v-icon size="17" style="margin-top: 0.1em">mdi-bell</v-icon>
              <v-scale-transition appear="false"
                ><div
                  class="notify-badge unread-color d-flex align-center justify-center"
                  v-if="hasUnreadNotifications"
                >
                  {{ numberOfUnreadNotifications }}
                </div></v-scale-transition
              >
            </v-btn>
          </template>
          <Notifications v-if="notificationMenu" ref="notifications" />
        </v-menu>
        <v-tooltip bottom v-if="!$auth.isStoreUser">
          <template v-slot:activator="{ on, attrs }">
            <v-btn
              icon
              small
              :to="'/admin-settings'"
              v-bind="attrs"
              v-on="on"
              :disabled="storeId === null"
              class="toolbar-btn mr-4"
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
          transition="slide-y-transition"
        >
          <!-- transition="slide-y-transition" -->

          <!-- open-on-click -->
          <template v-slot:activator="{ on, attrs }">
            <v-avatar
              size="30"
              v-bind="attrs"
              v-on="on"
              style="border: 0px white solid"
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
            <v-list-item @click="$router.push('/help/1')" class="pl-4 pr-10">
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

        <router-view
          v-show="!$store.getters.isLoading"
          :key="routerKey"
        ></router-view>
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
      <download-popup></download-popup>
    </template>
    <template v-else>
      <!-- Overlay fix -->
      <v-overlay>
        <div class="d-flex align-center justify-center">
          <div class="load-ico d-flex">
            <v-img
              src="../../assets/imgs/load_ico.png"
              max-height="18px"
              max-width="24px"
            ></v-img>
          </div>
          <v-progress-circular
            class="d-flex"
            indeterminate
            color="#eee"
            size="62"
            width="2"
          ></v-progress-circular>
        </div>
      </v-overlay>
    </template>
    <!-- <v-snackbars
      :messages.sync="messages"
      color="rgba(0, 0, 0, 0.75)"
      :timeout="timeout"
      bottom
      center
      transition="slide-y-reverse-transition"
    >
      <template v-slot:action="{ close, index, message, id }">
        <v-btn text @click="close()" class="d-none">Close</v-btn>
      </template>
    </v-snackbars> -->
    <v-snackbars
      :objects.sync="objects"
      color="rgba(0, 0, 0, 0.75)"
      :timeout="timeout"
      bottom
      center
      transition="slide-y-reverse-transition"
    >
      <template v-slot:default="{ message }">
        <span v-if="message != 'download'">{{ message }}</span>
        <div class="d-flex align-center" v-else>
          <span class="d-flex">Generating PDF</span
          ><v-progress-circular
            class="d-flex ml-auto"
            style="margin-top: -2px"
            indeterminate
            color="success lighten-2"
            size="19"
            width="2"
          ></v-progress-circular>
        </div>
      </template>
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
    <!-- </v-app> -->
    <div id="printable"></div>
    <DialogCustomerInfo
      ref="DialogCustomerInfo"
      @customerCreated="addNewCustomer"
    />
    <DialogAddOrder ref="DialogAddOrder" />
    <BillingPrompt ref="BillingPrompt" />
  </div>
</template>

<script lang="ts">
import BillingPrompt from "@/components/store/BillingPromptModal.vue";
import DialogCustomerInfo from "@/components/store/DialogCustomerInfo.vue";
import DialogAddOrder from "@/components/store/DialogAddOrder.vue";
import Notifications from "@/components/Notifications.vue";
import VSnackbars from "v-snackbars";
import ServiceWorkerMixin from "@/serviceWorkerMixin.js";
import Vue from "vue";
import { mapGetters, mapActions } from "vuex";
import Snackbar from "@/components/Snackbar.vue";
import Prompt from "@/components/Prompt.vue";
import DownloadPopup from "@/components/DownloadPopup.vue";
import { getSocket } from "@/utils/socket";
import { filters } from "@/utils/utils";
import LogRocket from "logrocket";
import { detectAnyAdblocker } from "vue-adblock-detector";
import ADDetector from "a-detector-d";
import draggable from "vuedraggable";

LogRocket.init("tyxmmp/mtmpro");
// Vue.use(VTooltip, {
//   defaultTrigger: window.innerWidth > 768 ? 'hover focus click' : 'click'
// })
// import Hotjar from "vue-hotjar";
// Vue.use(Hotjar, {
//   id: "1954207" // Hotjar Site ID
// });
import { openSupportSite } from "@/utils/supportSite";
export default Vue.extend({
  name: "App",
  mixins: [ServiceWorkerMixin],
  filters,
  components: {
    draggable,
    Snackbar,
    Prompt,
    DownloadPopup,
    VSnackbars,
    DialogCustomerInfo,
    DialogAddOrder,
    BillingPrompt,
    Notifications,
  },
  data: () => ({
    snackbarVisible: false,
    timeout: 2800,
    snackbarColor: null,
    snackbarMessage: null,
    promptMessage: null,
    promptTitle: null,
    snackbarCloseButton: false,
    globalLinks: [
      // {
      //   title: "Dashboard",
      //   path: "/global-dashboard",
      //   icon: "mdi-view-dashboard"
      // },
      {
        title: "Accounts",
        path: "/stores",
        icon: "mdi-account-supervisor",
      },
      {
        title: "Manufacturers",
        path: "/manufacturers",
        icon: "mdi-factory",
      },
      {
        title: "Garments",
        path: "/garment-types",
        icon: "mdi-tshirt-v",
      },
      {
        title: "Managed Forms",
        path: "/managed-forms",
        icon: "mdi-decagram",
      },
      {
        title: "Fabric Suppliers",
        path: "/fabric-sources",
        icon: "mdi-sheep",
      },
      {
        title: "Alterations",
        path: "/alterations",
        icon: "mdi-tag",
      },
      {
        title: "Mfr Portals",
        path: "/portals",
        icon: "mdi-factory",
      },
    ],
    storeLinks: [
      {
        title: "Home",
        path: "/home",
      },
      {
        title: "Customers",
        path: "/customers",
      },
      {
        title: "Orders",
        path: "/orders",
      },

      {
        title: "Garments",
        path: "/garments",
      },
      {
        title: "Calendar",
        path: "/calendar",
      },
      {
        title: "Fabric Orders",
        path: "/fabric-orders",
      },
      // {
      //   title: "Alterations",
      //   path: "/alterations",
      //   icon: "mdi-tag",
      // },
    ],
    manufacturerLinks: [
      {
        title: "Processing",
        path: "/m/receiving",
      },
    ],
    drawer: false,
    notificationMenu: false,
    messages: [],
    objects: [],
  }),
  created() {
    this.resetSnackbar();
  },
  async mounted() {
    // window.addEventListener("storeName-ls", (event) => {
    //   this.storeName = event["detail"].storage;
    // });
    if (this.storeId) {
      this.setStore(await this.fetchStore());
      await this.getStoreNotifications();
      await this.getPinnedOrders(this.$auth.user.sub);
      if (this.isReviewProcess && this.isUseReviewProcess) {
        this.createSocket();
      }
    }
    if (this.portalId) {
      this.setPortal(await this.fetchPortal());
    }

    if (this.$auth.isManufAdmin) {
      LogRocket.identify(this.getLogRocketName(), {
        portalId: this.portalId,
      });
    } else {
      LogRocket.identify(this.getLogRocketName(), {
        storeId: this.storeId,
      });
    }
    // @ts-ignore
    window.usetifulTags = {
      userId: this.getFullName(),
      role: this.getRole(),
    };
    this.loadUsetifulScript();
    this.detectAdblocker();
  },
  methods: {
    ...mapActions([
      "setStore",
      "setPortal",
      "addNotification",
      "setNotifications",
      "setNotificationRead",
      "removeNotification",
      "getPinnedOrders",
      "pinOrder",
      "updateOrder",
    ]),
    createSocket() {
      this.$socket = getSocket(this.$auth.user.sub);
      if (this.$socket) {
        this.$socket.on("connect", () => {
          console.log("socket connected");
        });
        this.$socket.on("review_requested", (data) => {
          console.log(data);
          this.addNotification(data);
        });
        this.$socket.on("read_updated", (data) => {
          this.setNotificationRead(data);
        });
        this.$socket.on("notification_deleted", (data) => {
          this.removeNotification(data);
        });
      }
    },
    navigateToOrder(pinnedOrder, storeId) {
      const orderAliasId = pinnedOrder.order.aliasId;
      this.$router.push(`/orders/${storeId}/${orderAliasId}`);
    },
    login() {
      this.$auth.loginWithRedirect();
    },
    // Log the user out
    logout() {
      this.$auth.logout({
        returnTo: window.location.origin,
      });
      localStorage.removeItem("storeIdLocal");
      localStorage.removeItem("portalIdLocal");
      localStorage.removeItem("storeName");
      localStorage.removeItem("orderId");
    },
    addNewCustomer(cust) {
      if (!cust.isUserDeActive) {
        this.$router.push("/customers/" + cust.id + "?tab=orders");
      } else {
        const obj = {
          message:
            "Please contact your company administrator to see your customers",
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
    },
    // openSnackbar(obj) {
    //   const vm = this;
    //   vm.snackbarMessage = obj.message;
    //   vm.snackbarColor = obj.color;
    //   if (obj.timeout) {
    //     vm.timeout = obj.timeout;
    //   } else {
    //     vm.timeout = 2800;
    //   }
    //   // vm.snackbarVisible = true;
    //   this.messages.push(obj.message);
    //   setTimeout(() => {
    //     vm.resetSnackbar();
    //   }, vm.timeout);
    // },
    openSnackbar(obj) {
      const vm = this;
      // vm.snackbarVisible = true;
      const payload: any = {
        message: obj.message,
        timeout: 2800,
        color: "rgba(0, 0, 0, 0.75)",
      };
      if (obj.timeout) {
        payload.timeout = obj.timeout;
      }
      if (obj.isDownload) {
        obj.color = "rgba(0, 0, 0, 0.75)";
        this.objects.push(obj);
      } else {
        this.objects.push(payload);
      }
      setTimeout(() => {
        vm.resetSnackbar();
      }, vm.timeout);
    },
    removeSnackbar(obj) {
      const index = this.objects.indexOf(obj);
      if (index >= 0) {
        this.objects.splice(index, 1);
      }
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
    async fetchStore() {
      const vm = this;
      try {
        const resp = await vm.$http.get(`/stores/${vm.storeId}`);
        return resp.data;
      } catch (error) {
        return null;
      }
    },
    async getStoreNotifications() {
      const vm = this;
      if (!vm.storeId) {
        return;
      }
      try {
        const resp = await vm.$http.get(`/stores/notifications/${vm.storeId}`);
        vm.setNotifications(resp.data);
      } catch (error) {
        const obj = {
          message: "Failed to fetch notfications",
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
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
        this.curStoreName +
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
      if (this.$auth.isGlobalAdmin) {
        return "global-admin";
      } else if (this.$auth.isStoreAdmin || this.$auth.isStoreOwner) {
        return "store-admin";
      } else if (this.$auth.isManufAdmin) {
        return "manufacturer-admin";
      } else {
        return "non-admin";
      }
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
    async detectAdblocker() {
      const isDetected = await detectAnyAdblocker();
      const isAdBlockerOn = await ADDetector();

      if (isDetected || isAdBlockerOn) {
        const obj = {
          message:
            "To take full advantage of all the features and functionality of MTMPRO, please make sure your ad blocker is disabled for this site.",
          color: "error",
          timeout: 8000,
        };
        this.openSnackbar(obj);
      }
    },
    getCustomerName(pinnedOrder) {
      const customer = pinnedOrder.order.customer;
      return `${customer.firstName} ${customer.lastName}`;
    },
    async unpinOrder(pinnedOrder) {
      await this.pinOrder({
        userId: this.$auth.user.sub,
        orderId: pinnedOrder.order.id,
        isPinned: false,
      });
      await this.getPinnedOrders(this.$auth.user.sub);
    },
    async updateDragSortOrder() {
      await this.updateOrder(this.pinnedOrders.map((po) => po.id));
      await this.getPinnedOrders(this.$auth.user.sub);
    },
  },
  computed: {
    ...mapGetters([
      "storeId",
      "storeLogo",
      "isPOEnabled",
      "isReviewProcess",
      "isUseReviewProcess",
      "storeName",
      "curStoreName",
      "isCalendarEnabled",
      "portalId",
      "portalName",
      "curPortalName",
      "hasUnreadNotifications",
      "numberOfUnreadNotifications",
      "pinnedOrders",
    ]),
    routerKey() {
      if (this.$route.name === "orders-details") {
        return this.$route.path;
      }
      return "router-view";
    },
    filteredStoreLinks() {
      let links = [...this.storeLinks];

      if (!this.isPOEnabled || this.$auth.isStoreUser) {
        links = links.filter((link) => link.path != "/fabric-orders");
      }
      if (!this.isCalendarEnabled) {
        links = links.filter((link) => link.path != "/calendar");
      }

      return links;
    },
    setDrawer() {
      const vm = this;
      vm.drawer = true;
      return "";
    },
  },
  watch: {
    async storeId(v) {
      if (v == null) {
        this.setStore(null);
        this.setNotifications([]);
      } else {
        this.setStore(await this.fetchStore());
        this.getStoreNotifications();
        this.getPinnedOrders(this.$auth.user.sub);
        if (this.isReviewProcess && this.isUseReviewProcess) {
          this.createSocket();
        }
      }
    },
    async portalId(v) {
      if (v == null) {
        this.setPortal(null);
      } else {
        this.setPortal(await this.fetchPortal());
      }
    },
  },
});
</script>
<style lang="scss" scoped>
.pin-container {
  .custom-list-container {
    max-height: 300px; /* Adjust the value as needed */
    overflow: auto;
  }
  .v-list-item__title {
    font-size: 0.82rem !important;
    &.font-weight-bold {
      font-weight: 600 !important;
    }
  }
}
.img-loader::v-deep {
  .v-image__image {
    background-size: contain;
    filter: saturate(0);
    opacity: 0.12;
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
