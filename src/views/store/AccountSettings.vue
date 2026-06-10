<template>
  <v-container v-if="$auth.isGlobalAdmin || $auth.isStoreOwner">
    <v-card flat v-if="billingWarning">
      <v-card-text class="px-8 pt-0">
        <div
          class="notice-error notice--text px-4 py-4 mt-4 mb-3 d-flex flex-row align-start"
        >
          <v-icon color="error" class="mr-3" style="margin-top: 6px">
            mdi-alert-circle
          </v-icon>

          <div class="pt-1">
            <div v-if="showNoSubscriptionWarning" class="error--text">
              Your account currently does not have a subscription. Please add a
              subscription to avoid any interruption to your service.
            </div>

            <div
              v-if="showSeatsMismatchWarning"
              class="error--text"
              :class="{ 'mt-4': showNoSubscriptionWarning }"
            >
              {{ seatsMismatchMessage }}
            </div>

            <div
              v-if="showLocationsMismatchWarning"
              class="error--text"
              :class="{
                'mt-4': showNoSubscriptionWarning || showSeatsMismatchWarning,
              }"
            >
              {{ locationsMismatchMessage }}
            </div>
          </div>
          <div class="ml-auto px-2">
            <v-btn @click="updateSelectedItem('billing')">Go to Billing</v-btn>
          </div>
        </div>
      </v-card-text>
    </v-card>
    <v-card flat class="mt-2">
      <v-card-text
        class="py-0 d-flex"
        style="column-gap: 42px"
        :class="$vuetify.breakpoint.mdAndUp ? '' : 'px-0'"
      >
        <template v-if="$vuetify.breakpoint.smAndUp">
          <div
            flat
            class="mb-10 pb-6"
            style="height: fit-content; min-width: 246px"
          >
            <v-card-text class="pb-2 pl-5 pt-2 font-weight-bold black--text">
              Account Settings
            </v-card-text>

            <v-list dense class="padded py-0 vertical-menu-tabs">
              <v-list-item-group :value="selectedItem" mandatory>
                <v-list-item
                  v-for="item in menuItems"
                  :key="item.value"
                  :value="item.value"
                  @click="updateSelectedItem(item.value)"
                >
                  <v-list-item-icon>
                    <v-icon
                      :color="
                        selectedItem === item.value
                          ? 'primary-darken-1'
                          : 'grey'
                      "
                      size="17"
                    >
                      {{ item.icon }}
                    </v-icon>
                  </v-list-item-icon>
                  <v-list-item-title class="d-flex align-center">
                    <div>{{ item.title }}</div>

                    <v-chip
                      v-if="
                        item.title == 'Billing' && !showNoSubscriptionWarning
                      "
                      label
                      color="blue darken-2"
                      x-small
                      dark
                      class="ml-auto"
                    >
                      New
                    </v-chip>
                    <v-icon
                      v-if="
                        item.title == 'Billing' && showNoSubscriptionWarning
                      "
                      class="ml-1"
                      color="error"
                      size="18"
                    >
                      mdi-alert-circle
                    </v-icon>
                  </v-list-item-title>
                </v-list-item>
              </v-list-item-group>
            </v-list>
          </div>
        </template>

        <div class="w-100">
          <div v-if="selectedItem === 'general'" class="mb-10">
            <GeneralSettings ref="general"></GeneralSettings>
          </div>

          <div v-if="selectedItem === 'users'" class="mb-10">
            <Users ref="users"></Users>
          </div>

          <div v-if="selectedItem === 'multi_stores'" class="mb-10">
            <multi-stores ref="multiStores"></multi-stores>
          </div>

          <div v-if="selectedItem === 'billing'" class="mb-10">
            <manage-billing ref="billing"></manage-billing>
          </div>

          <div v-if="selectedItem === 'import_customers'" class="mb-10">
            <import-customers ref="import_customers"></import-customers>
          </div>
        </div>
      </v-card-text>
    </v-card>
  </v-container>
</template>

