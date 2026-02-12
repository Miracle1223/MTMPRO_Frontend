<template>
  <v-dialog v-model="isOpen" persistent :activator="activator" fullscreen>
    <v-card>
      <v-container>
        <v-card-title class="pb-6">
          {{ editing ? 'Edit' : 'New' }} Retail Account
        </v-card-title>

        <v-card-text>
          <v-row>
            <v-col cols="6">
              <v-card width="600">
                <v-card-title>Account Details</v-card-title>
                <v-card-text class="pt-2">
                  <v-text-field
                    label="Account Name"
                    v-model="form.name"
                    outlined
                    :autofocus="!editing"
                  ></v-text-field>

                  <v-autocomplete
                    label="Parent Manufacturer (Optional)"
                    :items="manufacturers"
                    item-text="name"
                    item-value="id"
                    v-model="form.manufacturerId"
                    clearable
                    outlined
                  ></v-autocomplete>
                  <div class="mt-2">
                    <v-btn
                      v-if="!form.isDisabled"
                      outlined
                      color="error"
                      @click="checkDisableAccount"
                      :disabled="!editing"
                    >
                      Suspend Account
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
                </v-card-text>
              </v-card>
            </v-col>
            <v-col cols="6">
              <v-card width="600">
                <v-card-title>Plan</v-card-title>
                <v-card-text>
                  <v-form
                    ref="form"
                    autocomplete="off"
                    v-model="valid"
                    lazy-validation
                  >
                    <v-switch
                      v-model="form.isFreeTier"
                      inset
                      dense
                      class="mt-0 mb-6"
                      hide-details
                    >
                      <template v-slot:label>
                        <div>
                          <span class="mr-2">Freemium</span>
                          <v-chip
                            v-if="form.isFreeTier"
                            label
                            small
                            dark
                            color="blue"
                          >
                            Freemium
                          </v-chip>
                          <v-chip v-else label small dark color="success">
                            Paid
                          </v-chip>
                        </div>
                      </template>
                    </v-switch>

                    <v-select
                      v-model="selectedTier"
                      :items="tierOptions"
                      label="Plan"
                      outlined
                      dense
                    ></v-select>

                    <v-menu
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
                          v-model="form.expirationDate"
                          label="Trial Expiration"
                          readonly
                          v-on="on"
                          clearable
                          outlined
                        ></v-text-field>
                      </template>
                      <v-date-picker
                        v-model="defaultFormatDate"
                        color="accent"
                        scrollable
                      >
                        <v-spacer></v-spacer>
                        <v-btn
                          text
                          color="primary"
                          @click="expiringDateMenu = false"
                        >
                          Cancel
                        </v-btn>
                        <v-btn
                          depressed
                          color="primary"
                          @click="
                            $refs.expiringDateMenu.save(form.expirationDate)
                          "
                        >
                          OK
                        </v-btn>
                      </v-date-picker>
                    </v-menu>

                    <v-row>
                      <v-col cols="6">
                        <v-text-field
                          outlined
                          type="number"
                          v-model="form.permittedUsers"
                          label="Paid User Seats"
                        ></v-text-field>
                      </v-col>
                      <v-col cols="6">
                        <v-text-field
                          outlined
                          type="number"
                          label="Actual Users"
                          disabled
                          :value="0"
                        ></v-text-field>
                      </v-col>
                    </v-row>

                    <v-card-subtitle class="px-0 caps pb-0">
                      Add-Ons
                    </v-card-subtitle>
                    <v-switch
                      label="Fabric PO"
                      v-model="form.isPOEnabled"
                      inset
                      dense
                      hide-details
                      class="mt-0"
                    ></v-switch>
                    <v-switch
                      label="Multi-Store"
                      v-model="form.isMultiStoreEnabled"
                      inset
                      dense
                      hide-details
                      class="mt-0 mb-2"
                    ></v-switch>
                    <v-text-field
                      outlined
                      dense
                      type="number"
                      v-model="form.permittedLocations"
                      label="Permitted Locations"
                      :disabled="!form.isMultiStoreEnabled"
                    ></v-text-field>
                  </v-form>
                </v-card-text>
              </v-card>
            </v-col>
            <v-col cols="6">
              <v-card>
                <v-card-title>Billing</v-card-title>
                <v-card-text>
                  <v-text-field
                    outlined
                    type="number"
                    v-model="form.adminDiscount"
                    label="Administrative Discount"
                    prefix="$"
                    suffix="/month"
                  ></v-text-field>
                </v-card-text>
              </v-card>
            </v-col>
          </v-row>
        </v-card-text>
      </v-container>
      <v-divider></v-divider>
      <v-container class="pa-0">
        <v-card-actions class="px-6 pt-4">
          <v-btn
            :color="!editing ? 'success' : 'primary'"
            dark
            :loading="crudStore"
            :disabled="!form.name || !valid"
            @click="editing ? saveStore() : createStore()"
          >
            {{ editing ? 'Update Account' : 'Create Account' }}
          </v-btn>
          <v-btn text @click="closeModal" class="mr-2">Cancel</v-btn>
        </v-card-actions>

        <disable-store-modal ref="disableStoreModal" @confirm="disableStore" />
      </v-container>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
  import DisableStoreModal from './DisableStoreModal.vue';
  import { formInputRules, stateAbbrs } from '@/utils/utils';

  const DEFAULT_FORM = Object.freeze({
    id: null,
    name: '',
    expirationDate: '',
    permittedUsers: 1,
    manufacturerId: null,
    isDisabled: false,
    address: '',
    state: '',
    zip: '',
    isFreeTier: true,
    // Business
    isGalleryEnabled: true,
    isLinkedEnabled: true,
    isAltsEnabled: true,
    isCalendarEnabled: true,
    isLogicField: true,
    isMfrLimited: true,
    isMeasurementProfileEnabled: true,
    hasAllStatuses: true,
    isMeasurementBoundary: true,
    isGarmentShortcutEnabled: true,
    // Premier
    isReviewProcess: false,
    isMasterMeasurementFormEnabled: false,
    isCustomStatusEnabled: false,
    isReplicateCustomerGarment: false,
    // Add-Ons
    isPOEnabled: false,
    isMultiStoreEnabled: false,
    permittedLocations: 1,
    adminDiscount: 0,
  });

  export default {
    components: { DisableStoreModal },
    props: {
      activator: String,
      manufacturers: { type: Array, default: () => [] },
    },
    data() {
      return {
        isOpen: false,
        editing: false,
        valid: true,
        form: { ...DEFAULT_FORM },
        rules: formInputRules,
        crudStore: false,
        states: stateAbbrs,
        expiringDateMenu: false,
        defaultFormatDate: '',

        selectedTier: 'business',
        tierOptions: [
          { text: 'Business', value: 'business' },
          { text: 'Premier', value: 'premier' },
          { text: 'Concierge', value: 'concierge' },
        ],
      };
    },
    watch: {
      selectedTier(val) {
        this.applyTierLogic(val);
      },
      defaultFormatDate(value) {
        if (value) this.form.expirationDate = this.formatDate(value);
      },
      'form.isMultiStoreEnabled'(val) {
        if (!val) this.form.permittedLocations = 1;
      },
    },
    methods: {
      applyTierLogic(tier) {
        this.form.isGalleryEnabled = true;
        this.form.isLinkedEnabled = true;
        this.form.isAltsEnabled = true;
        this.form.isCalendarEnabled = true;
        this.form.isLogicField = true;
        this.form.isMfrLimited = true;
        this.form.isMeasurementProfileEnabled = true;
        this.form.hasAllStatuses = true;
        this.form.isMeasurementBoundary = true;
        this.form.isGarmentShortcutEnabled = true;

        const isHighTier = tier === 'premier' || tier === 'concierge';
        this.form.isReviewProcess = isHighTier;
        this.form.isMasterMeasurementFormEnabled = isHighTier;
        this.form.isCustomStatusEnabled = isHighTier;
        this.form.isReplicateCustomerGarment = isHighTier;

        if (tier === 'concierge') {
          // Future logic
        }
      },

      open(editingManu) {
        if (editingManu) {
          this.editing = true;
          this.form = { ...DEFAULT_FORM, ...editingManu };
          this.selectedTier = editingManu.isReviewProcess
            ? 'premier'
            : 'business';

          if (this.form.expirationDate) {
            const [m, d, y] = this.form.expirationDate.split('/');
            this.defaultFormatDate = `${y}-${m}-${d}`;
          }
        } else {
          this.editing = false;
          this.form = { ...DEFAULT_FORM };
          this.selectedTier = 'business';

          const expiration = new Date();
          expiration.setDate(expiration.getDate() + 31);
          this.defaultFormatDate = expiration.toISOString().substr(0, 10);

          if (this.$refs.form) this.$refs.form.resetValidation();
        }
        this.isOpen = true;
      },

      closeModal() {
        this.isOpen = false;
      },

      formatDate(date) {
        if (!date) return null;
        const [year, month, day] = date.split('-');
        return `${month}/${day}/${year}`;
      },

      async createStore() {
        if (!this.$refs.form.validate()) return;
        this.crudStore = true;
        try {
          const payload = {
            ...this.form,
            permittedUsers: Number(this.form.permittedUsers),
            permittedLocations: Number(this.form.permittedLocations),
          };
          const resp = await this.$http.post('/stores', payload);
          this.$root.openSnackbar({
            message: 'Account created successfully',
            color: 'success',
          });
          this.closeModal();
          this.$emit('storeCreated', resp.data);
        } catch (error) {
          this.$root.openSnackbar({
            message: error.response?.statusText || 'Error',
            color: 'error',
          });
        } finally {
          this.crudStore = false;
        }
      },

      async saveStore() {
        if (!this.$refs.form.validate()) return;
        this.crudStore = true;
        try {
          const payload = {
            ...this.form,
            permittedUsers: Number(this.form.permittedUsers),
            permittedLocations: Number(this.form.permittedLocations),
            expirationDate: this.form.expirationDate || null,
          };
          const resp = await this.$http.patch('/stores', payload);
          this.$root.openSnackbar({
            message: 'Account updated',
            color: 'info',
          });
          this.closeModal();
          this.$emit('storeUpdated', resp.data);
        } catch (error) {
          this.$root.openSnackbar({
            message: error.response?.statusText || 'Error',
            color: 'error',
          });
        } finally {
          this.crudStore = false;
        }
      },

      checkDisableAccount() {
        this.$refs.disableStoreModal.open();
      },

      async activateStore() {
        try {
          const resp = await this.$http.put(`/stores/${this.form.id}/activate`);
          this.$root.openSnackbar({
            message: 'Account activated',
            color: 'success',
          });
          this.closeModal();
          this.$emit('storeUpdated', resp.data);
        } catch (error) {
          this.$root.openSnackbar({
            message: 'Failed to activate',
            color: 'error',
          });
        }
      },

      async disableStore() {
        try {
          const resp = await this.$http.put(`/stores/${this.form.id}/disable`);
          this.$root.openSnackbar({
            message: 'Account disabled',
            color: 'warning',
          });
          this.closeModal();
          this.$emit('storeUpdated', resp.data);
        } catch (error) {
          this.$root.openSnackbar({
            message: 'Failed to disable',
            color: 'error',
          });
        }
      },
    },
  };
</script>

<style lang="scss" scoped>
  .v-btn.v-btn--disabled.v-btn--has-bg::v-deep {
    background-color: rgba(0, 0, 0, 0.12) !important;
  }
</style>
