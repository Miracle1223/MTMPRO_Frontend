<template>
  <v-dialog v-model="isOpen" persistent :activator="activator" max-width="700">
    <v-card>
      <v-card-title>{{ editing ? 'Edit' : 'New' }} Retail Account</v-card-title>
      <v-card-text class="pt-1">
        <v-form ref="form" autocomplete="off" v-model="valid" lazy-validation>
          <v-row>
            <v-col cols="6" class="pt-5">
              <v-text-field
                label="Account Name"
                :rules="[rules.required]"
                v-model="form.name"
                required
                outlined
              ></v-text-field>
              <!-- <v-col cols="12" md="4" class='py-0'>
                <v-text-field
                label="Email"
                :rules="[rules.required, rules.email]"
                v-model="form.email"
                ></v-text-field>
            </v-col>
            <v-col cols="12" class="py-0">
              <v-text-field
                label="Address "
                v-model="form.address"
              ></v-text-field>
            </v-col>
            <v-col cols="12" md="8" class="py-0">
              <v-text-field label="City" v-model="form.city"></v-text-field>
            </v-col>
            <v-col cols="12" md="2" sm="6" class="py-0">
              <v-select
                :items="states"
                label="State"
                v-model="form.state"
              ></v-select>
            </v-col>
            <v-col cols="12" md="2" sm="6" class="py-0">
              <v-text-field label="Zip" v-model="form.zip"></v-text-field>
            </v-col> -->
              <v-menu
                clearable
                ref="expiringDateMenu"
                v-model="expiringDateMenu"
                :close-on-content-click="false"
                :return-value.sync="form.expirationDate"
                transition="scale-transition"
                offset-y
                min-width="290px"
              >
                <template v-slot:activator="{ on }">
                  <v-text-field
                    data-private
                    v-model="form.expirationDate"
                    label="Trial Expiration Date"
                    readonly
                    v-on="on"
                    clearable
                    outlined
                  ></v-text-field>
                </template>
                <v-date-picker
                  ref="picker"
                  v-model="defaultFormatDate"
                  color="accent"
                  scrollable
                >
                  <!-- :month-format="" -->
                  <v-spacer></v-spacer>
                  <v-btn
                    depressed
                    color="primary"
                    @click="$refs.expiringDateMenu.save(form.expirationDate)"
                  >
                    OK
                  </v-btn>
                  <v-btn text color="primary" @click="expiringDateMenu = false">
                    Cancel
                  </v-btn>
                </v-date-picker>
              </v-menu>
              <div>
                <v-text-field
                  outlined
                  type="number"
                  v-model="form.permittedUsers"
                  label="Permitted Users"
                ></v-text-field>
              </div>
              <div>
                <v-text-field
                  outlined
                  type="number"
                  v-model="form.permittedLocations"
                  label="Number of locations"
                ></v-text-field>
              </div>
              <div>
                <v-autocomplete
                  label="Parent Manufacturer"
                  :items="manufacturers"
                  item-text="name"
                  item-value="id"
                  v-model="form.manufacturerId"
                  clearable
                  outlined
                >
                  <template v-slot:no-data>
                    <v-list-item>
                      <v-list-item-title>No Manufacturers</v-list-item-title>
                    </v-list-item>
                  </template>
                </v-autocomplete>
              </div>
              <div v-if="editing">
                <v-btn
                  v-if="!form.isDisabled"
                  dark
                  depressed
                  color="error"
                  @click="checkDisableAccount"
                >
                  Disable Account
                </v-btn>
                <v-btn
                  v-else
                  dark
                  color="warning"
                  depressed
                  @click="activateStore"
                >
                  Reactivate Account
                </v-btn>
              </div>
            </v-col>
            <!-- <div><v-divider vertical></v-divider></div> -->
            <v-col cols="12" md="6" sm="6" class="pl-7">
              <v-switch
                label="Free Tier"
                v-model="form.isFreeTier"
                hide-details
                dense
                inset
                class="mt-0"
              ></v-switch>
              <v-switch
                label="Fabric Purchase Ordering"
                v-model="form.isPOEnabled"
                hide-details
                dense
                inset
              ></v-switch>
              <v-switch
                label="Gallery View"
                v-model="form.isGalleryEnabled"
                hide-details
                dense
                inset
              ></v-switch>
              <v-switch
                label="Linked Measurement"
                v-model="form.isLinkedEnabled"
                hide-details
                dense
                inset
              ></v-switch>
              <v-switch
                label="Alterations"
                v-model="form.isAltsEnabled"
                hide-details
                dense
                inset
              ></v-switch>
              <v-switch
                label="Calendar and Settings"
                v-model="form.isCalendarEnabled"
                hide-details
                dense
                inset
              ></v-switch>
              <v-switch
                label="Order Form Logic"
                v-model="form.isLogicField"
                hide-details
                dense
                inset
              ></v-switch>
              <v-switch
                label="Can Add Manufacturers"
                v-model="form.isMfrLimited"
                hide-details
                dense
                inset
              ></v-switch>
              <v-switch
                label="Multi-Store Capability"
                v-model="form.isMultiStoreEnabled"
                hide-details
                dense
                inset
              ></v-switch>
              <v-switch
                label="Review Process"
                v-model="form.isReviewProcess"
                hide-details
                dense
                inset
              ></v-switch>
              <v-switch
                label="Measurement Boundaries"
                v-model="form.isMeasurementBoundary"
                hide-details
                dense
                inset
              ></v-switch>
              <v-switch
                label="All Statuses"
                v-model="form.hasAllStatuses"
                hide-details
                dense
                inset
              ></v-switch>
              <v-switch
                label="Fit Profiles"
                v-model="form.isMeasurementProfileEnabled"
                hide-details
                dense
                inset
              ></v-switch>
              <v-switch
                label="Master Measurement Form"
                v-model="form.isMasterMeasurementFormEnabled"
                hide-details
                dense
                inset
              ></v-switch>
              <v-switch
                label="Garment Shortcuts"
                v-model="form.isGarmentShortcutEnabled"
                hide-details
                dense
                inset
              ></v-switch>
              <v-switch
                label="Replicate Customer Garment"
                v-model="form.isReplicateCustomerGarment"
                hide-details
                dense
                inset
              ></v-switch>
              <v-switch
                label="Custom Status"
                v-model="form.isCustomStatusEnabled"
                hide-details
                dense
                inset
              ></v-switch>
            </v-col>
          </v-row>
        </v-form>
      </v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>
        <ModalButtons
          @cancel="resetForm"
          @save="editing ? saveStore() : createStore()"
          :saveText="editing ? 'Update Account' : 'Create Account'"
          :loading="crudStore"
        />
      </v-card-actions>
    </v-card>
    <disable-store-modal ref="disableStoreModal" @confirm="disableStore" />
  </v-dialog>
