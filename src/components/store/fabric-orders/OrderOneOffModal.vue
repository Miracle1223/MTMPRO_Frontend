<template>
  <v-dialog v-model="dialog" max-width="800">
    <v-card class="pa-1">
      <v-card-title class="pb-0">Order Additional Fabric</v-card-title>
      <v-card-text>
        <v-form ref="clientForm" autocomplete="off">
          <v-row>
            <v-col class="pr-12" md="6">
              <v-card-subtitle class="caps px-0">Order Info</v-card-subtitle>
              <v-card-text class="px-0">
                <v-autocomplete
                  v-model="customerId"
                  :items="customers"
                  :rules="[requiredRule]"
                  item-text="name"
                  item-value="id"
                  label="Customer"
                  outlined
                ></v-autocomplete>
                <v-switch
                  v-model="isUseCustomGarmentNumber"
                  label="Use custom garment number"
                  style="margin-top: -10px"
                  dense
                  inset
                  hide-details
                ></v-switch>
                <v-text-field
                  v-if="isUseCustomGarmentNumber"
                  :rules="[requiredRule]"
                  v-model="garmentNumber"
                  label="Custom Garment #"
                  class="mt-3"
                  outlined
                ></v-text-field>
                <v-autocomplete
                  v-else
                  v-model="garmentId"
                  :items="garments"
                  item-text="garmentNumber"
                  item-value="id"
                  label="Garment #"
                  class="mt-3"
                  outlined
                  :rules="[requiredRule]"
                  :disabled="!customerId"
                  required
                  :hint="
                    !customerId
                      ? 'Select a customer to view available garment numbers'
                      : ''
                  "
                ></v-autocomplete>
                <v-autocomplete
                  v-model="manufacturerId"
                  :items="manufacturers"
                  :rules="[requiredRule]"
                  item-text="name"
                  item-value="id"
                  label="Ship To"
                  outlined
                  required
                ></v-autocomplete>
                <v-radio-group
                  v-model="isBatch"
                  hide-details
                  dense
                  class="mt-0 pt-0"
                >
                  <v-radio
                    label="Batch fabric in purchase order"
                    :value="true"
                  ></v-radio>
                  <v-radio
                    label="Create separate purchase order"
                    :value="false"
                  ></v-radio>
                </v-radio-group>
              </v-card-text>
            </v-col>
            <v-col md="6">
              <v-card>
                <v-card-subtitle class="caps">Fabric</v-card-subtitle>
                <v-card-text>
                  <v-autocomplete
                    v-model="fabricSourceId"
                    :items="fabricSources"
                    :rules="[requiredRule]"
                    item-text="name"
                    item-value="id"
                    label="Supplier"
                    outlined
                    required
                  ></v-autocomplete>
                  <v-text-field
                    v-model="number"
                    :rules="[requiredRule]"
                    label="Fabric #"
                    outlined
                  ></v-text-field>
                  <v-text-field
                    v-model="description"
                    label="Description"
                    outlined
                  ></v-text-field>
                  <v-text-field
                    v-model="quantity"
                    :rules="[requiredRule]"
                    label="Length"
                    outlined
                    :suffix="suffix"
                  ></v-text-field>
                </v-card-text>
              </v-card>
            </v-col>
          </v-row>
        </v-form>
      </v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn
          depressed
          :loading="isSaving"
          color="primary"
          @click="savePurchaseOrder()"
        >
          Add to Purchase Order
        </v-btn>
        <v-btn text @click="close()">Cancel</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
  import { mapGetters } from 'vuex';
  import { formInputRules } from '@/utils/utils';

  export default {
    props: {
      title: {
        type: String,
        default: 'Woah!',
      },
      message: {
        type: String,
        default: '—check it out!',
      },
    },
    data() {
      return {
        dialog: false,
        isBatch: true,
        isUseCustomGarmentNumber: false,
        customers: [],
        garments: [],
        manufacturers: [],
        fabricSources: [],
        customerId: null,
        garmentId: null,
        manufacturerId: null,
        fabricSourceId: null,
        garmentNumber: '',
        suffix: '',
        isSaving: false,
        number: '',
        description: '',
        quantity: '',
        requiredRule: formInputRules.required,
      };
    },
    computed: {
      ...mapGetters(['storeId']),
      fabricSource() {
        return this.fabricSources.find((el) => el.id == this.fabricSourceId);
      },
    },
    watch: {
      customerId(v) {
        if (v) {
          this.getCustomerGarments();
        } else {
          this.garments = [];
        }
      },
      fabricSourceId(v) {
        if (this.fabricSource) {
          if (v) {
            this.suffix = this.fabricSource.unit ? 'meters' : 'yards';
          } else {
            this.suffix = '';
          }
        }
      },
    },
    methods: {
      open() {
        if (this.$refs.clientForm) {
          this.$refs.clientForm.reset();
        }
        this.dialog = true;
        this.$nextTick(() => {
          this.isBatch = true;
          this.isUseCustomGarmentNumber = false;
          this.customers = [];
          this.garments = [];
          this.manufacturers = [];
          this.fabricSources = [];
          this.customerId = null;
          this.garmentId = null;
          this.manufacturerId = null;
          this.fabricSourceId = null;
          this.garmentNumber = '';
          this.isSaving = false;
          this.number = '';
          this.description = '';
          this.quantity = '';
          this.getCustomers();
          this.getManufacturers();
          this.getSelectedFabricSources();
        });
      },
      close() {
        this.dialog = false;
      },
      async getCustomers() {
        const vm = this;
        try {
          const resp = await vm.$http.get(`/customers?storeId=${vm.storeId}`);
          resp.data.forEach((element) => {
            element.name = element.firstName + ' ' + element.lastName;
            vm.customers.push(element);
          });
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async getCustomerGarments() {
        const vm = this;
        try {
          const resp = await vm.$http.get(
            `garment/wardrobeGarments/${vm.storeId}/${vm.customerId}`
          );
          vm.garments = resp.data.filter((el) => el.garmentNumber);
          vm.garments.forEach((el) => {
            el.garmentNumber = el.garmentNumber || '';
          });

          vm.garments.sort((a, b) => {
            if (a.created == null) {
              return 1;
            }
            if (b.created == null) {
              return -1;
            }
            return b.created.getTime() - a.created.getTime();
          });
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async getManufacturers() {
        const vm = this;
        try {
          const resp = await vm.$http.get(
            `/manufacturers?storeId=${vm.storeId}`
          );
          const respShows = await vm.$http.get(
            `/manufacturers/show/${vm.storeId}`
          );
          resp.data.forEach((manu) => {
            const manuShow = respShows.data.find(
              (show) => show.manu.id == manu.id
            );
            if (manuShow) {
              manu.active = manuShow.isShow;
            } else {
              manu.active = true;
            }
          });
          vm.manufacturers = resp.data.filter((el) => el.active);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async getSelectedFabricSources() {
        const vm = this;
        try {
          const resp = await vm.$http.get(
            `/fabric-sources/select/${vm.storeId}`
          );
          vm.fabricSources = resp.data.filter((el) => !el.isStockFabric);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }
      },
      async savePurchaseOrder() {
        const vm = this;
        if (!vm.$refs.clientForm.validate()) {
          return;
        }
        try {
          vm.isSaving = true;
          const payload = {
            storeId: vm.storeId,
            customerId: vm.customerId,
            garmentId: vm.garmentId,
            garmentNumber: vm.garmentNumber,
            manufacturerId: vm.manufacturerId,
            isBatch: vm.isBatch,
            fabricSourceId: vm.fabricSourceId,
            number: vm.number,
            description: vm.description,
            quantity: vm.quantity,
            isUseCustomGarmentNumber: vm.isUseCustomGarmentNumber,
          };
          await vm.$http.post(`/fabric-po/one-off`, payload);
          vm.isSaving = false;
          vm.close();
          vm.$emit('fetch-data');
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
    },
  };
</script>
