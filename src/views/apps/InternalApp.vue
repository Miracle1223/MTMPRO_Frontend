<template>
  <!-- <v-container fluid> -->
  <div>
    <!-- <v-app id="screen"> -->
    <template v-if="!$auth.authLoading">
      <!-- <v-navigation-drawer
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
                 
                  <v-list-item-content>
                    <v-list-item-title>{{ link.title }}</v-list-item-title>
                  </v-list-item-content>
                </v-list-item>
              </template>
            </template>
          </v-list-item-group>
        </v-list>
      </v-navigation-drawer> -->

      <!-- MAIN NAV DRAWER -->
      <v-navigation-drawer
        v-model="showMainMenu"
        app
        :mini-variant="!pinNavDrawer && $vuetify.breakpoint.mdAndUp"
        :expand-on-hover="!pinNavDrawer && $vuetify.breakpoint.mdAndUp"
        mini-variant-width="36"
        width="146"
        :permanent="$vuetify.breakpoint.mdAndUp"
        style="z-index: 4"
        class="secondary"
        dark
      >
        <div v-if="$vuetify.breakpoint.mdAndUp" class="mb-6">
          <v-btn icon @click="togglePinNavDrawer"
            ><v-icon
              size="19"
              :class="!pinNavDrawer ? 'iconRotate' : ''"
              color="grey"
              >mdi-backburger
            </v-icon></v-btn
          >
        </div>
        <!-- Add New Button -->
        <!-- <div>
          <v-menu
            right
            bottom
            offset-y
            v-if="$auth.isAuthenticated && storeId"
            transition="slide-y-transition"
            open-on-hover
          >
          
            <template v-slot:activator="{ on, attrs }">
              <div class="mb-4 px-2">
                <v-btn block small depressed v-bind="attrs" v-on="on">
                  <v-icon left size="20">mdi-plus-circle</v-icon>New
                </v-btn>
              </div>
            </template>
            <v-list dense class="py-1">
              <v-list-item selectable @click="$refs.DialogCustomerInfo.open()">
                <v-list-item-title>Customer</v-list-item-title></v-list-item
              >
              <v-list-item @click="$refs.DialogAddOrder.open()">
                <v-list-item-title>Order</v-list-item-title></v-list-item
              >
            </v-list>
          </v-menu>
        </div> -->
        <!-- Global Admin Menu -->
        <template v-if="$auth.isGlobalAdmin">
          <v-card-subtitle class="px-4 pb-2 caps grey--text text--lighten-1"
            >Global</v-card-subtitle
          >
          <v-list class="py-0 main-menu-list" dense>
            <v-list-item
              v-for="link in globalLinks"
              :key="'global-' + link.title"
              :to="link.path"
              link
            >
              <v-list-item-icon class="mr-0">
                <v-icon size="17" color="grey">{{ link.icon }}</v-icon>
              </v-list-item-icon>

              <v-list-item-title>{{ link.title }}</v-list-item-title>
            </v-list-item>
          </v-list>
        </template>

        <!-- Store Menu -->
        <v-card-subtitle
          v-if="$auth.isGlobalAdmin"
          :style="$auth.isGlobalAdmin && !storeId ? 'opacity:.5' : ''"
          class="px-4 pb-2 pt-8 caps grey--text text--lighten-1"
          >Store</v-card-subtitle
        >
        <template
          v-if="
            $auth.isGlobalAdmin ||
            $auth.isStoreOwner ||
            $auth.isStoreAdmin ||
            $auth.isStoreUser
          "
        >
          <v-list
            :disabled="$auth.isGlobalAdmin && !storeId"
            :style="$auth.isGlobalAdmin && !storeId ? 'opacity:.5' : ''"
            class="py-0 main-menu-list"
            dense
          >
            <v-list-item
              v-for="link in filteredStoreLinks"
              :key="'store-' + link.title"
              :to="link.path"
              link
              class="px-2"
            >
              <v-list-item-icon
                class="mr-n1"
                style="transition: none !important"
              >
                <v-icon
                  size="17"
                  color="grey"
                  style="
                    position: absolute;
                    left: 0;
                    font-size: 17px;
                    position: absolute;
                    left: 0px;
                    margin: 2px 0 0 8px;
                  "
                  >{{ link.icon }}</v-icon
                >
              </v-list-item-icon>

              <v-list-item-content class="ml-2">
                <v-list-item-title>{{ link.title }}</v-list-item-title>
              </v-list-item-content>
            </v-list-item>
          </v-list>
        </template>

        <!--Manufacturer Menu-->
        <v-card-subtitle
          v-if="$auth.isGlobalAdmin"
          :style="$auth.isGlobalAdmin && !portalId ? 'opacity:.5' : ''"
          class="px-4 pb-2 pt-8 caps grey--text text--lighten-1"
          >Manufacturer</v-card-subtitle
        >
        <template
          v-if="
            ($auth.isGlobalAdmin && portalId) ||
            $auth.isManufAdmin ||
            $auth.isManufRep
          "
        >
          <v-list
            :disabled="$auth.isGlobalAdmin && !portalId"
            :style="$auth.isGlobalAdmin && !portalId ? 'opacity:.5' : ''"
            class="py-0 main-menu-list"
            dense
          >
            <v-list-item
              v-for="link in manufacturerLinks"
              :key="'portal-' + link.title"
              :to="link.path"
              link
              class="px-2"
            >
              <v-list-item-icon
                class="mr-n1"
                style="transition: none !important"
              >
                <v-icon
                  size="17"
                  color="grey"
                  style="
                    position: absolute;
                    left: 0;
                    font-size: 17px;
                    position: absolute;
                    left: 0px;
                    margin: 2px 0 0 8px;
                  "
                  >{{ link.icon }}</v-icon
                >
              </v-list-item-icon>

              <v-list-item-content class="ml-2">
                <v-list-item-title>{{ link.title }}</v-list-item-title>
              </v-list-item-content>
            </v-list-item>
          </v-list>
        </template>

        <!-- Bottom Append -->
        <template v-slot:append>
          <v-list class="py-0 mb-4 main-menu-list" dense>
            <v-list-item class="pr-0" :to="'/help/1'" link>
              <v-list-item-icon class="mr-0">
                <v-icon size="17" color="grey">mdi-school</v-icon>
              </v-list-item-icon>
              <v-list-item-title>How-to Guide</v-list-item-title>
            </v-list-item>
            <v-list-item
              v-if="$auth.isStoreOwner"
              to="/account"
              class="pl-4 pr-4"
            >
              <v-list-item-icon class="mr-2">
                <v-icon size="17">mdi-store-cog</v-icon>
              </v-list-item-icon>
              <v-list-item-title>Account</v-list-item-title>
            </v-list-item>
            <v-list-item
              link
              :to="
                $auth.isStoreAdmin || $auth.isStoreOwner || $auth.isGlobalAdmin
                  ? '/settings'
                  : $auth.isManufAdmin ||
                    $auth.isManufRep ||
                    $auth.isGlobalAdmin
                  ? '/m/settings'
                  : ''
              "
            >
              <v-list-item-icon class="mr-0">
                <v-icon size="17" color="grey">mdi-cog</v-icon>
              </v-list-item-icon>
              <v-list-item-content>
                <v-list-item-title>Settings</v-list-item-title>
              </v-list-item-content>
            </v-list-item>
            <v-list-item
              v-if="$auth.isGlobalAdmin"
              class="orange darken-4"
              dark
              link
              @click="logout"
            >
              <v-list-item-icon class="mr-0">
                <v-icon size="18" dark>mdi-logout</v-icon>
              </v-list-item-icon>
              <v-list-item-content>
                <v-list-item-title>Logout</v-list-item-title>
              </v-list-item-content>
            </v-list-item>
          </v-list>
        </template>
      </v-navigation-drawer>

      <!-- HEADER BAR -->
      <v-app-bar app absolute color="white" height="46" flat>
        <!-- Hamburger -->
        <v-btn
          v-if="$route.path !== '/' && $vuetify.breakpoint.smAndDown"
          @click.stop="showMainMenu = !showMainMenu"
          icon
          small
          class="ml-1 mr-4"
        >
          <v-icon size="26">mdi-menu</v-icon>
        </v-btn>
        <!-- Store Image -->
        <div
          v-if="storeLogo"
          :style="'background-image: url(' + storeLogo + ')'"
          style="
            width: -webkit-fill-available;
            height: 32px;
            margin-top: 4px;
            background-size: contain;
            background-repeat: no-repeat;
            background-position: center left;
            opacity: 0.9;
          "
        >
          <!-- <v-img v-if="storeLogo" :src="storeLogo" contain height="44"></v-img> -->
        </div>
        <!-- Manage Retail Chip -->
        <div>
          <v-chip
            v-if="$auth.isGlobalAdmin && storeId !== null"
            color="orange darken-4"
            class="mr-3 elevation-2"
            label
            dark
            >Managing #{{ storeId }} - {{ storeName }}
          </v-chip>

          <!-- Manage Mfr Portal Chip -->
          <v-chip
            v-else-if="$auth.isGlobalAdmin && portalId !== null"
            color="orange darken-4"
            class="mr-3 elevation-2"
            label
            dark
            >Managing Portal #{{ portalId }}</v-chip
          >
        </div>
        <div
          class="store-name"
          v-if="!storeLogo && $vuetify.breakpoint.smAndUp && storeId !== null"
        >
          {{ storeName }}
        </div>
        <div
          class="store-name"
          v-else-if="$vuetify.breakpoint.smAndUp && portalId !== null"
        >
          {{ portalName }}
        </div>

        <!--Store Menu-->
        <!-- <template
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
                
                {{ link.title }}
              </v-btn>
            </template>
          </v-toolbar-items>
        </template> -->
        <!--Manufacturer Menu-->
        <!-- <template
          v-else-if="
            ($auth.isGlobalAdmin && portalId) ||
            $auth.isManufAdmin ||
            $auth.isManufRep
          "
        >
          <v-toolbar-items
            v-if="$vuetify.breakpoint.smAndUp"
            :class="
              [
                { 'app-bar-store-menu': $auth.isGlobalAdmin },
                { 'app-bar-store-menu-store-admin': $auth.isManufAdmin },
                { 'app-bar-store-menu-store-admin': $auth.isManufRep },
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
                <v-icon :disabled="storeId === null" size="17" class="mr-2">{{
                  link.icon
                }}</v-icon>
                {{ link.title }}
              </v-btn>
            </template>
          </v-toolbar-items>
        </template> -->
        <v-spacer></v-spacer>
        <!-- Add New Button -->
        <v-menu
          right
          bottom
          offset-y
          v-if="$auth.isAuthenticated && storeId"
          transition="slide-y-transition"
          open-on-hover
        >
          <!-- nudge-bottom="12" -->
          <!-- open-on-click -->
          <template v-slot:activator="{ on, attrs }">
            <div class="mr-5">
              <v-btn depressed v-bind="attrs" v-on="on">
                <v-icon left size="20">mdi-plus</v-icon>New
              </v-btn>
            </div>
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
        <!-- <v-tooltip bottom>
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
              <v-icon size="17">mdi-rocket-launch</v-icon>
            </v-btn>
          </template>
          <span>Help</span>
        </v-tooltip> -->
        <!-- Pin Icon -->
        <v-menu
          v-model="showPinMenu"
          bottom
          offset-y
          persistent
          nudge-bottom="12"
          :close-on-content-click="false"
          transition="slide-y-transition"
          content-class="pin-menu-content"
        >
          <template v-slot:activator="{ on: onMenu }">
            <v-tooltip bottom>
              <template v-slot:activator="{ on: onTooltip }">
                <v-btn
                  v-if="
                    $auth.isStoreUser ||
                    $auth.isStoreAdmin ||
                    $auth.isStoreOwner
                  "
                  icon
                  small
                  v-bind="attrs"
                  v-on="{ ...onMenu, ...onTooltip }"
                  class="toolbar-btn mr-4"
                >
                  <v-icon
                    size="18"
                    style="margin-top: 0.1em"
                    color="grey darken-4"
                    >mdi-pin</v-icon
                  >
                  <v-scale-transition :appear="false"
                    ><div
                      v-if="pinnedOrders.length"
                      class="notify-badge pin-color d-flex align-center justify-center"
                    >
                      {{ pinnedOrders.length }}
                    </div></v-scale-transition
                  >
                </v-btn></template
              >
              <span>Pinned Orders</span>
            </v-tooltip>
          </template>
          <PinnedOrders ref="pinnedOrdersRef" @close="showPinMenu = false" />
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
              <v-icon size="17" style="margin-top: 0.1em" color="grey darken-4"
                >mdi-bell</v-icon
              >
              <v-scale-transition :appear="false"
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
        <!-- <v-tooltip bottom v-if="!$auth.isStoreUser">
          <template v-slot:activator="{ on, attrs }">
            <v-btn
              icon
              small
              :to="
                $auth.isStoreAdmin || $auth.isStoreOwner || $auth.isGlobalAdmin
                  ? '/settings'
                  : $auth.isManufAdmin ||
                    $auth.isManufRep ||
                    $auth.isGlobalAdmin
                  ? '/m/settings'
                  : ''
              "
              v-bind="attrs"
              v-on="on"
              :disabled="storeId === null && portalId === null"
              class="toolbar-btn mr-4"
            >
              <v-icon size="17" style="margin-top: 0.1em">mdi-cog</v-icon>
            </v-btn>
          </template>
          Settings
        </v-tooltip> -->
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
            <v-avatar size="34" v-bind="attrs" v-on="on" class="elevation-2"
              ><img :src="$auth.user.picture" class="img-optimize user"
            /></v-avatar>
          </template>
          <v-card>
            <v-list dense class="pt-0 pb-1">
              <v-list-item style="height: fit-content !important">
                <v-list-item-icon class="mr-2 pt-1 pr-1">
                  <v-avatar size="44">
                    <img :src="$auth.user.picture" class="img-optimize user" />
                  </v-avatar>
                </v-list-item-icon>
                <v-list-item-content
                  class="py-3 pr-3"
                  style="width: min-content"
                >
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
                to="/account"
                class="pl-4 pr-4"
              >
                <v-list-item-icon class="mr-2">
                  <v-icon size="17">mdi-store-cog</v-icon>
                </v-list-item-icon>
                <v-list-item-title>Account Settings </v-list-item-title>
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
              <!-- <v-list-item @click="$router.push('/help/1')" class="pl-4 pr-10">
                <v-list-item-icon class="mr-2">
                  <v-icon size="17">mdi-help-circle-outline</v-icon>
                </v-list-item-icon>
                <v-list-item-title>Help</v-list-item-title>
              </v-list-item> -->
              <!-- <v-list-item @click="logout" class="pl-4 pr-10">
              <v-list-item-icon class="mr-2">
                <v-icon size="17">mdi-swap-horizontal</v-icon>
              </v-list-item-icon>
              <v-list-item-title>Switch User</v-list-item-title>
            </v-list-item> -->
              <v-list-item @click="logout" class="pl-4 pr-10">
                <v-list-item-icon class="mr-2">
                  <v-icon size="17">mdi-logout-variant</v-icon>
                </v-list-item-icon>
                <v-list-item-title>Logout</v-list-item-title>
              </v-list-item>
            </v-list>
          </v-card>
        </v-menu>
      </v-app-bar>

      <!-- Reload Notification -->
      <UpdateReloadModal v-if="isReloadRequired" ref="UpdateReloadModal" />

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
import PinnedOrders from "@/components/store/PinnedOrders.vue";
import VSnackbars from "v-snackbars";
import ServiceWorkerMixin from "@/serviceWorkerMixin.js";
import Vue from "vue";
import { mapGetters, mapActions } from "vuex";
import Snackbar from "@/components/Snackbar.vue";
import Prompt from "@/components/Prompt.vue";
import DownloadPopup from "@/components/DownloadPopup.vue";
import { getSocket } from "@/utils/socket";
import LogRocket from "logrocket";
import { detectAnyAdblocker } from "vue-adblock-detector";
import ADDetector from "a-detector-d";
import UpdateReloadModal from "@/components/UpdateReloadModal.vue";
import checkApp from "@/utils/checkApp";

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
  mixins: [ServiceWorkerMixin, checkApp],
  components: {
    Snackbar,
    Prompt,
    DownloadPopup,
    VSnackbars,
    DialogCustomerInfo,
    DialogAddOrder,
    BillingPrompt,
    Notifications,
    PinnedOrders,
    UpdateReloadModal,
  },
  data: () => ({
    showMainMenu: true,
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
        title: "Retail Accounts",
        path: "/stores",
        icon: "mdi-store",
      },
      {
        title: "Mfr Portals",
        path: "/portals",
        icon: "mdi-monitor-account",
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
        title: "Deployments",
        path: "/deploy",
        icon: "mdi-pen",
      },
    ],
    storeLinks: [
      {
        title: "Home",
        path: "/home",
        icon: "mdi-view-dashboard",
      },
      {
        title: "Customers",
        path: "/customers",
        icon: "mdi-account-circle",
      },
      {
        title: "Orders",
        path: "/orders",
        icon: "mdi-folder-open", //mdi-file-document-multiple-outline
      },

      {
        title: "Garments",
        path: "/garments",
        icon: "mdi-format-list-bulleted-square",
      },
      {
        title: "Calendar",
        path: "/calendar",
        icon: "mdi-calendar-today",
      },
      {
        title: "Fabric Orders",
        path: "/fabric-orders",
        icon: "mdi-content-cut", //$fabricIcon
      },
      // {
      //   title: "Issues",
      //   path: "/issues",
      // },
      // {
      //   title: "Activity",
      //   path: "/activity",
      // },
      // {
      //   title: "Alterations",
      //   path: "/alterations",
      //   icon: "mdi-tag",
      // },
    ],
    manufacturerLinks: [
      {
        title: "Processing",
        path: "/m/processing",
        icon: "mdi-chart-gantt",
      },
      {
        title: "Accounts",
        path: "/m/accounts",
        icon: "mdi-store",
      },
      {
        title: "Shipping",
        path: "/m/shipping",
        icon: "mdi-package-variant-closed",
      },
    ],
    drawer: false,
    notificationMenu: false,
    messages: [],
    objects: [],
    showPinMenu: false,
  }),
  created() {
    this.resetSnackbar();
    // Set initial value based on breakpoint
    this.showMainMenu = this.$vuetify.breakpoint.mdAndUp;
  },
  async mounted() {
    // window.addEventListener("storeName-ls", (event) => {
    //   this.storeName = event["detail"].storage;
    // });
    await this.getUserOption();
    if (this.storeId) {
      this.setStore(await this.fetchStore());
      await this.getStoreNotifications();
      await this.getPinnedOrders(this.$auth.user.sub);
      if (this.isReviewProcess && this.isUseReviewProcess) {
        this.createSocket();
      }
    }
    this.getLatestAppVersion();
    if (this.portalId) {
      this.setPortal(await this.fetchPortal());
    }

    if (this.$auth.isManufAdmin || this.$auth.isManufRep) {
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
      "getLatestAppVersion",
      "setPinNavDrawer",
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
        this.$socket.on("new_version_deployed", () => {
          this.getLatestAppVersion();
        });
      }
    },
    async getUserOption() {
      const vm = this;
      try {
        const resp = await vm.$http.get(
          `/stores/auto-link/${vm.$auth.user.sub}`
        );
        vm.setPinNavDrawer(resp.data.pinNavDrawer);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async togglePinNavDrawer() {
      const vm = this;
      try {
        await vm.$http.post(`/stores/pin-nav-drawer/${vm.$auth.user.sub}`, {
          pinNavDrawer: !vm.pinNavDrawer,
        });
        vm.setPinNavDrawer(!vm.pinNavDrawer);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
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
        timeout: 2600,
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
      } else if (this.$auth.isManufRep) {
        return "manufacturer-rep";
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
      "isReloadRequired",
      "pinNavDrawer",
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
  font-weight: 400;
  // text-shadow: 1px 3px 1px rgba(0, 0, 0, 1);
}
.load-ico {
  // position: absolute;
  margin-top: -4px;
  // margin-left: 21px;
  opacity: 0.7;
}
// .app-bar-store-menu,
// .app-bar-store-menu-store-admin {
//   display: flex;
// }
// .app-bar-hamburger {
//   display: none;
// }
// // for store admin
// .app-bar-hamburger-store-admin,
// .navigation-drawer-store-menu,
// .navigation-drawer-store-menu-store-admin {
//   display: none;
// }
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

.iconRotate {
  transform: rotate(180deg);
}
.main-menu-list::v-deep {
  .theme--dark.v-list-item--active::before {
    opacity: 0.12;
  }
  .v-list-item {
    height: 38px;
    min-height: 38px;

    &.v-list-item--active {
      // set background active color black
      background: black;
      &::before {
        opacity: 0;
      }
    }
  }
}
</style>
