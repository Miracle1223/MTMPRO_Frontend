<template>
  <!-- <v-container fluid> -->
  <div :class="{ 'has-warning-bar': showPaymentDeclinedWarning }">
    <!-- <v-app id="screen"> -->
    <template v-if="!$auth.authLoading">
      <!-- Global warning bar (sits above the v-app-bar, sticky to top on scroll) -->
      <div
        v-if="showPaymentDeclinedWarning"
        class="global-warning-bar"
        role="alert"
      >
        <v-icon class="global-warning-bar__icon" color="white" size="18">
          mdi-alert
        </v-icon>
        <span class="global-warning-bar__text">
          There is an issue with your current payment method. Please update your
          billing info to prevent any interruption to your service.
        </span>
        <v-btn class="ml-4" small @click="goToBilling">Update Billing</v-btn>
      </div>
      <!-- MAIN NAV DRAWER -->
      <v-navigation-drawer
        v-model="showMainMenu"
        app
        :mini-variant="!pinNavDrawer && $vuetify.breakpoint.mdAndUp"
        :expand-on-hover="!pinNavDrawer && $vuetify.breakpoint.mdAndUp"
        mini-variant-width="62"
        width="170"
        :permanent="$vuetify.breakpoint.mdAndUp"
        style="z-index: 7"
        class="secondary menu-min-width custom-scroll"
        dark
      >
        <div v-if="$vuetify.breakpoint.mdAndUp" class="mb-4 mt-2 px-3">
          <v-btn icon @click="togglePinNavDrawer">
            <v-icon
              size="19"
              :class="!pinNavDrawer ? 'iconRotate' : ''"
              color="grey"
            >
              mdi-backburger
            </v-icon>
          </v-btn>
          <v-btn
            v-if="pinNavDrawer && $auth.isGlobalAdmin"
            icon
            @click="setIsGlobal(!hideGlobalUi)"
          >
            <v-icon size="19" color="grey">
              tests
              {{ hideGlobalUi ? 'mdi-earth-plus' : 'mdi-earth-off' }}
            </v-icon>
          </v-btn>
        </div>

        <!-- Global Admin Menu -->
        <template v-if="$auth.isGlobalAdmin && !hideGlobalUi">
          <v-card-subtitle
            class="px-3 pt-0 pb-2 caps grey--text text--darken-1 mt-n4"
          >
            Global
          </v-card-subtitle>
          <v-list class="py-0 main-menu-list padded" dense dark>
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

        <!-- Retailer Menu -->
        <template
          v-if="
            ($auth.isGlobalAdmin && storeId) ||
            $auth.isStoreOwner ||
            $auth.isStoreAdmin ||
            $auth.isStoreUser
          "
        >
          <v-card-subtitle
            v-if="$auth.isGlobalAdmin && storeId && !hideGlobalUi"
            class="px-3 pb-2 caps grey--text text--darken-1"
          >
            Store
          </v-card-subtitle>
          <v-list class="py-0 main-menu-list padded" dense dark>
            <template v-for="link in filteredStoreLinks">
              <v-card-subtitle
                v-if="link.header"
                :key="'store-header-' + link.title"
                class="px-3 pb-2 caps grey--text text--darken-1"
              >
                {{ link.header }}
              </v-card-subtitle>
              <v-list-item
                :key="'store-' + link.title"
                :to="link.path"
                :exact="link.exact"
                link
                class="px-2"
              >
                <v-list-item-icon>
                  <v-icon size="17" color="grey">{{ link.icon }}</v-icon>
                </v-list-item-icon>
                <v-list-item-content>
                  <v-list-item-title>{{ link.title }}</v-list-item-title>
                </v-list-item-content>
              </v-list-item>
            </template>
          </v-list>
        </template>

        <!--Manufacturer Menu-->
        <template
          v-if="
            ($auth.isGlobalAdmin && portalId) ||
            $auth.isManufAdmin ||
            $auth.isManufRep
          "
        >
          <v-card-subtitle
            v-if="$auth.isGlobalAdmin && portalId && !hideGlobalUi"
            class="px-4 pb-2 pt-8 caps grey--text text--darken-1"
          >
            Manufacturer
          </v-card-subtitle>
          <v-list class="py-0 main-menu-list padded" dense dark>
            <v-list-item
              v-for="link in manufacturerLinks"
              :key="'portal-' + link.title"
              :to="link.path"
              link
              class="px-2"
            >
              <v-list-item-icon>
                <v-icon size="17" color="grey">{{ link.icon }}</v-icon>
              </v-list-item-icon>
              <v-list-item-content>
                <v-list-item-title>{{ link.title }}</v-list-item-title>
              </v-list-item-content>
            </v-list-item>
          </v-list>
        </template>

        <!-- Bottom Append -->
        <template v-slot:append>
          <v-list class="py-0 mb-4 main-menu-list padded" dense dark>
            <!-- <v-list-item style="border: 1px grey solid" class="mb-2">
              <v-list-item-content>
                <v-list-item-title class="px-0"
                  ><span class="explainer">Give 100 Get 100</span>
                </v-list-item-title></v-list-item-content
              >
            </v-list-item> -->
            <v-card-subtitle
              v-if="
                $auth.isStoreAdmin ||
                $auth.isStoreOwner ||
                ($auth.isGlobalAdmin && storeId)
              "
              class="px-3 pb-2 caps grey--text text--darken-1"
            >
              Support
            </v-card-subtitle>
            <v-list-item
              v-if="$auth.isAuthenticated"
              class="px-2"
              link
              @click="showChangelogDrawer = true"
            >
              <v-list-item-icon>
                <v-icon size="17" color="grey">mdi-bullhorn</v-icon>
              </v-list-item-icon>
              <v-list-item-title>Changelog</v-list-item-title>
              <div
                v-if="changelogUnreadCount > 0"
                class="menu-badge menu-badge--changelog"
              >
                {{ changelogUnreadCount > 99 ? '99+' : changelogUnreadCount }}
              </div>
            </v-list-item>
            <v-list-item
              v-if="
                $auth.isStoreAdmin ||
                $auth.isStoreOwner ||
                ($auth.isGlobalAdmin && storeId)
              "
              class="px-2"
              :to="'/support'"
              link
            >
              <v-list-item-icon>
                <v-icon size="17" color="grey">mdi-lifebuoy</v-icon>
              </v-list-item-icon>
              <v-list-item-title>Support</v-list-item-title>
            </v-list-item>
            <v-list-item
              v-if="
                $auth.isStoreAdmin ||
                $auth.isStoreOwner ||
                ($auth.isGlobalAdmin && storeId)
              "
              class="px-2"
              :to="'/tutorial-sales'"
              link
            >
              <v-list-item-icon>
                <v-icon size="17" color="grey">mdi-school</v-icon>
              </v-list-item-icon>
              <v-list-item-title>Tutorials</v-list-item-title>
            </v-list-item>
            <v-list-item
              v-if="
                $auth.isManufAdmin ||
                $auth.isManufRep ||
                ($auth.isGlobalAdmin && portalId)
              "
              class="px-2"
              :to="'/m/archive'"
              link
            >
              <v-list-item-icon>
                <v-icon size="17" color="grey">mdi-archive</v-icon>
              </v-list-item-icon>
              <v-list-item-title>Archive</v-list-item-title>
            </v-list-item>

            <v-card-subtitle
              v-if="
                $auth.isStoreAdmin ||
                $auth.isStoreOwner ||
                ($auth.isGlobalAdmin && storeId) ||
                $auth.isManufAdmin ||
                $auth.isManufRep ||
                ($auth.isGlobalAdmin && portalId)
              "
              class="px-3 pb-2 caps grey--text text--darken-1"
            >
              Settings
            </v-card-subtitle>
            <v-list-item
              v-if="
                $auth.isStoreAdmin ||
                $auth.isStoreOwner ||
                ($auth.isGlobalAdmin && storeId) ||
                $auth.isManufAdmin ||
                $auth.isManufRep ||
                ($auth.isGlobalAdmin && portalId)
              "
              link
              :to="
                $auth.isStoreAdmin ||
                $auth.isStoreOwner ||
                ($auth.isGlobalAdmin && storeId)
                  ? '/settings'
                  : $auth.isManufAdmin ||
                    $auth.isManufRep ||
                    ($auth.isGlobalAdmin && portalId)
                  ? '/m/settings'
                  : ''
              "
              class="px-2"
            >
              <v-list-item-icon>
                <v-icon size="17" color="grey">mdi-cog</v-icon>
              </v-list-item-icon>
              <v-list-item-content>
                <v-list-item-title>Settings</v-list-item-title>
              </v-list-item-content>
            </v-list-item>
            <v-list-item
              v-if="$auth.isStoreOwner || ($auth.isGlobalAdmin && storeId)"
              to="/account"
              class="px-2"
            >
              <v-list-item-icon>
                <v-icon size="17" color="grey">mdi-store-cog</v-icon>
              </v-list-item-icon>
              <v-list-item-title>Account</v-list-item-title>
              <div v-if="billingWarning" class="menu-badge menu-badge--alert">
                !
              </div>
            </v-list-item>
            <v-list-item
              v-if="$auth.isGlobalAdmin && !hideGlobalUi"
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
        <!-- Manage Retail Chip -->
        <div>
          <v-chip
            v-if="$auth.isGlobalAdmin && storeId !== null && !hideGlobalUi"
            color="orange darken-4"
            class="mr-3"
            label
            dark
          >
            Managing #{{ storeId }} - {{ storeName }}
          </v-chip>

          <!-- Manage Mfr Portal Chip -->
          <v-chip
            v-else-if="
              $auth.isGlobalAdmin && portalId !== null && !hideGlobalUi
            "
            color="orange darken-4"
            class="mr-3"
            label
            dark
          >
            Managing Portal #{{ portalId }}
          </v-chip>
        </div>
        <!-- Store Image -->
        <div
          v-if="storeLogo"
          :style="'background-image: url(' + storeLogo + ')'"
          class="toolbar-logo-container"
        ></div>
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

        <v-spacer></v-spacer>
        <!-- Trial Period -->
        <!-- <v-card v-if="daysLeft" flat class="ml-auto">
          <v-card-text class="pa-0">
            <v-progress-circular
              :color="progressColor"
              size="58"
              width="7"
              :value="progressPercentage"
              :rotate="rotateValue"
              ><span class="font-weight-bold">{{
                daysLeft
              }}</span></v-progress-circular
            >
            <span class="ml-2">days remaining in your trial period</span>
          </v-card-text>
        </v-card> -->

        <v-card
          v-if="storeId && daysLeft"
          flat
          class="mr-2 trial-timer-notice"
          style="height: 58px"
        >
          <!--  && daysLeft -->
          <v-card-text
            class="px-4 d-flex flex-row align-center"
            style="
              width: max-content;
              height: 100%;
              padding-top: 0;
              padding-bottom: 0;
            "
          >
            <v-progress-circular
              :color="progressColor"
              size="40"
              width="5"
              class="trial-timer"
              :value="progressPercentage"
              :rotate="rotateValue"
            >
              <span class="font-weight-bold" style="font-size: 0.75rem">
                {{ daysLeft }}
              </span>
            </v-progress-circular>
            <div class="ml-2" style="font-size: 0.725rem">
              <div style="text-wrap: nowrap">
                days remaining in your Premier trial period
              </div>
              <help-link
                path="premier-trial"
                content="Get the most out of Premier"
                style="margin-top: -6px"
              ></help-link>
            </div>
          </v-card-text>
        </v-card>

        <!-- Premier Trial static banner for Free Tier / hides on phone -->
        <v-card
          v-if="
            $auth.isAuthenticated &&
            storeId &&
            isFreeTier &&
            isOnPremierTrial &&
            $vuetify.breakpoint.smAndUp
          "
          flat
          class="mr-2 premier-trial-static-notice"
          style="height: 58px"
        >
          <v-card-text
            class="px-4 d-flex flex-row align-center"
            style="
              width: max-content;
              height: 100%;
              padding-top: 0;
              padding-bottom: 0;
            "
          >
            <v-progress-circular
              color="amber accent-4"
              size="40"
              width="5"
              :value="(premiumTrialDaysRemaining / maxDays) * 100"
              class="trial-timer"
            >
              <span
                class="font-weight-bold white--text"
                style="font-size: 0.75rem"
              >
                {{ premiumTrialDaysRemaining }}
              </span>
            </v-progress-circular>
            <div class="ml-2" style="font-size: 0.725rem">
              <div
                style="
                  text-wrap: nowrap;
                  color: rgba(255, 255, 255, 0.9) !important;
                  font-weight: 500;
                "
              >
                days remaining in your Premier trial period
              </div>
              <help-link
                path="premier-trial"
                content="Get the most out of Premier"
                theme="ad"
                style="margin-top: -6px"
              ></help-link>
            </div>
          </v-card-text>
        </v-card>

        <!-- Freemium garment count / hides on phone -->
        <v-card
          v-if="
            $auth.isAuthenticated &&
            storeId &&
            isFreeTier &&
            $vuetify.breakpoint.smAndUp
          "
          flat
          class="mr-4 free-tier-notice"
          style="height: 58px"
        >
          <v-card-text
            class="px-4 d-flex flex-row align-center"
            style="
              width: max-content;
              height: 100%;
              padding-top: 0;
              padding-bottom: 0;
            "
          >
            <div>
              <v-card-subtitle
                class="caps white--text pa-0"
                style="
                  color: rgba(255, 255, 255, 0.9) !important;
                  font-weight: 400 !important;
                "
              >
                Free Tier
              </v-card-subtitle>
              <template v-if="garmentsCount < 10">
                <v-progress-linear
                  color="white"
                  :value="(garmentsCount / 10) * 100"
                  height="2"
                ></v-progress-linear>
                <div
                  class="explainer mt-1"
                  style="
                    color: rgba(255, 255, 255, 0.9);
                    font-size: 0.725rem !important;
                  "
                >
                  {{ 10 - garmentsCount }} free garments left in
                  {{ new Date().toLocaleString('default', { month: 'long' }) }}
                </div>
              </template>
              <template
                v-else-if="$auth.isAuthenticated && storeId && isFreeTier"
              >
                <div
                  class="explainer"
                  style="
                    color: rgba(255, 255, 255, 0.9);
                    font-size: 0.725rem !important;
                    margin-top: -3px;
                    line-height: 1.2 !important;
                    margin-bottom: 3px;
                  "
                >
                  You have reached the limit of garments
                  <br />
                  for this month. Upgrade to add more.
                </div>
              </template>
            </div>
            <v-btn
              class="ml-3 px-1"
              dark
              elevation="0"
              @click="$refs.SubscriptionModal.open()"
            >
              Upgrade
            </v-btn>
          </v-card-text>
        </v-card>

        <!-- Add New Button -->
        <v-menu
          left
          bottom
          offset-y
          v-if="
            $auth.isAuthenticated &&
            storeId &&
            ($auth.isStoreUser ||
              $auth.isStoreAdmin ||
              $auth.isStoreOwner ||
              $auth.isGlobalAdmin)
          "
          transition="slide-y-transition"
        >
          <!-- nudge-bottom="12" -->
          <!-- open-on-click -->
          <template v-slot:activator="{ on, attrs }">
            <div class="mr-4">
              <v-btn
                v-bind="attrs"
                v-on="on"
                style="margin-top: 2px"
                id="new-button"
              >
                <v-icon left size="18">mdi-plus-circle</v-icon>
                New
              </v-btn>
            </div>
          </template>
          <v-list dense>
            <v-list-item
              selectable
              @click="$refs.DialogCustomerInfo.open()"
              id="new-customer-button"
            >
              <v-list-item-icon>
                <v-icon>mdi-account-circle</v-icon>
              </v-list-item-icon>
              <v-list-item-title>
                Customer
                <v-chip
                  v-if="$vuetify.breakpoint.mdAndUp"
                  class="keyboard-hint hint-light ml-2"
                  x-small
                  label
                >
                  {{ isMac ? '⌘' : 'CTRL' }} + C
                </v-chip>
              </v-list-item-title>
            </v-list-item>
            <v-list-item @click="$refs.DialogAddOrder.open()">
              <v-list-item-icon>
                <v-icon>mdi-folder-open</v-icon>
              </v-list-item-icon>
              <v-list-item-title>Order</v-list-item-title>
            </v-list-item>

            <!-- <v-list-item selectable>
              <v-list-item-title>Alteration</v-list-item-title></v-list-item
            > -->
          </v-list>
        </v-menu>

        <!-- Pin Icon -->
        <!-- Recents Icon (to the left of Bookmarks) -->
        <v-menu
          v-model="showRecentsMenu"
          bottom
          offset-y
          persistent
          nudge-bottom="12"
          :close-on-content-click="false"
          transition="slide-y-transition"
          content-class="pin-menu-content"
        >
          <template v-slot:activator="{ on: onMenu, attrs }">
            <v-tooltip bottom>
              <template v-slot:activator="{ on: onTooltip }">
                <v-btn
                  v-if="
                    $auth.isStoreUser ||
                    $auth.isStoreAdmin ||
                    $auth.isStoreOwner ||
                    $auth.isGlobalAdmin
                  "
                  icon
                  small
                  v-on="{ ...onMenu, ...onTooltip }"
                  class="toolbar-btn mr-3"
                >
                  <v-icon
                    size="20"
                    style="margin-top: 0.1em"
                    color="grey darken-4"
                  >
                    mdi-history
                  </v-icon>
                </v-btn>
              </template>
              <span>Recents</span>
            </v-tooltip>
          </template>
          <RecentOrders @close="showRecentsMenu = false" />
        </v-menu>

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
          <template v-slot:activator="{ on: onMenu, attrs }">
            <v-tooltip bottom>
              <template v-slot:activator="{ on: onTooltip }">
                <v-btn
                  v-if="
                    $auth.isStoreUser ||
                    $auth.isStoreAdmin ||
                    $auth.isStoreOwner ||
                    $auth.isGlobalAdmin
                  "
                  icon
                  small
                  v-on="{ ...onMenu, ...onTooltip }"
                  class="toolbar-btn mr-3"
                >
                  <v-icon
                    size="18"
                    style="margin-top: 0.1em"
                    color="grey darken-4"
                  >
                    mdi-bookmark-outline
                  </v-icon>
                  <v-scale-transition :appear="false">
                    <div
                      v-if="pinnedOrders.length"
                      class="notify-badge pin-color d-flex align-center justify-center"
                    >
                      {{ pinnedOrders.length }}
                    </div>
                  </v-scale-transition>
                </v-btn>
              </template>
              <span>Bookmarks</span>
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
          nudge-bottom="12"
          :close-on-content-click="false"
          transition="slide-y-transition"
        >
          <template v-slot:activator="{ on, attrs }">
            <v-btn
              v-if="
                $auth.isAuthenticated &&
                ($auth.isStoreUser || $auth.isStoreAdmin || $auth.isStoreOwner)
              "
              icon
              small
              v-bind="attrs"
              v-on="on"
              class="toolbar-btn mr-4"
            >
              <v-icon size="17" style="margin-top: 0.1em" color="grey darken-4">
                mdi-bell
              </v-icon>
              <v-scale-transition :appear="false">
                <div
                  class="notify-badge unread-color d-flex align-center justify-center"
                  v-if="hasUnreadNotifications"
                >
                  {{ numberOfUnreadNotifications }}
                </div>
              </v-scale-transition>
            </v-btn>
          </template>
          <Notifications v-if="notificationMenu" ref="notifications" />
        </v-menu>

        <!-- InternationlUserSettings -->
        <div
          v-if="
            $auth.isAuthenticated && ($auth.isManufAdmin || $auth.isManufRep)
          "
          class="mr-2"
        >
          <InternationlUserSettings />
        </div>

        <!-- User Menu -->
        <v-menu
          left
          bottom
          offset-y
          v-if="$auth.isAuthenticated"
          nudge-bottom="12"
          min-width="220"
          transition="slide-y-transition"
        >
          <template v-slot:activator="{ on, attrs }">
            <v-avatar size="34" v-bind="attrs" v-on="on" class="elevation-2">
              <img :src="$auth.user.picture" class="img-optimize user" />
            </v-avatar>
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
                  <v-list-item-title>
                    {{ $auth.user['https://api.mtmpro.com/firstName'] }}
                    {{ $auth.user['https://api.mtmpro.com/lastName'] }}
                  </v-list-item-title>
                  <v-list-item-subtitle class="pt-1">
                    <v-chip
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
                <v-list-item-title>My Profile</v-list-item-title>
              </v-list-item>
              <!-- <v-list-item
                v-if="$auth.isStoreOwner"
                to="/account"
                class="pl-4 pr-4"
              >
                <v-list-item-icon class="mr-2">
                  <v-icon size="17">mdi-store-cog</v-icon>
                </v-list-item-icon>
                <v-list-item-title>Account Settings </v-list-item-title>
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

      <!-- MAIN CONTENT -->
      <!-- nav-pinned lets content style off the rail's width. The pinned rail
           is 170px against 62px collapsed, so anything sized to the remaining
           width runs out 108px sooner, and a media query can't see which. -->
      <v-main class="white mb-5" :class="{ 'nav-pinned': pinNavDrawer }">
        <!-- Notification banner -->
        <v-slide-y-reverse-transition>
          <div class="notification-banner" v-if="showNewNotificationAlert">
            <v-card elevation="4">
              <v-card-text class="d-flex align-center px-4 py-3">
                <img
                  src="/notification.png"
                  class="mr-3"
                  height="22"
                  style="transform: rotate(-22deg)"
                />
                You have new notifications
                <v-btn
                  icon
                  small
                  class="ml-1"
                  @click="showNewNotificationAlert = false"
                >
                  <v-icon size="18">mdi-close</v-icon>
                </v-btn>
              </v-card-text>
            </v-card>
          </div>
        </v-slide-y-reverse-transition>
        <span v-if="$auth.isGlobalAdmin">{{ setDrawer }}</span>
        <!-- Post-update Congrats Banner -->
        <v-expand-transition>
          <v-container v-if="showCongrats">
            <v-card flat class="mx-6 mt-2 mb-4">
              <v-card-text
                class="notice-info notice-info-text relative d-flex mt-3 mb-3 px-4 py-3"
                style="overflow: hidden"
              >
                <v-icon class="mr-2 mt-0" size="17">
                  mdi-information-outline
                </v-icon>
                <div class="notice-info-text">
                  MTMPRO was recently updated! Enjoy the latest features and
                  improvements.
                </div>
                <v-progress-linear
                  :value="displayCountdown"
                  height="3"
                  color="#4b6e9e"
                  stream
                  class="absolute"
                  style="bottom: 0; left: 0; right: 0"
                />
              </v-card-text>
            </v-card>
          </v-container>
        </v-expand-transition>
        <!-- Main Route -->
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
                color="black"
              ></v-img>
              <v-progress-circular
                class="mt-10"
                indeterminate
                color="black"
                style="opacity: 0.08"
                width="3"
                size="36"
              ></v-progress-circular>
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
        <span v-if="typeof message === 'string'">{{ message }}</span>
        <div class="d-flex align-center" v-else>
          <span class="d-flex">
            Preparing Download {{ message[0] + 1 }} / {{ message[1] }}
          </span>
          <v-progress-circular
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
    <subscription-modal ref="SubscriptionModal" />
    <ChangelogDrawer v-model="showChangelogDrawer" />
    <WelcomeModal ref="welcomeModal" />
  </div>
