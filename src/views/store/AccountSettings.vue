<template>
  <v-container v-if="$auth.isGlobalAdmin || $auth.isStoreOwner">
    <v-card flat v-if="billingWarning">
      <v-card-text>
        <v-card-text class="pt-0 mt-n2">
          <div
            class="notice-error notice--text px-4 py-4 mt-4 mb-3 d-flex flex-row align-start"
          >
            <v-icon color="error" class="mr-3 mt-1">mdi-alert-circle</v-icon>

            <div>
              <!-- condition - no subscription -->
              <div>
                Your account currently does not have a selected subcription.
                Please select a subscription to prevent interruption to your
                MTMPRO account.
              </div>
              <!-- condition - paid seats more than users -->
              <div>
                You currently have X paid seats, but only Y users. Please assign
                Z additional users to the paid seats, or remove the paid seats
                from your subscription in the billing screen.
              </div>
              <!-- condition - paid locations more than assigned -->
              <div>
                You currently have X paid locations, and only Y locations
                assigned. Please assign Z additional location, or remove the
                paid locations from the billing screen.
              </div>
            </div>
          </div>
        </v-card-text>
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
                      v-if="item.title == 'Billing'"
                      label
                      color="blue darken-2"
                      x-small
                      dark
                      class="ml-auto"
                    >
                      New
                    </v-chip>
                    <v-icon
                      v-if="item.title == 'Billing' && billingWarning"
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

          <div
            v-if="
              selectedItem === 'account_options' &&
              ($auth.isGlobalAdmin || $auth.isStoreOwner)
            "
            class="mb-10"
          >
            <manage-account-option ref="accountOptions"></manage-account-option>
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
  import ManageAccountOption from '@/components/store/admin-settings/account-options/ManageAccountOption';
  import ManageBilling from '@/components/store/account-settings/ManageBilling';
  import GeneralSettings from '@/components/store/admin-settings/general/GeneralSettings.vue';
  import ImportCustomers from '@/components/store/admin-settings/import-customers/ImportCustomers.vue';

  export default {
    name: 'AdminSettings',
    components: {
      Users,
      MultiStores,
      ManageAccountOption,
      ManageBilling,
      GeneralSettings,
      ImportCustomers,
    },
    data() {
      return {
        loading: false,
        billingWarning: true, //placeholder
        // Menu Data Array for v-for loop
        menuItems: [
          { title: 'General', value: 'general', icon: 'mdi-cog' },
          {
            title: 'Users & Permissions',
            value: 'users',
            icon: 'mdi-account-group',
          },
          { title: 'Billing', value: 'billing', icon: 'mdi-credit-card' },
          {
            title: 'Locations',
            value: 'multi_stores',
            icon: 'mdi-map-marker-multiple',
          },
          { title: 'Branding', value: 'account_options', icon: 'mdi-palette' },
          {
            title: 'Import Customers',
            value: 'import_customers',
            icon: 'mdi-application-import',
          },
        ],
      };
    },
    computed: {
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
    methods: {
      // Method to update the selected item and trigger the route change via the computed setter
      updateSelectedItem(tabValue) {
        this.selectedItem = tabValue;
      },
    },
  };
</script>

<style scoped lang="scss">
  // Add custom styling here if needed for the new vertical menu look.
</style>
