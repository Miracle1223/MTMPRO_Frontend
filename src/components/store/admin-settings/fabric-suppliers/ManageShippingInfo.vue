<template>
  <v-card flat>
    <v-card-title class="pb-2">Manufacturer Shipping Information</v-card-title>
    <v-card-text class="pb-7">
      This information will appear an purchase orders sent through MTMPRO. Be
      sure to include your manufacturers shipping address, email, or other
      important information that needs to be incuded. A value is required in
      order to send purchase orders.
    </v-card-text>
    <v-card-text class="pt-0">
      <v-data-table
        :headers="headers"
        :items="manufacturers ? manufacturers : []"
        :items-per-page="-1"
        sort-by="name"
        :loading="manufacturers === null"
        no-data-text="No manufacturer shipping info available. Please add order forms to get started."
        :mobile-breakpoint="200"
        :search="search"
        hide-default-footer
      >
        <template v-slot:[`item.shippingAddress`]="{ item }">
          <div class="show-note" v-html="item.shippingAddress"></div>
        </template>
        <template v-slot:[`item.action`]="{ item }">
          <v-btn
            small
            elevation="1"
            id="manage-manufacturer-displayName"
            @click="editShippingAddress(item)"
          >
            <v-icon size="14" left>mdi-pencil</v-icon>
            Edit Info
          </v-btn>
        </template>
      </v-data-table>
    </v-card-text>
    <add-note-modal ref="editShippingModal" />
  </v-card>
</template>

<script lang="ts">
  import { mapGetters } from 'vuex';
  import AddNoteModal from '@/components/store/admin-settings/fabric-pos/EditShippingModal.vue';

  export default {
    props: {
      activator: String,
      supplier: {
        type: Object,
        default: () => {},
      },
    },
    components: {
      AddNoteModal,
    },
    data() {
      return {
        valid: false,
        updatingUnit: false,
        status: false,
        fabricSourceToStoreId: 0,
        unit: 0,
        targetUnit: 0,
        headers: [
          { text: 'Manufacturer', value: 'name' },
          { text: 'Shipping Info', value: 'shippingAddress' },
          { value: 'action', align: 'right', sortable: false },
        ],
        manufacturers: [],
        search: '',
      };
    },
    computed: {
      ...mapGetters(['storeId', 'isPOEnabled']),
    },
    mounted() {
      this.init(this.supplier);
      this.getManufacturers();
    },
    methods: {
      init(item) {
        this.fabricSourceToStoreId = item.fabricSourceToStoreId;
        this.unit = item.unit;
        this.targetUnit = item.targetUnit;
        this.status = item.status;
      },
      resetForm() {
        this.updatingUnit = false;
        this.fabricSourceToStoreId = 0;
        this.unit = 0;
        this.targetUnit = 0;
      },
      async updateUnit(isUpdateStatus = false) {
        const vm = this;
        if (vm.fabricSourceToStoreId) {
          const payload = {
            fabricSourceToStoreId: vm.fabricSourceToStoreId,
            unit: vm.unit,
            targetUnit: vm.targetUnit,
            status: vm.status,
          };
          try {
            if (!isUpdateStatus) {
              vm.updatingUnit = true;
            }
            const resp = await vm.$http.post(`/fabric-sources/unit`, payload);
            if (resp.data == 'failed') {
              const obj = {
                message: 'Cannot update unit',
                color: 'error',
              };
              vm.$root.openSnackbar(obj);
              return;
            }
            const obj = {
              message: 'Supplier settings updated',
              color: 'success',
            };
            vm.$root.openSnackbar(obj);
          } catch (error) {
            const obj = {
              message: `${error.response.statusText}`,
              color: 'error',
            };
            vm.$root.openSnackbar(obj);
          }

          vm.updatingUnit = false;
        }
      },
      async getManufacturers() {
        const vm = this;
        try {
          const resp = await vm.$http.get(
            `/manufacturers?storeId=${vm.storeId}`
          );
          resp.data.forEach((el) => {
            if (el.displayName && el.displayName.length) {
              el.displayName.forEach((ele) => {
                if (ele.storeId === vm.storeId) {
                  el['showName'] = ele.displayName ? ele.displayName : null;
                }
              });
            } else {
              el['showName'] = el.name;
            }
            if (!el.showName) {
              el.showName = el.name;
            }
            el.shippingAddress = '';
            el.shippingId = 0;
          });
          vm.manufacturers = resp.data;
          await vm.fetchShippingAddresses(
            vm.manufacturers.map((manu) => manu.id)
          );
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async fetchShippingAddresses(manuIds) {
        try {
          const resp = await this.$http.post(
            `/manufacturers/shipping-address?storeId=${this.storeId}`,
            {
              manuIds,
            }
          );
          this.manufacturers.forEach((manufacturer) => {
            const manuShipping = resp.data.find(
              (item) => item.manu.id == manufacturer.id
            );

            if (manuShipping) {
              manufacturer.shippingAddress = manuShipping.shippingAddress;
              manufacturer.shippingId = manuShipping.id;
            }
          });
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }
      },
      editShippingAddress(item) {
        this.$refs.editShippingModal.open(item);
      },
    },
  };
</script>
<style scoped lang="scss"></style>