</template>

<script lang="ts">
  import ModalButtons from '@/components/utility/ModalButtons.vue';
  import DisableStoreModal from './DisableStoreModal.vue';
  import { formInputRules, stateAbbrs } from '@/utils/utils';
  export default {
    components: {
      ModalButtons,
      DisableStoreModal,
    },
    props: {
      activator: String,
      manufacturers: {
        type: Array,
        default: () => [],
      },
    },
    data() {
      const defaultForm = Object.freeze({
        name: '',
        address: '',
        state: '',
        zip: '',
        expirationDate: '',
        isFreeTier: false,
        isReplicateCustomerGarment: false,
        isPOEnabled: false,
        isGalleryEnabled: false,
        isLinkedEnabled: false,
        isAltsEnabled: false,
        isCalendarEnabled: false,
        isLogicField: false,
        isMfrLimited: false,
        permittedUsers: 1,
        permittedLocations: 1,
        isMultiStoreEnabled: false,
        isReviewProcess: false,
        isMeasurementBoundary: false,
        hasAllStatuses: false,
        isMeasurementProfileEnabled: false,
        isMasterMeasurementFormEnabled: false,
        isGarmentShortcutEnabled: false,
        isCustomStatusEnabled: false,
        isDisabled: false,
        manufacturerId: null,
      });
      return {
        isOpen: false,
        editing: false,
        valid: true,
        form: Object.assign({}, defaultForm),
        rules: formInputRules,
        crudStore: false,
        snackbar: false,
        snackbarColor: null,
        timeout: 4000,
        createStatus: '',
        states: stateAbbrs,
        expiringDateMenu: false,
        defaultFormatDate: '',
      };
    },
    watch: {
      defaultFormatDate(value) {
        this.form.expirationDate = this.formatDate(value);
      },
      'form.expirationDate'(val) {
        if (!val) {
          this.defaultFormatDate = '';
        }
      },
      'form.isMultiStoreEnabled'(val) {
        if (!val) {
          this.form.permittedLocations = 1;
        }
      },
    },
    methods: {
      open(editingManu) {
        if (editingManu) {
          this.editing = true;
          this.form = editingManu;
          this.form.manufacturerId = editingManu.manufacturer?.id || null;
        } else {
          if (this.$refs.form) {
            this.$refs.form.reset();
          }
          this.form.name = '';
          this.form.address = '';
          this.form.state = '';
          this.form.zip = '';
          this.form.expirationDate = '';
          this.form.isFreeTier = false;
          this.form.isReplicateCustomerGarment = false;
          this.form.isPOEnabled = false;
          this.form.isGalleryEnabled = false;
          this.form.isLinkedEnabled = false;
          this.form.isAltsEnabled = false;
          this.form.isCalendarEnabled = false;
          this.form.isLogicField = false;
          this.form.isMfrLimited = false;
          this.form.permittedUsers = 1;
          this.form.permittedLocations = 1;
          this.form.isMultiStoreEnabled = false;
          this.form.isReviewProcess = false;
          this.form.isMeasurementBoundary = false;
          this.form.hasAllStatuses = false;
          this.form.isMeasurementProfileEnabled = false;
          this.form.isMasterMeasurementFormEnabled = false;
          this.form.isGarmentShortcutEnabled = false;
          this.form.isCustomStatusEnabled = false;
          this.form.isDisabled = false;
          this.form.manufacturerId = null;
        }
        this.isOpen = true;
      },
      resetForm() {
        this.editing = false;
        this.isOpen = false;
        this.$refs.form.reset();
      },
      async createStore() {
        const vm = this;
        if (vm.$refs.form.validate()) {
          vm.crudStore = true;
          // if (!vm.form.expirationDate) {
          //   vm.form.expirationDate = "None";
          // }
          const options = {
            headers: {
              'Content-Type': 'application/json',
            },
          };
          try {
            const resp = await vm.$http.post(
              '/stores',
              {
                ...vm.form,
                permittedUsers: +vm.form.permittedUsers,
                permittedLocations: +vm.form.permittedLocations,
              },
              options
            );
            const obj = {
              message: 'Store created',
              color: 'info',
            };
            vm.$root.openSnackbar(obj);
            vm.$refs.form.reset();
            vm.isOpen = false;
            vm.$emit('storeCreated', resp.data);
          } catch (error) {
            const obj = {
              message: `${error.response.statusText}`,
              color: 'error',
            };
            vm.$root.openSnackbar(obj);
          }
          vm.crudStore = false;
        }
      },
      async saveStore() {
        const vm = this;
        if (vm.$refs.form.validate()) {
          vm.crudStore = true;
          const options = {
            headers: {
              'Content-Type': 'application/json',
            },
          };
          try {
            const formData = {
              id: vm.form.id,
              name: vm.form.name,
              address: vm.form.address,
              city: vm.form.city,
              state: vm.form.state,
              zip: vm.form.zip,
              expirationDate: vm.form.expirationDate
                ? vm.form.expirationDate
                : null,
              isFreeTier: vm.form.isFreeTier,
              isReplicateCustomerGarment: vm.form.isReplicateCustomerGarment,
              isPOEnabled: vm.form.isPOEnabled,
              isGalleryEnabled: vm.form.isGalleryEnabled,
              isLinkedEnabled: vm.form.isLinkedEnabled,
              isAltsEnabled: vm.form.isAltsEnabled,
              isCalendarEnabled: vm.form.isCalendarEnabled,
              isLogicField: vm.form.isLogicField,
              isMfrLimited: vm.form.isMfrLimited,
              permittedUsers: +vm.form.permittedUsers,
              permittedLocations: +vm.form.permittedLocations,
              isMultiStoreEnabled: vm.form.isMultiStoreEnabled,
              isReviewProcess: vm.form.isReviewProcess,
              isMeasurementBoundary: vm.form.isMeasurementBoundary,
              hasAllStatuses: vm.form.hasAllStatuses,
              isMeasurementProfileEnabled: vm.form.isMeasurementProfileEnabled,
              isMasterMeasurementFormEnabled:
                vm.form.isMasterMeasurementFormEnabled,
              isGarmentShortcutEnabled: vm.form.isGarmentShortcutEnabled,
              isCustomStatusEnabled: vm.form.isCustomStatusEnabled,
              manufacturerId: vm.form.manufacturerId,
            };
            const resp = await vm.$http.patch('/stores', formData, options);
            const obj = {
              message: 'Store updated',
              color: 'info',
            };
            vm.$root.openSnackbar(obj);
            vm.$refs.form.reset();
            vm.editing = false;
            vm.isOpen = false;
            vm.$emit('storeUpdated', resp.data);
          } catch (error) {
            const obj = {
              message: `${error.response.statusText}`,
              color: 'error',
            };
            vm.$root.openSnackbar(obj);
          }
          vm.crudStore = false;
        }
      },
      checkDisableAccount() {
        this.$refs.disableStoreModal.open();
      },
      async activateStore() {
        const vm = this;
        try {
          const resp = await vm.$http.put(`/stores/${vm.form.id}/activate`);
          const obj = {
            message: 'Account activated',
            color: 'info',
          };
          vm.$root.openSnackbar(obj);
          vm.editing = false;
          vm.isOpen = false;
          vm.$emit('storeUpdated', resp.data);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async disableStore() {
        const vm = this;
        try {
          const resp = await vm.$http.put(`/stores/${vm.form.id}/disable`);
          const obj = {
            message: 'Account disabled',
            color: 'info',
          };
          vm.$root.openSnackbar(obj);
          vm.editing = false;
          vm.isOpen = false;
          vm.$emit('storeUpdated', resp.data);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      formatDate(date) {
        if (!date) return null;
        const [year, month, day] = date.split('-');
        return `${month}/${day}/${year}`;
      },
    },
  };
</script>
<style scoped lang="scss"></style>