<script>
  import Users from '@/components/store/admin-settings/users/ManageUsers';
  import MultiStores from '@/components/store/admin-settings/multi-stores/MultiStores';
  import ManageBilling from '@/components/store/account-settings/ManageBilling';
  import GeneralSettings from '@/components/store/admin-settings/general/GeneralSettings.vue';
  import ImportCustomers from '@/components/store/admin-settings/import-customers/ImportCustomers.vue';
  import { mapActions, mapGetters } from 'vuex';
  import {
    hasNoSubscription,
    hasPaidSeatsMismatch,
    hasPaidLocationsMismatch,
    getSeatsMismatchMessage,
    getLocationsMismatchMessage,
  } from '@/utils/subscriptionUtils';

  export default {
    name: 'AdminSettings',
    components: {
      Users,
      MultiStores,
      ManageBilling,
      GeneralSettings,
      ImportCustomers,
    },
    data() {
      return {
        loading: false,
        currentSubscription: null,
        subscriptionLoading: false,
        // Menu Data Array for v-for loop
        menuItems: [
          { title: 'General', value: 'general', icon: 'mdi-cog' },
          { title: 'Billing', value: 'billing', icon: 'mdi-credit-card' },
          {
            title: 'Users & Permissions',
            value: 'users',
            icon: 'mdi-account-group',
          },
          {
            title: 'Locations',
            value: 'multi_stores',
            icon: 'mdi-map-marker-multiple',
          },
          {
            title: 'Import Customers',
            value: 'import_customers',
            icon: 'mdi-application-import',
          },
        ],
      };
    },
    mounted() {
      if (this.$route.query.tab === 'account_options') {
        this.$router
          .replace({ query: { ...this.$route.query, tab: 'general' } })
          .catch(() => {});
      }
      this.fetchCurrentSubscription();
      this.$root.$on('subscription-updated', this.fetchCurrentSubscription);
    },
    beforeDestroy() {
      this.$root.$off('subscription-updated', this.fetchCurrentSubscription);
    },
    computed: {
      ...mapGetters([
        'storeId',
        'store',
        'isMultiStoreEnabled',
        'userCount',
        'locationCount',
        'isFreeTier',
      ]),

      permittedUsers() {
        return this.store?.permittedUsers || 0;
      },
      permittedLocations() {
        return this.store?.permittedLocations || 0;
      },

      // Warning conditions
      showNoSubscriptionWarning() {
        return (
          !this.subscriptionLoading &&
          hasNoSubscription(this.currentSubscription)
        );
      },
      showSeatsMismatchWarning() {
        return (
          !this.subscriptionLoading &&
          !hasNoSubscription(this.currentSubscription) &&
          hasPaidSeatsMismatch(this.permittedUsers, this.userCount)
        );
      },
      showLocationsMismatchWarning() {
        return (
          !this.subscriptionLoading &&
          !hasNoSubscription(this.currentSubscription) &&
          this.isMultiStoreEnabled &&
          hasPaidLocationsMismatch(this.permittedLocations, this.locationCount)
        );
      },
      billingWarning() {
        return (
          this.showNoSubscriptionWarning ||
          (this.showSeatsMismatchWarning && !this.isFreeTier) ||
          this.showLocationsMismatchWarning
        );
      },
      seatsMismatchMessage() {
        return getSeatsMismatchMessage(this.permittedUsers, this.userCount);
      },
      locationsMismatchMessage() {
        return getLocationsMismatchMessage(
          this.permittedLocations,
          this.locationCount
        );
      },

      // selectedItem handles the active menu state and synchronization with the route query 'tab'
      selectedItem: {
        set(val) {
          // FIX: Use .catch() to suppress the Vue Router NavigationDuplicated error/warning
          this.$router
            .replace({ query: { ...this.$route.query, tab: val } })
            .catch(() => {});
        },
        get() {
          // Read the initial tab from the route query, or default to 'general'
          return this.$route.query.tab || 'general';
        },
      },
    },
    watch: {
      // Record every account-tab visit (initial load + changes) in the global
      // Recents menu, e.g. "Billing" (shown with the account/store-cog icon).
      selectedItem: {
        immediate: true,
        handler(tab) {
          this.recordAccountRecent(tab);
        },
      },
    },
    methods: {
      ...mapActions(['addRecentSetting']),
      // Method to update the selected item and trigger the route change via the computed setter
      updateSelectedItem(tabValue) {
        this.selectedItem = tabValue;
      },
      // Add an "Account > <tab>" entry to the Recents "Settings" list. Gated to
      // the same roles that can see the account page (owner / global admin).
      recordAccountRecent(tab) {
        if (
          !this.$auth ||
          !(this.$auth.isGlobalAdmin || this.$auth.isStoreOwner)
        ) {
          return;
        }
        const value = tab || 'general';
        const item = this.menuItems.find((m) => m.value === value);
        const title = (item && item.title) || value;
        this.addRecentSetting({
          userId: this.$auth && this.$auth.user && this.$auth.user.sub,
          storeId: this.storeId,
          setting: {
            key: 'account',
            label: title,
            route: { path: '/account', query: { tab: value } },
            icon: 'mdi-store-cog',
          },
        });
      },

      async fetchCurrentSubscription() {
        this.subscriptionLoading = true;
        try {
          const resp = await this.$http.get(
            `/stripe/subscriptions/${this.storeId}`
          );
          if (resp.data && resp.data.success === false) {
            this.currentSubscription = null;
            return;
          }
          if (resp.data && resp.data.data) {
            this.currentSubscription = resp.data.data;
          }
        } catch (error) {
          console.error('Error fetching subscription:', error);
        } finally {
          this.subscriptionLoading = false;
        }
      },
    },
  };
</script>

<style scoped lang="scss">
  // Add custom styling here if needed for the new vertical menu look.
</style>
