<template>
  <v-container>
    <v-card flat>
      <v-card-title class="headline">Retailers</v-card-title>
      <v-card-text class="pt-5">
        <v-tabs v-model="tab">
          <v-tab href="#active">Active Accounts</v-tab>
          <v-tab href="#disabled">Disabled Accounts</v-tab>
        </v-tabs>
        <v-data-table
          :headers="headers"
          :items="storesForTab"
          :items-per-page="-1"
          sort-by="id"
          :sort-desc="true"
          :loading="stores === null"
          no-data-text="No stores exist"
          :search="search"
          hide-default-footer
        >
          <template v-slot:top>
            <div class="d-flex flex-row">
              <div class="d-flex">
                <v-text-field
                  autofocus
                  v-model="search"
                  prepend-inner-icon="mdi-magnify"
                  style="width: 280px"
                  class="mr-4"
                  outlined
                  clearable
                ></v-text-field>
                <!-- Created Date -->
                <v-menu
                  ref="menu"
                  v-model="showMenu"
                  :close-on-content-click="false"
                  :return-value.sync="dates"
                  transition="slide-y-transition"
                >
                  <template v-slot:activator="{ on }">
                    <v-text-field
                      outlined
                      class="mb-4"
                      clearable
                      v-model="dateRangeText"
                      label="Date Range"
                      readonly
                      hide-details
                      @click:clear="clearInput()"
                      v-on="on"
                      append-icon="mdi-menu-down"
                    ></v-text-field>
                  </template>
                  <v-date-picker range color="accent" v-model="dates" no-title>
                    <v-card-actions class="text-right">
                      <v-btn
                        depressed
                        small
                        color="primary"
                        @click="getDateRange(dates)"
                      >
                        OK
                      </v-btn>
                      <v-btn
                        text
                        color="primary"
                        @click="cancelDateRange()"
                        small
                      >
                        Cancel
                      </v-btn>
                    </v-card-actions>
                  </v-date-picker>
                </v-menu>

                <v-autocomplete
                  label="Parent Manufacturer"
                  :items="manufacturers"
                  item-text="name"
                  item-value="id"
                  v-model="manufacturer"
                  style="width: 280px"
                  class="ml-4"
                  outlined
                  clearable
                >
                  <template v-slot:no-data>
                    <v-list-item>
                      <v-list-item-title>No Manufacturers</v-list-item-title>
                    </v-list-item>
                  </template>
                </v-autocomplete>
              </div>
              <v-btn
                id="create-store-button"
                color="success"
                class="d-flex ml-auto"
                depressed
                @click="$refs.modal.open()"
                dark
              >
                <v-icon left size="18">mdi-rocket-launch</v-icon>
                New Account
              </v-btn>
            </div>
          </template>

          <template v-slot:[`item.manufacturer`]="{ item }">
            {{ item.manufacturer ? item.manufacturer.name : '' }}
          </template>

          <template v-slot:[`item.subscription`]="{ item }">
            <v-chip
              small
              :color="getSubscriptionColor(item)"
              text-color="white"
              class="font-weight-medium"
            >
              {{ getSubscriptionLabel(item) }}
            </v-chip>
          </template>

          <template v-slot:[`item.action`]="{ item }">
            <div class="float-right">
              <v-btn small elevation="1" @click="editManu(item)" class="mr-2">
                <v-icon left size="13">mdi-cog</v-icon>
                Settings
              </v-btn>
              <v-btn small elevation="1" @click="navToStore(item)">
                <v-icon small left>mdi-login</v-icon>
                Manage
              </v-btn>
            </div>
          </template>
        </v-data-table>

        <create-store-modal
          :editingManu="editingManu"
          :manufacturers="manufacturers"
          :subscription-plans="subscriptionPlans"
          @storeCreated="addStore"
          @storeUpdated="storeUpdated"
          ref="modal"
        ></create-store-modal>
      </v-card-text>
    </v-card>
  </v-container>
</template>

