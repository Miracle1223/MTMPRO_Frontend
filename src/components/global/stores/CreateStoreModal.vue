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
                  <div
                    v-if="editing && !hasSubscription && !plansLoading"
                    class="text-center py-8"
                  >
                    <v-icon size="48" color="grey lighten-1" class="mb-4">
                      mdi-alert-circle-outline
                    </v-icon>
                    <div class="text-h6 mb-2">No Subscription Found</div>
                    <div class="text-body-2 grey--text">
                      This store needs to subscribe to a plan from the billing
                      section
                    </div>
                  </div>
                  <v-form
                    v-else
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
                      :disabled="editing"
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
                      :items="editing ? dynamicTierOptions : tierOptions"
                      label="Plan"
                      outlined
                      dense
                      :readonly="editing"
                      :disabled="editing"
                      :loading="plansLoading"
                    ></v-select>

                    <v-menu
                      v-if="form.isFreeTier"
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
                          :disabled="editing"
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

                    <v-text-field
                      v-else
                      v-model="nextBillingDate"
                      label="Next Billing"
                      outlined
                      readonly
                      disabled
                    ></v-text-field>

                    <v-row>
                      <v-col cols="6">
                        <v-text-field
                          outlined
                          type="number"
                          v-model="form.permittedUsers"
                          label="Paid User Seats"
                          :readonly="editing"
                          :disabled="editing"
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
                      :disabled="editing"
                    ></v-switch>
                    <v-switch
                      label="Multi-Store"
                      v-model="form.isMultiStoreEnabled"
                      inset
                      dense
                      hide-details
                      class="mt-0 mb-2"
                      :disabled="editing"
                    ></v-switch>
                    <v-text-field
                      outlined
                      dense
                      type="number"
                      v-model="form.permittedLocations"
                      label="Permitted Locations"
                      :disabled="!form.isMultiStoreEnabled || editing"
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
                    v-model.number="form.adminDiscount"
                    label="Administrative Discount"
                    prefix="$"
                    suffix="/month"
                    :rules="[
                      (v) => v >= 0 || 'Discount must be 0 or greater',
                      (v) =>
                        v === '' ||
                        v === null ||
                        !isNaN(v) ||
                        'Must be a valid number',
                    ]"
                    min="0"
                    step="0.01"
                    @keypress="preventInvalidChars"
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
      subscriptionPlans: { type: Array, default: () => [] },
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
        dynamicTierOptions: [],
        plansLoading: false,
        nextBillingDate: '',
        hasSubscription: false,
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
      subscriptionPlans(newPlans) {
        if (this.editing && newPlans && newPlans.length > 0) {
          this.dynamicTierOptions = newPlans.map((plan) => ({
            text: plan.name,
            value: plan.name.toLowerCase(),
          }));
        }
      },
    },
    methods: {
      preventInvalidChars(event) {
        const char = event.key;
        if (char === 'e' || char === 'E' || char === '+' || char === '-') {
          event.preventDefault();
        }
      },

      async fetchStoreSubscription(storeId) {
        try {
          const resp = await this.$http.get(`/stripe/subscriptions/${storeId}`);

          if (resp.data && resp.data.success === false) {
            this.hasSubscription = false;
            return;
          }

          if (resp.data?.data?.subscription) {
            this.hasSubscription = true;
            const sub = resp.data.data.subscription;
            const ent = resp.data.data.entitlement;

            const isFreemiumPlan =
              sub.planName && sub.planName.toLowerCase().includes('freemium');
            this.form.isFreeTier = isFreemiumPlan;

            if (ent) {
              this.form.permittedUsers =
                ent.paidSeats || this.form.permittedUsers;
              this.form.isPOEnabled = ent.fabricAddonEnabled || false;
              this.form.isMultiStoreEnabled = ent.multiLocationEnabled || false;
              this.form.permittedLocations = ent.paidLocations || 1;
            }

            if (sub.currentPeriodEnd) {
              const date = new Date(sub.currentPeriodEnd);
              const month = String(date.getMonth() + 1).padStart(2, '0');
              const day = String(date.getDate()).padStart(2, '0');
              const year = date.getFullYear();

              if (isFreemiumPlan) {
                this.form.expirationDate = `${month}/${day}/${year}`;
              } else {
                this.nextBillingDate = `${month}/${day}/${year}`;
              }
            }

            if (sub.planName) {
              this.selectedTier = sub.planName.toLowerCase();
            }
          } else {
            this.hasSubscription = false;
          }
        } catch (error) {
          console.error('Error fetching subscription:', error);
          this.hasSubscription = false;
        }
      },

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

      async open(editingManu) {
        this.isOpen = true;

        if (editingManu) {
          this.editing = true;
          this.form = { ...DEFAULT_FORM, ...editingManu };

          if (this.subscriptionPlans && this.subscriptionPlans.length > 0) {
            this.dynamicTierOptions = this.subscriptionPlans.map((plan) => ({
              text: plan.name,
              value: plan.name.toLowerCase(),
            }));
          }

          this.plansLoading = true;
          this.fetchStoreSubscription(editingManu.id).finally(() => {
            this.plansLoading = false;
          });

          if (!this.selectedTier) {
            this.selectedTier = editingManu.isReviewProcess
              ? 'premier'
              : 'business';
          }

          if (this.form.expirationDate) {
            const [m, d, y] = this.form.expirationDate.split('/');
            this.defaultFormatDate = `${y}-${m}-${d}`;
          }
        } else {
          this.editing = false;
          this.form = { ...DEFAULT_FORM };
          this.selectedTier = 'business';
          this.nextBillingDate = '';

          const expiration = new Date();
          expiration.setDate(expiration.getDate() + 31);
          this.defaultFormatDate = expiration.toISOString().substr(0, 10);

          if (this.$refs.form) this.$refs.form.resetValidation();
        }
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
        if (!this.$refs.form || !this.$refs.form.validate()) return;

        if (this.form.adminDiscount < 0 || isNaN(this.form.adminDiscount)) {
          return;
        }

        this.crudStore = true;
        try {
          const payload = {
            ...this.form,
            permittedUsers: Number(this.form.permittedUsers),
            permittedLocations: Number(this.form.permittedLocations),
            adminDiscount:
              this.form.adminDiscount === '' || this.form.adminDiscount === null
                ? 0
                : Number(this.form.adminDiscount),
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
        if (this.$refs.form && !this.$refs.form.validate()) return;

        if (this.form.adminDiscount < 0 || isNaN(this.form.adminDiscount)) {
          this.$root.openSnackbar({
            message: 'Administrative discount must be 0 or greater',
            color: 'error',
          });
          return;
        }
        this.crudStore = true;
        try {
          const payload = {
            ...this.form,
            permittedUsers: Number(this.form.permittedUsers),
            permittedLocations: Number(this.form.permittedLocations),
            expirationDate: this.form.expirationDate || null,
            adminDiscount:
              this.form.adminDiscount === '' || this.form.adminDiscount === null
                ? 0
                : Number(this.form.adminDiscount),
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
