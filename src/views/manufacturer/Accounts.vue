<template>
  <v-container>
    <v-card flat>
      <v-card-title class="headline pb-8">Accounts</v-card-title>
      <v-card-text
        :class="$vuetify.breakpoint.smAndUp ? 'd-flex align-center' : ''"
        class="pb-2"
      >
        <!-- <v-btn
          color="primary"
          :block="$vuetify.breakpoint.xs"
          :class="$vuetify.breakpoint.smAndUp ? 'mr-3' : 'mb-3'"
          class="elevation-0"
          id="add-account"
          @click="$refs.addAcctModal.open()"
        >
          <v-icon dark left size="17">mdi-plus</v-icon>Add Account
        </v-btn> -->
        <v-text-field
          placeholder="Search Accounts"
          v-model="search"
          hide-details
          dense
          outlined
          prepend-inner-icon="mdi-magnify"
          :style="
            $vuetify.breakpoint.smAndUp ? 'max-width:200px' : 'min-width: 100%'
          "
          class="mr-3"
          :class="{ 'mt-5': $vuetify.breakpoint.xsOnly }"
          autoCorrect="off"
          autoComplete="off"
        ></v-text-field>
      </v-card-text>
      <v-card-text>
        <v-data-table
          class="action-icon"
          :headers="headers"
          :items-per-page="20"
          :loading="false"
          :items="stores"
          no-data-text="There are currently no accounts."
          :search="search"
        >
          <template v-slot:[`item.assigned`]="{ item }">
            <v-avatar v-if="item.assigned" size="24" class="mr-2">
              <img
                alt="Avatar"
                :src="item.assigned?.picture"
                class="img-optimize"
              />
            </v-avatar>
            {{ getAssignedName(item) }}
          </template>
          <template v-slot:[`item.carrier`]="{ item }">
            <v-avatar
              v-if="item.carrierIcon"
              tile
              size="50"
              style="border-radius: 8px !important; overflow: hidden"
            >
              <img :src="item.carrierIcon" />
            </v-avatar>
          </template>
          <template v-slot:[`item.action`]="{ item }">
            <v-btn
              small
              elevation="1"
              class="float-right"
              @click="handleManageAccount(item)"
            >
              Manage Account
            </v-btn>
          </template>
        </v-data-table>
      </v-card-text>
    </v-card>
    <!-- <add-account-modal ref="addAcctModal" /> -->
    <!-- <account-settings-modal ref="acctSettingsModal" /> -->
    <manage-account-modal ref="manageAccountModal" @updated="handleUpdate" />
  </v-container>
</template>

<script>
  import { mapGetters, mapActions } from 'vuex';
  import _ from 'lodash';
  import AddAccountModal from '@/components/manufacturer/accounts/AddAccountModal.vue';
  import ManageAccountModal from '@/components/manufacturer/accounts/ManageAccountModal.vue';
  // import AccountSettingsModal from "@/components/manufacturer/accounts/AccountSettingsModal.vue";

  export default {
    components: {
      // AddAccountModal,
      // AccountSettingsModal,
      ManageAccountModal,
    },
    async created() {},
    async mounted() {
      this.handleUpdate();
    },
    data() {
      return {
        stores: [],
        info: [],
        prefixes: [],
        search: '',
        headers: [
          { text: 'Account', value: 'name', sortable: true },
          { text: 'Prefix', value: 'prefix', sortable: false },
          { text: 'Assigned', value: 'assigned', sortable: false },
          { text: 'Default carrier', value: 'carrier', sortable: false },
          { value: 'action', sortable: false, width: '1%' },
        ],
        carrierAvatars: {
          UPS: '/carriers/ups.webp',
          FedEx: '/carriers/fedex.webp',
          DHL: '/carriers/dhl.webp',
          'SF Express': '/carriers/sf.webp',
        },
      };
    },
    computed: {
      ...mapGetters(['portalId']),
    },
    methods: {
      ...mapActions({}),
      getAssignedName(item) {
        if (!item.assigned || !item.assigned.user_metadata) {
          return '';
        }
        const el = item.assigned.user_metadata;
        return `${el.firstName} ${el.lastName}`;
      },
      async fetchAccounts() {
        const vm = this;
        try {
          const resp = await vm.$http.get(`/m/portals/accounts/${vm.portalId}`);
          resp.data.forEach((el) => {
            el.assigned = null;
            el.carrier = null;
            el.prefix = '';
          });
          vm.stores = resp.data;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async fetchAccountInfo() {
        const vm = this;
        try {
          const resp = await vm.$http.get(
            `/m/portals/portal-info/${vm.portalId}`
          );
          vm.info = resp.data;
          vm.stores.forEach((store) => {
            const storeId = store.id;
            const data = vm.info.find((el) => el.store?.id === storeId);
            if (data) {
              store.assigned = data.user;
              store.carrier = data.carrier;
              store.carrierIcon = vm.carrierAvatars[store.carrier] || '';
            }
          });
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async fetchManufacturerPrefixes() {
        const vm = this;
        try {
          const resp = await vm.$http.get(
            `/manufacturers/portal/prefix/${vm.portalId}`
          );
          vm.prefixes = resp.data;
          vm.stores.forEach((store) => {
            const storeId = store.id;
            const data = vm.prefixes.find((el) => el.storeId === storeId);
            if (data) {
              store.prefix = data.prefix;
            }
          });
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
        return null;
      },
      handleManageAccount(item) {
        this.$refs.manageAccountModal.open(item.id);
      },
      async handleUpdate() {
        await this.fetchAccounts();
        await this.fetchAccountInfo();
        await this.fetchManufacturerPrefixes();
      },
    },
  };
</script>

<style scoped lang="scss">
  .v-autocomplete.search-tags::v-deep {
    max-width: fit-content;
    min-width: 280px;
    input {
      padding: 18px 0 18px 4px !important;
      margin-top: -2px;
    }
    .v-chip {
      position: relative;
      display: inline-block;
      padding: 0 10px !important;
      font-size: 0.875rem;
      font-weight: 400;
      border-radius: 5px;
      background: #504156 !important;
      color: #fff !important;
      height: 24px !important;
      .v-icon {
        color: rgba(255, 255, 255, 0.9);
      }
    }
  }
  .v-list::v-deep {
    .v-list-item {
      min-height: 38px;
      .v-list-item__action {
        margin: 6px 16px 6px 0;
      }
      .v-list-item__title {
        padding: 0;
        font-size: 0.875rem;
        font-weight: 400;
      }
      i.mdi-checkbox-marked {
        color: #504156 !important;
      }
      &.v-list-item--active .v-list-item__title {
        color: #504156 !important;
      }
    }
  }
  .phone-type {
    text-transform: lowercase;
    margin-left: 6px;
    color: rgba(0, 0, 0, 0.6);
  }
</style>