</template>

<script lang="ts">
  import BillingPrompt from '@/components/store/BillingPromptModal.vue';
  import SubscriptionModal from '@/components/store/account-settings/SubscriptionModal.vue';
  import DialogCustomerInfo from '@/components/store/DialogCustomerInfo.vue';
  import DialogAddOrder from '@/components/store/DialogAddOrder.vue';
  import Notifications from '@/components/Notifications.vue';
  import PinnedOrders from '@/components/store/PinnedOrders.vue';
  import RecentOrders from '@/components/store/RecentOrders.vue';
  import VSnackbars from 'v-snackbars';
  import ServiceWorkerMixin from '@/serviceWorkerMixin.js';
  import Vue from 'vue';
  import { mapGetters, mapActions } from 'vuex';
  import Snackbar from '@/components/Snackbar.vue';
  import Prompt from '@/components/Prompt.vue';
  import DownloadPopup from '@/components/DownloadPopup.vue';
  import LogRocket from 'logrocket';
  import checkApp from '@/utils/checkApp';
  import Pusher from 'pusher-js/with-encryption';
  import InternationlUserSettings from '@/components/InternationlUserSettings.vue';
  import ChangelogDrawer from '@/components/ChangelogDrawer.vue';
  import WelcomeModal from '@/components/global/WelcomeModal.vue';
  import {
    hasNoSubscription,
    hasPaidSeatsMismatch,
    hasPaidLocationsMismatch,
  } from '@/utils/subscriptionUtils';
  import { globalErrorShow } from '@/utils/utils';

  // import FastClick from "fastclick";

  if (process.env.NODE_ENV === 'production') {
    LogRocket.init('tyxmmp/mtmpro');
  }
  // Vue.use(VTooltip, {
  //   defaultTrigger: window.innerWidth > 768 ? 'hover focus click' : 'click'
  // })
  // import Hotjar from "vue-hotjar";
  // Vue.use(Hotjar, {
  //   id: "1954207" // Hotjar Site ID
  // });
  export default Vue.extend({
    name: 'App',
    mixins: [ServiceWorkerMixin, checkApp],
    components: {
      Snackbar,
      Prompt,
      DownloadPopup,
      VSnackbars,
      DialogCustomerInfo,
      DialogAddOrder,
      BillingPrompt,
      SubscriptionModal,
      Notifications,
      PinnedOrders,
      RecentOrders,
      InternationlUserSettings,
      ChangelogDrawer,
      WelcomeModal,
    },
    data: () => ({
      subscriptionLoading: true,
      countsLoaded: false,
      showCongrats: false,
      displayCountdown: 100,
      congratsTimer: null,
      showMainMenu: true,
      showChangelogDrawer: false,
      snackbarVisible: false,
      timeout: 2800,
      snackbarColor: null,
      snackbarMessage: null,
      promptMessage: null,
      promptTitle: null,
      snackbarCloseButton: false,
      hasManuPortal: false,
      showNewNotificationAlert: false,
      globalLinks: [
        // {
        //   title: "Dashboard",
        //   path: "/global-dashboard",
        //   icon: "mdi-view-dashboard"
        // },
        {
          title: 'Dashboard',
          path: '/dashboard',
          icon: 'mdi-sheep',
        },
        {
          title: 'Retailers',
          path: '/stores',
          icon: 'mdi-store',
        },
        {
          title: 'Manufacturers',
          path: '/manufacturers',
          icon: 'mdi-factory',
        },
        {
          title: 'Mfr Portals',
          path: '/portals',
          icon: 'mdi-monitor-account',
        },
        {
          title: 'Garments',
          path: '/garment-types',
          icon: 'mdi-tshirt-v',
        },
        // {
        //   title: "Managed Forms",
        //   path: "/managed-forms",
        //   icon: "mdi-decagram",
        // },
        {
          title: 'Fabric Suppliers',
          path: '/fabric-sources',
          icon: 'mdi-sheep',
        },
        {
          title: 'Alterations',
          path: '/alterations',
          icon: 'mdi-tag',
        },
        {
          title: 'Email Campaigns',
          path: '/email-campaigns',
          icon: 'mdi-email-fast',
        },

        {
          title: 'Deployments',
          path: '/deploy',
          icon: 'mdi-pen',
        },
        {
          title: 'Domains',
          path: '/business-domains',
          icon: 'mdi-web',
        },
        {
          title: 'Support Tickets',
          path: '/support-tickets',
          icon: 'mdi-lifebuoy',
        },
      ],
      storeLinks: [
        {
          title: 'Dashboard',
          path: '/home',
          icon: 'mdi-view-dashboard',
        },
        {
          title: 'Customers',
          path: '/customers',
          icon: 'mdi-account-circle',
        },
        {
          title: 'Orders',
          path: '/orders',
          icon: 'mdi-folder-open', //mdi-file-document-multiple-outline
          header: 'Orders',
          // Exact match so the Orders item doesn't also highlight on the
          // /orders/drafts sub-route.
          exact: true,
        },
        {
          title: 'Drafts',
          path: '/orders/drafts',
          icon: 'mdi-circle-edit-outline',
        },

        {
          title: 'Garments',
          path: '/garments',
          icon: 'mdi-format-list-bulleted-square',
          header: 'Workflow',
        },
        {
          title: 'Calendar',
          path: '/calendar',
          icon: 'mdi-calendar-today',
        },
        {
          title: 'Fabric Orders',
          path: '/fabric-orders',
          icon: 'mdi-content-cut', //$fabricIcon
        },
        {
          title: 'Shipments',
          path: '/shipments',
          icon: 'mdi-package-variant-closed',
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
          title: 'Dashboard',
          path: '/m/dashboard',
          icon: 'mdi-view-dashboard',
        },
        {
          title: 'Processing',
          path: '/m/processing',
          icon: 'mdi-chart-gantt',
        },
        {
          title: 'Accounts',
          path: '/m/accounts',
          icon: 'mdi-store',
        },
        {
          title: 'Shipments',
          path: '/m/shipments',
          icon: 'mdi-package-variant-closed',
        },
      ],
      drawer: false,
      notificationMenu: false,
      messages: [],
      objects: [],
      showPinMenu: false,
      showRecentsMenu: false,
      expectedData: null,
      maxDays: 30,
      minDays: 3,
      warningDays: 10,
      pusher: null,
    }),
    created() {
      this.resetSnackbar();
      // Set initial value based on breakpoint
      this.showMainMenu = this.$vuetify.breakpoint.mdAndUp;
    },

    async mounted() {
      // FastClick.attach(document.body);
      document.addEventListener('keydown', this.newCustomer);
      // window.addEventListener("storeName-ls", (event) => {
      //   this.storeName = event["detail"].storage;
      // });
      await this.getUserOption();
      if (this.storeId && !this.$auth.isManufAdmin && !this.$auth.isManufRep) {
        await this.fetchStore();
        await Promise.all([
          this.fetchCurrentSubscription(),
          this.fetchUsers(),
          this.fetchLocations(),
        ]);
        this.countsLoaded = true;
        await this.getStoreNotifications();
        await this.getPinnedOrders(this.$auth.user.sub);
        // Load recents from localStorage so they're available immediately;
        // we re-check permissions against the backend lazily when the menu opens.
        this.loadRecentOrders({
          userId: this.$auth.user.sub,
          storeId: this.storeId,
        });
        this.loadRecentCustomers({
          userId: this.$auth.user.sub,
          storeId: this.storeId,
        });
        this.loadRecentSettings({
          userId: this.$auth.user.sub,
          storeId: this.storeId,
        });
        await this.fetchExpectedGarments();
      }
      this.initializePusher(this.$auth.user.sub);
      this.$root.$on('update-default-camera', this.updateDefaultCamera);
      this.$root.$on('subscription-updated', this.fetchCurrentSubscription);
      this.getLatestAppVersion();
      this.$store.dispatch('changelog/checkUnreadCount', this.$auth.user.sub);
      if (localStorage.getItem('justUpdated') === 'true') {
        localStorage.removeItem('justUpdated');
        this.showCongrats = true;
        this.displayCountdown = 100;
        const duration = 6000;
        const start = performance.now();
        const tick = (now) => {
          const elapsed = now - start;
          this.displayCountdown = Math.max(0, 100 - (elapsed / duration) * 100);
          if (elapsed < duration) {
            this.congratsTimer = requestAnimationFrame(tick);
          } else {
            this.showCongrats = false;
            this.congratsTimer = null;
          }
        };
        this.congratsTimer = requestAnimationFrame(tick);
      }
      if (
        this.portalId &&
        (this.$auth.isGlobalAdmin ||
          this.$auth.isManufAdmin ||
          this.$auth.isManufRep)
      ) {
        this.setPortal(await this.fetchPortal());
      }

      if (process.env.NODE_ENV === 'production') {
        if (this.$auth.isManufAdmin || this.$auth.isManufRep) {
          LogRocket.identify(this.getLogRocketName(), {
            portalId: this.portalId,
          });
        } else {
          LogRocket.identify(this.getLogRocketName(), {
            storeId: this.storeId,
          });
        }
      }
      // @ts-ignore
      window.usetifulTags = {
        userId: this.$auth.user.sub,
        email: this.$auth.user.email,
        role: this.getRole(),
      };
      this.loadUsetifulScript();
      // Show the one-time welcome modal if this load follows a fresh sign-up.
      this.$nextTick(() => this.$refs.welcomeModal?.maybeShowFromFlag());
    },
    beforeDestroy() {
      document.removeEventListener('keydown', this.newCustomer);
      if (this.congratsTimer) {
        cancelAnimationFrame(this.congratsTimer);
        this.congratsTimer = null;
      }
      this.$root.$off('subscription-updated', this.fetchCurrentSubscription);
    },
    methods: {
      ...mapActions([
        'fetchGarmentsCount',
        'setStore',
        'setPortal',
        'addNotification',
        'setNotifications',
        'setNotificationRead',
        'removeNotification',
        'getPinnedOrders',
        'pinOrder',
        'updateOrder',
        'getRecentOrders',
        'loadRecentOrders',
        'getRecentCustomers',
        'loadRecentCustomers',
        'loadRecentSettings',
        'getLatestAppVersion',
        'setPinNavDrawer',
        'setDefaultCamera',
        'setIsGlobal',
      ]),

      newCustomer(e) {
        if (!this.storeId) {
          return;
        }
        const pressedKey = e.key;
        const isCtrlOrMetaPressed = e.ctrlKey || e.metaKey;
        const selection = window.getSelection();
        const isInputField =
          e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA';
        // ctrl + N option not available in chrome
        if (pressedKey === 'c' && isCtrlOrMetaPressed) {
          if (selection.isCollapsed && !isInputField) {
            e.preventDefault();
            this.$refs.DialogCustomerInfo.open();
          }
        }
      },
      initializePusher(userId) {
        if (this.pusher) return;

        this.pusher = new Pusher(process.env.VUE_APP_PUSHER_APP_KEY, {
          cluster: process.env.VUE_APP_PUSHER_APP_CLUSTER,
          channelAuthorization: {
            headers: {
              Authorization: 'Bearer ' + this.$auth.accessToken,
            },
            endpoint: `${process.env.VUE_APP_BASE_API_URL}/pusher/auth`,
            transport: 'ajax',
          },
        });

        const publicChannel = this.pusher.subscribe('global');
        publicChannel.bind('new_version_deployed', () => {
          this.getLatestAppVersion();
        });

        // Support ticket realtime: push each event into the store so the
        // ticket views and detail dialog can react (live board + chat).
        const ticketChannel = this.pusher.subscribe('support-tickets');
        [
          'ticket_created',
          'ticket_updated',
          'ticket_message',
          'ticket_message_updated',
        ].forEach((evt) => {
          ticketChannel.bind(evt, (data) => {
            this.$store.commit('supportTickets/PUSH_EVENT', {
              event: evt,
              data,
            });
          });
        });

        if (this.isReviewProcess && this.isUseReviewProcess) {
          const privateChannelName = `private-${userId.replace(/\|/g, '-')}`;
          const privateChannel = this.pusher.subscribe(privateChannelName);
          // privateChannel.bind('pusher:subscription_succeeded', function(data){
          //   console.log('success', data);
          // })
          // privateChannel.bind('pusher:subscription_error', function(data){
          //   console.log('error', data);
          // })
          privateChannel.bind('review_requested', (data) => {
            this.addNotification(data);
            this.showNewNotificationAlert = true;
          });
          privateChannel.bind('read_updated', (data) => {
            this.setNotificationRead(data);
          });
          privateChannel.bind('notification_deleted', (data) => {
            this.removeNotification(data);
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
          vm.setDefaultCamera(resp.data.defaultCamera);
        } catch (error) {
          globalErrorShow(vm, error);
        }
      },
      async updateDefaultCamera(defaultCamera) {
        const vm = this;
        try {
          await vm.$http.post(`/stores/default-camera/${vm.$auth.user.sub}`, {
            defaultCamera,
            isMobile: vm.isMobile,
          });
          vm.setDefaultCamera(defaultCamera);
        } catch (error) {
          globalErrorShow(vm, error);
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
          globalErrorShow(vm, error);
        }
      },
      login() {
        this.$auth.loginWithRedirect();
      },
      goToBilling() {
        this.$router.push('/account?tab=billing');
      },
      // Log the user out
      logout() {
        this.$auth.logout({
          returnTo: window.location.origin,
        });
        localStorage.removeItem('storeIdLocal');
        localStorage.removeItem('portalIdLocal');
        localStorage.removeItem('storeName');
        localStorage.removeItem('orderId');
      },
      addNewCustomer(cust) {
        if (!cust.isUserDeActive) {
          this.$router.push('/customers/' + cust.id + '?tab=orders');
        } else {
          const obj = {
            message:
              'Please contact your company administrator to see your customers',
            color: 'error',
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
          timeout: 3000,
          color: 'rgba(0, 0, 0, 0.75)',
        };
        if (obj.timeout) {
          payload.timeout = obj.timeout;
        }
        if (obj.isDownload) {
          obj.color = 'rgba(0, 0, 0, 0.75)';
          const obj1 = this.objects.find((el) => el.isDownload);
          if (!obj1) {
            obj.message = [0, 1];
            this.objects.push(obj);
          } else {
            obj1.message = [obj1.message[0], obj1.message[1] + 1];
            this.objects.splice(0, this.objects.length, ...this.objects);
          }
        } else {
          this.objects.push(payload);
        }
        setTimeout(() => {
          vm.resetSnackbar();
        }, vm.timeout);
      },
      removeSnackbar(obj) {
        if (!obj.isDownload) {
          const index = this.objects.indexOf(obj);
          if (index >= 0) {
            this.objects.splice(index, 1);
          }
        } else {
          const obj1 = this.objects.find((el) => el.isDownload);
          const index = this.objects.findIndex((el) => el.isDownload);
          if (obj1) {
            obj1.message = [obj1.message[0] + 1, obj1.message[1]];
            if (obj1.message[0] === obj1.message[1] && index > -1) {
              this.objects.splice(index, 1);
            } else {
              this.objects.splice(0, this.objects.length, ...this.objects);
            }
          }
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
          vm.setStore(resp.data);
          this.fetchGarmentsCount(vm.storeId);
          vm.hasManuPortal = await vm.checkHasManuPortal();
          return resp.data;
        } catch (error) {
          return null;
        }
      },
      async checkHasManuPortal() {
        const vm = this;
        try {
          const resp = await vm.$http.get(`/stores/has-portal/${vm.storeId}`);
          return resp.data;
        } catch (error) {
          const obj = {
            message: '',
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async getStoreNotifications() {
        const vm = this;
        if (!vm.storeId) {
          return;
        }
        try {
          const resp = await vm.$http.get(
            `/stores/notifications/${vm.storeId}`
          );
          vm.setNotifications(resp.data);
        } catch (error) {
          const obj = {
            message: 'Failed to fetch notfications',
            color: 'error',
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
          ' - ' +
          this.$auth.user['https://api.mtmpro.com/firstName'] +
          ' ' +
          this.$auth.user['https://api.mtmpro.com/lastName']
        );
      },
      getFullName() {
        return (
          this.$auth.user['https://api.mtmpro.com/firstName'] +
          ' ' +
          this.$auth.user['https://api.mtmpro.com/lastName']
        );
      },
      getRole() {
        if (this.$auth.isGlobalAdmin) {
          return 'global-admin';
        } else if (this.$auth.isStoreOwner) {
          return 'owner';
        } else if (this.$auth.isStoreAdmin) {
          return 'admin';
        } else if (this.$auth.isStoreUser) {
          return 'associate';
        } else if (this.$auth.isManufAdmin) {
          return 'manufacturer-admin';
        } else if (this.$auth.isManufRep) {
          return 'manufacturer-rep';
        } else {
          return 'unknown';
        }
      },
      loadUsetifulScript() {
        (function (w, d, s) {
          var a = d.getElementsByTagName('head')[0];
          var r = d.createElement('script');
          // @ts-ignore
          r.async = 1;
          r.src = s;
          r.setAttribute('id', 'usetifulScript');
          r.dataset.token = '535cbc1a447441083bad089ad1da5581';
          a.appendChild(r);
        })(window, document, 'https://www.usetiful.com/dist/usetiful.js');
      },
      async fetchExpectedGarments() {
        const vm = this;
        try {
          const respStore = await this.$http.get(`/garment/rush/${vm.storeId}`);
          vm.expectedData = respStore.data;
        } catch (error) {
          globalErrorShow(vm, error);
        }
      },
      async fetchUsers() {
        if (!this.storeId) return;
        try {
          const resp = await this.$http.get(`/stores/users/${this.storeId}`);
          const users = Array.isArray(resp.data)
            ? resp.data.filter((u) => !u.blocked)
            : [];
          this.$store.commit('setUserCount', users.length);
        } catch (error) {
          console.error('Error fetching users:', error);
        }
      },
      async fetchLocations() {
        if (!this.storeId) return;
        try {
          const resp = await this.$http.get(
            `/stores/store-location/${this.storeId}`
          );
          const locations = Array.isArray(resp.data) ? resp.data : [];
          this.$store.commit('setLocationCount', locations.length);
        } catch (error) {
          console.error('Error fetching locations:', error);
        }
      },
      async fetchCurrentSubscription() {
        if (!this.storeId) {
          this.$store.commit('setCurrentSubscription', null);
          return;
        }
        this.subscriptionLoading = true;
        try {
          const resp = await this.$http.get(
            `/stripe/subscriptions/${this.storeId}`
          );
          if (resp.data && resp.data.success === false) {
            this.$store.commit('setCurrentSubscription', null);
            return;
          }
          if (resp.data && resp.data.data) {
            this.$store.commit('setCurrentSubscription', resp.data.data);
          }
        } catch (error) {
          console.error('Error fetching subscription:', error);
        } finally {
          this.subscriptionLoading = false;
        }
      },
    },
    computed: {
      ...mapGetters({
        storeId: 'storeId',
        storeLogo: 'storeLogo',
        store: 'store',
        isMultiStoreEnabled: 'isMultiStoreEnabled',
        userCount: 'userCount',
        locationCount: 'locationCount',
        isPOEnabled: 'isPOEnabled',
        isReviewProcess: 'isReviewProcess',
        isUseReviewProcess: 'isUseReviewProcess',
        storeName: 'storeName',
        curStoreName: 'curStoreName',
        isCalendarEnabled: 'isCalendarEnabled',
        portalId: 'portalId',
        portalName: 'portalName',
        hasUnreadNotifications: 'hasUnreadNotifications',
        numberOfUnreadNotifications: 'numberOfUnreadNotifications',
        pinnedOrders: 'pinnedOrders',
        recentOrders: 'recentOrders',
        recentCustomers: 'recentCustomers',
        pinNavDrawer: 'pinNavDrawer',
        hideGlobalUi: 'isGlobal',
        garmentsCount: 'garmentsCount',
        isFreeTier: 'isFreeTier',
        currentSubscription: 'currentSubscription',
        isOnPremierTrial: 'isOnPremierTrial',
        premiumTrialEndsAt: 'premiumTrialEndsAt',
        premiumTrialDaysRemaining: 'premiumTrialDaysRemaining',
      }),
      changelogUnreadCount() {
        return this.$store.getters['changelog/unreadCount'];
      },
      isPaywallActivated() {
        return this.$store.getters.store?.isPaywallActivated || false;
      },
      routerKey() {
        if (this.$route.name === 'orders-details') {
          return this.$route.path;
        }
        return 'router-view';
      },
      filteredStoreLinks() {
        let links = [...this.storeLinks];

        if (!this.isPOEnabled || this.$auth.isStoreUser) {
          links = links.filter((link) => link.path != '/fabric-orders');
          if (this.$auth.isStoreUser) {
            links = links.filter((link) => link.path != '/shipments');
            // Dashboard is in beta — admin/owner only. Hide from the sidebar
            // for associates so the nav matches the route guard.
            links = links.filter((link) => link.path != '/home');
          }
        }
        if (!this.hasManuPortal) {
          links = links.filter((link) => link.path != '/shipments');
        }
        if (!this.isCalendarEnabled) {
          links = links.filter((link) => link.path != '/calendar');
        }

        return links;
      },
      permittedUsers() {
        return this.store?.permittedUsers || 0;
      },
      permittedLocations() {
        return this.store?.permittedLocations || 0;
      },
      billingWarning() {
        if (!this.countsLoaded || !this.storeId) return false;
        if (hasNoSubscription(this.currentSubscription)) return true;
        if (hasPaidSeatsMismatch(this.permittedUsers, this.userCount))
          return true;
        if (
          this.isMultiStoreEnabled &&
          hasPaidLocationsMismatch(this.permittedLocations, this.locationCount)
        )
          return true;
        return false;
      },
      showPaymentDeclinedWarning() {
        if (
          !this.$auth.isStoreOwner &&
          !(this.$auth.isGlobalAdmin && this.storeId)
        )
          return false;
        if (!this.currentSubscription?.subscription) return false;
        const status = this.currentSubscription.subscription.status;
        return status === 'past_due' || status === 'incomplete';
      },
      setDrawer() {
        const vm = this;
        vm.drawer = true;
        return '';
      },
      daysLeft() {
        if (
          !this.expectedData ||
          !this.expectedData.storeData ||
          this.expectedData.storeData.expirationDate === 'not available'
        ) {
          return 0; // Handle missing or invalid data gracefully
        }

        const expirationDate = new Date(
          this.expectedData.storeData.expirationDate
        );
        const today = new Date();

        if (expirationDate.getTime() <= today.getTime()) {
          return 0; // Already expired
        }

        // Explicitly convert Date objects to numbers for arithmetic operations
        const diffInMilliseconds = today.getTime() - expirationDate.getTime();
        const diffDays = Math.floor(
          Math.abs(diffInMilliseconds / (24 * 60 * 60 * 1000))
        );

        return diffDays;
      },
      progressPercentage() {
        return (this.daysLeft / this.maxDays) * 100;
      },

      rotateValue() {
        return 270 - (this.daysLeft / this.maxDays) * 360;
      },
      progressColor() {
        if (this.daysLeft > this.warningDays) {
          return 'success lighten-1';
        } else if (this.daysLeft > this.minDays) {
          return 'yellow darken-2';
        } else {
          return 'error';
        }
      },
    },
    watch: {
      isPaywallActivated(val) {
        if (val) {
          this.$nextTick(() => this.$refs.SubscriptionModal?.open());
        } else {
          this.$refs.SubscriptionModal?.close();
        }
      },
      $route() {
        if (this.isPaywallActivated) {
          this.$nextTick(() => this.$refs.SubscriptionModal?.open());
        }
      },
      async storeId(v) {
        if (v == null) {
          this.setStore(null);
          this.setNotifications([]);
          this.currentSubscription = null;
          this.countsLoaded = false;
          this.$store.commit('setUserCount', 0);
          this.$store.commit('setLocationCount', 0);
        } else {
          await this.fetchStore();
          await Promise.all([
            this.fetchCurrentSubscription(),
            this.fetchUsers(),
            this.fetchLocations(),
          ]);
          this.countsLoaded = true;
          this.getStoreNotifications();
          this.getPinnedOrders(this.$auth.user.sub);
          this.loadRecentOrders({
            userId: this.$auth.user.sub,
            storeId: v,
          });
          this.loadRecentCustomers({
            userId: this.$auth.user.sub,
            storeId: v,
          });
          this.loadRecentSettings({
            userId: this.$auth.user.sub,
            storeId: v,
          });
          this.fetchExpectedGarments();
        }
      },
      async portalId(v) {
        if (v == null) {
          this.setPortal(null);
        } else {
          this.setPortal(await this.fetchPortal());
        }
      },
      async notificationMenu(v) {
        if (v) {
          this.showNewNotificationAlert = false;
        }
      },
      async showRecentsMenu(v) {
        // On open, re-fetch from the backend so any orders/customers the user
        // no longer has permission to view drop off the list (Associates can
        // lose assigned-customer access; hasFullAccess can be revoked).
        if (v && this.$auth.user && this.storeId) {
          // Settings recents are gated by the route guard, not per-record
          // permissions, so a plain localStorage load is enough.
          this.loadRecentSettings({
            userId: this.$auth.user.sub,
            storeId: this.storeId,
          });
          await Promise.all([
            this.getRecentOrders({
              userId: this.$auth.user.sub,
              storeId: this.storeId,
            }),
            this.getRecentCustomers({
              userId: this.$auth.user.sub,
              storeId: this.storeId,
            }),
          ]);
        }
      },
      showChangelogDrawer(v) {
        if (!v) {
          this.$store.dispatch('changelog/markAsRead');
        }
      },
    },
  });
</script>
<style lang="scss" scoped>
  $global-warning-bar-height: 36px;

  .global-warning-bar {
    position: sticky;
    top: 0;
    z-index: 10; // above v-navigation-drawer (z-index: 7) and v-app-bar
    width: 100%;
    min-height: $global-warning-bar-height;
    background-color: var(--v-error-darken2);
    color: #ffffff;
    padding: 4px 16px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    text-align: center;
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.2);

    &__icon {
      flex-shrink: 0;
    }

    // Exact text formatting preserved from previous App.vue version.
    &__text {
      color: #ffffff;
      font-family: 'Roboto', sans-serif;
      font-size: 0.842rem;
      font-weight: 400;
      line-height: 1.6rem;
      letter-spacing: -0.014rem;
      text-transform: none;
    }
  }

  // Only push the app-bar and nav-drawer down when the warning bar is visible.
  .has-warning-bar ::v-deep .v-app-bar.v-toolbar--absolute,
  .has-warning-bar ::v-deep .v-app-bar.v-app-bar--fixed {
    top: $global-warning-bar-height !important;
  }

  .has-warning-bar ::v-deep .v-navigation-drawer--fixed {
    top: $global-warning-bar-height !important;
    max-height: calc(100% - #{$global-warning-bar-height}) !important;
  }

  // .menu-min-width {
  //   min-width: min-content !important;
  // }
  .v-navigation-drawer::v-deep {
    .v-list-item__icon i {
      position: absolute;
      left: 12px;
      top: 7px;
    }
    .billing-warning,
    .theme--dark.v-list-item.v-list-item--active .v-icon.billing-warning {
      color: var(--v-error-lighten2) !important;
      opacity: 1 !important;
      margin-top: 2px;
    }

    .v-list-item__title {
      padding-left: 14px;
    }

    * {
      transition: all 0.2s ease !important;
    }

    // give slide right animation on open by reducing right icon margin
    &.v-navigation-drawer--open-on-hover {
      &:not(.v-navigation-drawer--is-mouseover) {
        .v-list-item__icon {
          margin-right: 8px !important;
        }

        // When collapsed, hide the section headers and item labels: fade out
        // and slide left. On hover the drawer gains --is-mouseover, this rule
        // drops, and the shared `* { transition }` above fades them back in
        // sliding right.
        .v-card__subtitle {
          opacity: 0;
          transform: translateX(-6px);
        }

        // Vuetify hides the list-item label in mini mode by clipping it to a
        // 1px absolutely-positioned box, so it pops instead of animating. Keep
        // it in normal flow (clipped by the drawer width) so it can fade out
        // and slide left like the headers, then fade back in on hover. Skip the
        // badges so their absolute positioning isn't disturbed.
        .v-list-item > :not(:first-child):not(.menu-badge) {
          position: static !important;
          width: auto;
          height: auto;
          overflow: hidden;
          clip: auto;
          opacity: 0;
          transform: translateX(-6px);
        }
      }
    }
  }

  .trial-timer::v-deep .v-progress-circular__underlay {
    stroke: rgba(158, 158, 158, 0.2);
  }

  .trial-timer-notice {
    border-top-right-radius: 0;
    border-top-left-radius: 0;
    border-bottom-right-radius: $border-radius-root;
    border-bottom-left-radius: $border-radius-root;
    background: #f7f7f7;
    border: 1px solid #e0e0e0;
  }

  .premier-trial-static-notice {
    border-top-right-radius: 0 !important;
    border-top-left-radius: 0 !important;
    border-bottom-right-radius: $border-radius-root !important;
    border-bottom-left-radius: $border-radius-root !important;
    background: radial-gradient(
      circle at 20% 32%,
      #1e4253 0%,
      #132e3b 50%,
      #0a1a22 100%
    ) !important;
    border: 1px solid #326279 !important;
  }

  .pin-container {
    .custom-list-container {
      max-height: 300px;
      /* Adjust the value as needed */
      overflow: auto;
    }

    // .v-list-item__title {
    //   &.font-weight-bold {
    //     font-weight: 600 !important;
    //   }
    // }
  }

  .img-loader::v-deep {
    .v-image__image {
      background-size: contain;
      filter: saturate(0);
      opacity: 0.12;
      image-rendering: -webkit-optimize-contrast;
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

  .toolbar-logo-container {
    width: -webkit-fill-available;
    height: 32px;
    margin-top: 4px;
    background-size: contain;
    background-repeat: no-repeat;
    background-position: center left;
    opacity: 0.9;
  }

  .store-name {
    font-family: 'Montserrat';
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

  @media only screen and (max-width: 600px) {
    .store-name::v-deep {
      font-size: 1rem;
    }
  }

  .iconRotate {
    transform: rotate(180deg);
  }

  .main-menu-list::v-deep {
    .theme--dark.v-list-item {
      padding: 0 16px 0 12px !important;
    }
  }
  .menu-badge {
    margin-left: auto;
    margin-top: 2px;
    margin-right: -4px;
    color: #fff;
    font-size: 0.65rem;
    font-weight: 700;
    line-height: 1;
    min-width: 18px;
    height: 18px;
    padding: 0 6px;
    border-radius: 9px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 0 0 2px rgba(0, 0, 0, 0.15);

    &--changelog {
      background-color: var(--v-upgrade-base);
      animation: changelog-hop 3.2s ease-in-out infinite;
    }

    &--alert {
      background-color: var(--v-error-base);
    }
  }

  @keyframes changelog-hop {
    0%,
    12%,
    100% {
      transform: translateY(0);
    }
    4% {
      transform: translateY(-4px);
    }
    8% {
      transform: translateY(-2px);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .menu-badge--changelog {
      animation: none;
    }
  }
  .notification-banner {
    position: absolute;
    right: 67px;
    top: 4px;
    z-index: 1;
  }
</style>