<script lang="ts">
  import CreateStoreModal from '@/components/global/stores/CreateStoreModal.vue';
  import { filters } from '@/utils/filters';

  import { mapActions } from 'vuex';
  import mixin from '@/utils/mixin';
  export default {
    mixins: [mixin],
    components: {
      CreateStoreModal,
    },
    data() {
      return {
        stores: null,
        headers: [
          { text: 'ID', value: 'id' },
          { text: 'Store Name', value: 'name' },
          { text: 'Permitted Users', value: 'permittedUsers' },
          { text: 'Subscription', value: 'subscription' },
          { text: 'Parent Mfr', value: 'manufacturer' },
          // { text: "City", value: "city" },
          // { text: "State", value: "state" },
          { value: 'edit', sortable: false },
          { value: 'action', sortable: false },
        ],
        search: '',
        editedIndex: -1,
        editingManu: null,
        showMenu: false,
        dates: [],
        dateRangeText: '',
        tab: 'active',
        manufacturers: [],
        manufacturer: null,
        subscriptionPlans: [],
      };
    },
    computed: {
      storesForTab() {
        if (!this.stores?.length) return [];
        return this.stores.filter(
          (store) =>
            Boolean(store.isDisabled) === (this.tab === 'disabled') &&
            (!this.manufacturer || store.manufacturer?.id === this.manufacturer)
        );
      },
    },
    watch: {
      dates(v) {},
    },
    async created() {
      const vm = this;
      try {
        const resp = await vm.$http.get('/stores');
        vm.stores = resp.data;

        vm.getManufacturers();
        vm.fetchSubscriptionPlans();
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: 'error',
        };
        vm.$root.openSnackbar(obj);
      }
    },
    methods: {
      ...mapActions(['setStoreId']),
      async getManufacturers() {
        const vm = this;
        try {
          const resp = await vm.$http.get('/manufacturers?fromGlobal=1');
          vm.manufacturers = resp.data;
          vm.manufacturers.sort((a, b) => a.name.localeCompare(b.name));
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async fetchSubscriptionPlans() {
        const vm = this;
        try {
          const resp = await vm.$http.get('/stripe/subscription-plans');
          vm.subscriptionPlans = resp.data?.data || [];
        } catch (error) {
          console.error('Error fetching subscription plans:', error);
        }
      },
      getDateRange(dateValues) {
        this.$refs.menu.save(dateValues);

        const newValues = dateValues.map((date) => {
          return filters.filteredDate(date);
        });

        this.dateRangeText = newValues.join(' - ');
      },
      cancelDateRange() {
        this.showMenu = false;
      },
      clearInput() {
        this.dateRangeText = '';
        this.dates = [];
      },
      addStore(store) {
        this.stores.push(store);
      },
      navToStore(store) {
        this.setStoreId(store.id);
        localStorage.setItem('storeIdLocal', store.id);
        this.$router.push('customers');
      },
      storeUpdated(manu) {
        Object.assign(this.stores[this.editedIndex], manu);
      },
      editManu(param) {
        this.editedIndex = this.stores.indexOf(param);
        const editingManu = Object.assign({}, param);
        this.$refs.modal.open(editingManu);
      },

      getSubscriptionLabel(store) {
        if (!store.subscription) {
          return 'No Subscription';
        }

        const planType =
          store.subscription.planType?.toLowerCase() ||
          store.subscription.planName?.toLowerCase();

        const map = {
          freemium: 'Free',
          free: 'Free',
          business: 'Business',
          premier: 'Premier',
          concierge: 'Concierge',
        };

        for (const key in map) {
          if (planType?.includes(key)) return map[key];
        }

        return store.subscription.planName || 'No Subscription';
      },

      getSubscriptionColor(store) {
        const label = this.getSubscriptionLabel(store);
        if (label === 'No Subscription') return 'grey';
        if (label === 'Free') return 'blue';
        if (label === 'Concierge') return 'purple';
        return 'success';
      },
    },
  };
</script>

<style scoped lang="scss"></style>
