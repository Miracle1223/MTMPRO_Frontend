<template>
  <v-dialog v-model="dialog" persistent :activator="activator" max-width="800">
    <v-card class="pa-2">
      <v-card-title>{{ editing ? 'Edit' : 'New' }} Manufacturer</v-card-title>
      <v-card-text>
        <v-form ref="form" autocomplete="off" v-model="valid" lazy-validation>
          <v-row class="mb-4">
            <v-col>
              <v-text-field
                label="Name"
                :rules="[rules.required]"
                v-model="form.name"
                required
                outlined
                hide-details
                class="mt-2"
                persistent-hint
                hint="Name as it is displayed in MTMPRO"
              ></v-text-field>
            </v-col>
            <v-col>
              <v-switch
                inset
                dense
                color="primary"
                v-model="form.isSearchable"
                @change="isGlobalSwitched"
                :true-value="true"
                :false-value="false"
                label="Searchable"
                hide-details
                class="mt-0"
              ></v-switch>
              <v-switch
                inset
                dense
                color="primary"
                v-model="form.isGlobal"
                @change="isGlobalSwitched"
                :true-value="true"
                :false-value="false"
                label="Global"
                hide-details
                class="mt-0"
              ></v-switch>
            </v-col>
            <v-col v-show="!form.isGlobal" cols="12">
              <v-autocomplete
                multiple
                outlined
                label="Store"
                :items="stores"
                :rules="[rules.conditionallyRequired]"
                item-text="name"
                item-value="id"
                v-model="form.storeId"
                small-chips
              ></v-autocomplete>
            </v-col>
          </v-row>
          <v-tabs>
            <v-tab href="#orders">Orders</v-tab>
            <v-tab href="#shipping">Shipping Address</v-tab>
            <v-tab href="#portal">Portal</v-tab>
            <v-tab href="#marketing">Marketing</v-tab>
            <v-tab-item value="orders" :transition="false">
              <v-card-subtitle class="caps px-0">
                Required Email Recipient
              </v-card-subtitle>
              <v-text-field
                placeholder="Email Address"
                class="mb-5"
                v-model="fixedMail"
                outlined
                hide-details
                style="max-width: 300px"
              ></v-text-field>
              <v-switch
                inset
                dense
                color="primary"
                v-model="form.isRequiredFieldEnabled"
                @change="isGlobalSwitched"
                :true-value="true"
                :false-value="false"
                label="Users can not submit garment is required fields are empty"
                hide-details
                class="mt-0 ml-n1"
              ></v-switch>
              <v-card-subtitle class="caps px-0 pb-0">
                Conversion
              </v-card-subtitle>
              <v-radio-group
                v-model="form.isUserOption"
                dense
                hide-details
                class="mb-4 mt-2"
              >
                <v-radio
                  :value="1"
                  label="User Selects"
                  color="black"
                ></v-radio>
                <v-radio
                  :value="2"
                  label="Imperial (feet and Inches)"
                  color="black"
                ></v-radio>
                <v-radio
                  :value="3"
                  label="Imperial (total inches)"
                  color="black"
                ></v-radio>
                <v-radio :value="4" label="Metric" color="black"></v-radio>
              </v-radio-group>
              <!-- <v-col cols='4' v-if='editing'>
              <v-img :src='form.imgUrl' contain></v-img>
            </v-col> -->

              <!-- 
              <template v-if="editing">
                <a :href="form.imgUrl" target="_blank">Current Photo</a>
              </template> -->
              <!--<v-file-input
                ref="img"
                accept="image/*"
                label="Image"
                :rules="[rules.imgRequired]"
                v-model="form.image"
              ></v-file-input>-->
              <!-- <v-file-input
                ref="img"
                accept="image/*"
                label="Image"
                v-model="form.image"
              ></v-file-input> -->

              <!-- <v-switch
            class="mt-5"
            color="primary"
            v-model="form.ActiveStatus"
            :true-value="true"
            :false-value="false"
            label="Active"
          ></v-switch> -->
            </v-tab-item>
            <v-tab-item value="portal" :transition="false">
              <v-autocomplete
                label="Portal"
                :items="portals"
                item-text="name"
                item-value="id"
                v-model="form.portalId"
                outlined
                style="max-width: 300px"
              ></v-autocomplete>
            </v-tab-item>
            <v-tab-item value="shipping" :transition="false">
              <v-textarea
                v-model="form.shippingAddress"
                outlined
                placeholder="Shipping address"
                hide-details
              />
            </v-tab-item>
          </v-tabs>
        </v-form>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn
            color="primary"
            @click="editing ? saveManufacturer() : createManufacturer()"
            :loading="savingManufacturer"
            depressed
          >
            Save
          </v-btn>
          <v-btn depressed @click="resetForm">Cancel</v-btn>
        </v-card-actions>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
  import { formInputRules } from '@/utils/utils';
  const defaultForm = Object.freeze({
    name: '',
    image: null,
    isSearchable: true,
    isGlobal: true,
    isRequiredFieldEnabled: false,
    shippingAddress: '',
    storeId: [],
    isUserOption: 1,
    portalId: null,
  });
  export default {
    props: {
      activator: String,
      emails: {
        type: Array,
        default: () => [],
      },
      selectedStores: {
        type: Array,
        default: () => [],
      },
    },
    data() {
      return {
        dialog: false,
        valid: true,
        form: Object.assign({}, defaultForm),
        stores: null,
        editing: false,
        savingManufacturer: false,
        emailArray: [],
        fixedMail: '',
        manufName: '',
        portals: [],
      };
    },
    async created() {
      if (this.$auth.isGlobalAdmin) {
        const vm = this;
        try {
          const resp = await vm.$http.get('/stores');
          this.stores = resp.data.sort((a, b) => a.name.localeCompare(b.name));
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      }
    },
    methods: {
      open(editingManu: any) {
        this.dialog = true;
        if (editingManu) {
          this.editing = true;
          if (this.emails && this.emails.length) {
            this.fixedMail = this.emails[0].email;
          }
          this.form = editingManu;
          if (this.selectedStores.length) {
            let ids = [];
            this.selectedStores.forEach((el: { store: { id: any } }) => {
              ids.push(el.store.id);
            });
            this.form.storeId = ids;
          }
          this.manufName = this.form.name;
          this.getPortals();
        } else {
          this.savingManufacturer = false;
          this.editing = false;
          this.fixedMail = '';
          this.emailArray = [];
          this.$nextTick(() => {
            this.form = Object.assign({}, defaultForm);
          });
        }
      },
      async getPortals() {
        const vm = this;
        try {
          const resp = await vm.$http.get('/m/portals');
          vm.portals = resp.data;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      isGlobalSwitched(val: boolean) {
        if (!val && this.selectedStores && this.selectedStores.length) {
          let ids = [];
          this.selectedStores.forEach((el: { store: { id: any } }) => {
            ids.push(el.store.id);
          });
          this.form.storeId = ids;
        }
      },
      resetForm() {
        this.savingManufacturer = false;
        this.editing = false;
        this.dialog = false;
        this.fixedMail = '';
        this.emailArray = [];
        this.$refs.form.reset();
        this.$nextTick(() => {
          this.form = Object.assign({}, defaultForm);
        });
      },
      async createManufacturer() {
        const vm = this;
        if (vm.$refs.form.validate()) {
          vm.savingManufacturer = true;

          // //If global switch is false but no store selected so byDefault make switch true
          if (vm.form.storeId && !vm.form.storeId.length) {
            vm.form.isGlobal = true;
          }
          const formData = {
            name: vm.form.name,
            storeId: null,
            isSearchable: vm.form.isSearchable,
            isGlobal: vm.form.isGlobal,
            isUserOption: vm.form.isUserOption,
            isRequiredFieldEnabled: vm.form.isRequiredFieldEnabled,
          };
          if (this.fixedMail) {
            formData['email'] = this.fixedMail;
          }
          if (!this.form.isGlobal) {
            formData['manuStoresIds'] = this.form.storeId;
          }
          try {
            const resp = await vm.$http.post('/manufacturers', formData);
            const obj = {
              message: 'Manufacturer created!',
              color: 'success',
            };
            vm.$root.openSnackbar(obj);
            vm.$refs.form.resetValidation();
            this.form = Object.assign({}, defaultForm);
            this.$emit('newManufacturerCreated', resp.data);
            vm.dialog = false;
          } catch (error) {
            const obj = {
              message: `${error.response.statusText}`,
              color: 'error',
            };
            vm.$root.openSnackbar(obj);
          }

          vm.savingManufacturer = false;
        }
      },
      async saveManufacturer() {
        const vm = this;
        if (vm.$refs.form.validate()) {
          vm.savingManufacturer = true;
          try {
            if (this.fixedMail) {
              this.emailArray[0] = this.fixedMail;
            } else {
              this.emailArray = [];
            }
            let formData: {
              [x: string]: any;
              manuId?: any;
              storeId?: null;
              //            ActiveStatus?: any;
              email?: any;
              name?: any;
            };

            if (this.manufName !== this.form.name) {
              formData = {
                manuId: vm.form.id,
                storeId: null,
                //              ActiveStatus: vm.form.ActiveStatus,
                email: this.emailArray,
                name: this.form.name,
                portalId: this.form.portalId,
              };
            } else {
              formData = {
                manuId: vm.form.id,
                storeId: null,
                //              ActiveStatus: vm.form.ActiveStatus,
                email: this.emailArray,
                portalId: this.form.portalId,
              };
            }
            if (!this.form.isGlobal) {
              formData['manuStoresIds'] = this.form.storeId;
            }
            formData['isUserOption'] = this.form.isUserOption;
            formData['isSearchable'] = this.form.isSearchable;
            formData['shippingAddress'] = this.form.shippingAddress;
            formData['isRequiredFieldEnabled'] =
              this.form.isRequiredFieldEnabled;
            const resp = await vm.$http.put(`/manufacturers/email`, formData);

            vm.$refs.form.resetValidation();
            vm.form = Object.assign({}, defaultForm);
            vm.$emit('manufacturerUpdated', resp.data);
            vm.editing = false;
            vm.dialog = false;
          } catch (error) {
            const obj = {
              message: `${error.response.statusText}`,
              color: 'error',
            };
            vm.$root.openSnackbar(obj);
          }
          vm.savingManufacturer = false;
        }
      },
    },
    computed: {
      rules() {
        const vm = this;
        return {
          ...formInputRules,

          conditionallyRequired: (val: any) => {
            return vm.editing
              ? true
              : vm.form.isGlobal
              ? true
              : vm.form.storeId
              ? true
              : 'Store required';
          },
        };
      },
    },
  };
</script>
<style scoped lang="scss">
  .v-tabs::v-deep .v-slide-group__content {
    margin-left: 0;
  }
  .theme--light.v-chip:not(.v-chip--active) {
    background: #f6f6f6;
  }
  .v-window__container {
    overflow: visible;
  }
</style>
