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
                  <!-- Loading State -->
                  <div v-if="plansLoading" class="text-center py-8">
                    <v-progress-circular
                      indeterminate
                      color="grey lighten-1"
                      width="2"
                      size="30"
                    ></v-progress-circular>
                    <div class="mt-2 text-body-2 grey--text">
                      Loading subscription...
                    </div>
                  </div>

                  <div
                    v-else-if="editing && !hasSubscription && !form.isConcierge"
                    class="text-center py-8"
                  >
                    <v-icon size="48" color="grey lighten-1" class="mb-4">
                      mdi-alert-circle-outline
                    </v-icon>
                    <div class="text-h6 mb-2">No Subscription Found</div>
                    <div class="text-body-2 grey--text mb-4">
                      This store can subscribe to a plan from the billing
                      section, or you can enable Concierge mode below
                    </div>

                    <v-switch
                      v-model="form.isConcierge"
                      inset
                      dense
                      class="mt-4 d-inline-flex"
                      hide-details
                    >
                      <template v-slot:label>
                        <div>
                          <span class="mr-2">Enable Concierge Plan</span>
                          <v-chip
                            v-if="form.isConcierge"
                            label
                            small
                            dark
                            color="purple"
                          >
                            Concierge
                          </v-chip>
                        </div>
                      </template>
                    </v-switch>
                  </div>
                  <v-form
                    v-if="
                      !plansLoading &&
                      (!editing || hasSubscription || form.isConcierge)
                    "
                    ref="form"
                    autocomplete="off"
                    v-model="valid"
                    lazy-validation
                  >
                    <v-switch
                      v-if="!shouldHideFreemiumAndPlan"
                      v-model="form.isFreeTier"
                      :key="`freemium-${switchKey}`"
                      inset
                      dense
                      class="mt-0 mb-6"
                      hide-details
                      :disabled="editing || form.isConcierge"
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

                    <v-switch
                      v-if="editing"
                      v-model="form.isConcierge"
                      inset
                      dense
                      class="mt-0 mb-6"
                      hide-details
                    >
                      <template v-slot:label>
                        <div>
                          <span class="mr-2">Concierge Plan</span>
                          <v-chip
                            v-if="form.isConcierge"
                            label
                            small
                            dark
                            color="purple"
                          >
                            Concierge
                          </v-chip>
                        </div>
                      </template>
                    </v-switch>

                    <div v-if="editing && form.isConcierge" class="mb-2">
                      <a
                        href="https://dashboard.stripe.com/subscriptions?status=active"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="text-decoration-none"
                      >
                        <v-icon small color="primary" class="mr-1">
                          mdi-open-in-new
                        </v-icon>
                        <span class="primary--text">
                          Open Stripe Dashboard to copy Subscription ID
                        </span>
                      </a>
                    </div>

                    <v-text-field
                      v-if="editing && form.isConcierge"
                      v-model="form.subscriptionId"
                      label="Subscription ID"
                      outlined
                      dense
                      placeholder="sub_xxxxxxxxxxxxx"
                      class="mb-4"
                      :rules="
                        form.isConcierge
                          ? [
                              (v) => !!v || 'Subscription ID is required',
                              (v) =>
                                (v &&
                                  typeof v === 'string' &&
                                  v.startsWith('sub_')) ||
                                'Must start with sub_',
                            ]
                          : []
                      "
                      validate-on-blur
                    ></v-text-field>

                    <v-select
                      v-if="!shouldHideFreemiumAndPlan"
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
                      v-if="form.isFreeTier && !form.isConcierge"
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
                      v-else-if="!shouldHideFreemiumAndPlan"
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
                          v-model.number="form.permittedUsers"
                          label="Paid User Seats"
                          :readonly="editing && !form.isConcierge"
                          :disabled="editing && !form.isConcierge"
                          :rules="[
                            (v) => {
                              // For Concierge in edit mode, require at least 1
                              if (editing && form.isConcierge) {
                                return (
                                  v >= 1 || 'Must be at least 1 for Concierge'
                                );
                              }
                              return v >= 0 || 'Cannot be negative';
                            },
                            (v) =>
                              Number.isInteger(Number(v)) ||
                              'Must be a whole number',
                          ]"
                          :min="editing && form.isConcierge ? 1 : 0"
                          step="1"
                          @keypress="preventDecimalInput"
                        ></v-text-field>
                      </v-col>
                      <v-col cols="6" v-if="!form.isConcierge">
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
                      :disabled="editing && !form.isConcierge"
                    ></v-switch>
                    <v-switch
                      label="Multi-Store"
                      v-model="form.isMultiStoreEnabled"
                      inset
                      dense
                      hide-details
                      class="mt-0 mb-2"
                      :disabled="editing && !form.isConcierge"
                    ></v-switch>
                    <v-text-field
                      outlined
                      dense
                      type="number"
                      v-model.number="form.permittedLocations"
                      label="Permitted Locations"
                      :disabled="
                        !form.isMultiStoreEnabled ||
                        (editing && !form.isConcierge)
                      "
                      :rules="[
                        (v) => {
                          // For Concierge in edit mode with Multi-Store enabled, require at least 1
                          if (
                            editing &&
                            form.isConcierge &&
                            form.isMultiStoreEnabled
                          ) {
                            return (
                              v >= 1 ||
                              'Must be at least 1 when Multi-Store is enabled'
                            );
                          }
                          return v >= 0 || 'Cannot be negative';
                        },
                        (v) =>
                          Number.isInteger(Number(v)) ||
                          'Must be a whole number',
                      ]"
                      :min="
                        editing && form.isConcierge && form.isMultiStoreEnabled
                          ? 1
                          : 0
                      "
                      step="1"
                      @keypress="preventDecimalInput"
                    ></v-text-field>

                    <!-- Stripe Quantity Update Note -->
                    <v-alert
                      v-if="editing && form.isConcierge"
                      type="info"
                      outlined
                      dense
                      class="mt-2 mb-0"
                    >
                      <div class="text-body-2">
                        <strong>Note:</strong>
                        When updating user seats, locations, or add-ons, please
                        ensure the changes are entered correctly and synced with
                        your Stripe subscription. Please be aware that any
                        incorrect entries may affect your billing.
                      </div>
                    </v-alert>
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
                  <v-switch
                    v-model="form.isPaywallActivated"
                    inset
                    dense
                    hide-details
                    class="mt-0"
                  >
                    <template v-slot:label>
                      <div>
                        <span class="mr-2">Paywall Activated</span>
                        <v-chip
                          v-if="form.isPaywallActivated"
                          label
                          small
                          dark
                          color="error"
                        >
                          Active
                        </v-chip>
                      </div>
                    </template>
                  </v-switch>
                </v-card-text>
              </v-card>
            </v-col>
            <v-col v-if="editing" cols="6">
              <v-card width="600">
                <v-card-title>Business Address</v-card-title>
                <v-card-text>
                  <template v-if="hasAddressInfo">
                    <div v-if="form.address">{{ form.address }}</div>
                    <div v-if="form.address2">{{ form.address2 }}</div>
                    <div v-if="cityStateZip">{{ cityStateZip }}</div>
                    <div v-if="form.country">{{ form.country }}</div>
                    <div v-if="form.website" class="mt-3">
                      <a
                        :href="websiteHref"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {{ form.website }}
                      </a>
                    </div>
                  </template>
                  <div v-else class="grey--text">No address on file</div>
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
            :disabled="!form.name || !isFormValid"
            @click="editing ? saveStore() : createStore()"
          >
            {{ editing ? 'Update Account' : 'Create Account' }}
          </v-btn>
          <v-btn text @click="closeModal" class="mr-2">Cancel</v-btn>
        </v-card-actions>

        <disable-store-modal ref="disableStoreModal" @confirm="disableStore" />

        <!-- Cancel Concierge Confirmation Dialog -->
        <v-dialog
          v-model="showCancelConciergeDialog"
          max-width="500"
          persistent
        >
          <v-card>
            <v-card-title>Cancel Concierge Plan?</v-card-title>
            <v-card-text class="pt-0">
              <div class="mb-3">
                Are you sure you want to remove this retailer from the Concierge
                plan?
              </div>
              <v-alert type="info" outlined dense class="mb-0">
                <div class="text-body-2">
                  <strong>Note:</strong>
                  This downgrade is only on MTMPRO. You will need to manually
                  cancel the subscription in Stripe to stop billing.
                </div>
                <div class="mt-2">
                  <a
                    href="https://dashboard.stripe.com/subscriptions"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="text-decoration-none"
                  >
                    <v-icon small color="primary" class="mr-1">
                      mdi-open-in-new
                    </v-icon>
                    <span class="primary--text">Open Stripe Dashboard</span>
                  </a>
                </div>
              </v-alert>
            </v-card-text>
            <v-card-actions class="pt-6">
              <v-spacer></v-spacer>
              <v-btn
                dark
                depressed
                color="error"
                @click="confirmCancelConcierge"
              >
                Remove Concierge
              </v-btn>
              <v-btn text @click="cancelConciergeCancel">Go back</v-btn>
            </v-card-actions>
          </v-card>
        </v-dialog>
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
    address2: '',
    city: '',
    state: '',
    zip: '',
    country: '',
    website: '',
    isFreeTier: true,
    isConcierge: false,
    subscriptionId: '',
    // Business
    isGalleryEnabled: true,
    isLinkedEnabled: true,
    isAltsEnabled: true,
    isCalendarEnabled: true,
    isLogicField: true,
    isMfrLimited: false,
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
    isPaywallActivated: false,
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
        currentSubscription: null,
        showCancelConciergeDialog: false,
        isConfirmingConciergeCancel: false,
        originalFormState: null, // Track original form state before Concierge changes
        switchKey: 0, // Force re-render of switches when needed
      };
    },
    computed: {
      isFormValid() {
        // Basic check for account name
        if (!this.form.name) return false;

        // If Concierge is enabled, check if subscription ID is provided and valid
        if (this.form.isConcierge) {
          if (!this.form.subscriptionId) return false;
          // Check if subscriptionId is a string before calling startsWith
          if (
            typeof this.form.subscriptionId === 'string' &&
            !this.form.subscriptionId.startsWith('sub_')
          ) {
            return false;
          }
        }

        // For non-Concierge or when Concierge requirements are met, use form's valid state
        // But if form hasn't been validated yet (valid is true by default), allow it
        return true;
      },
      wasOriginallyOnConcierge() {
        return (
          (this.editing &&
            this.currentSubscription?.subscription?.metadata?.planType?.toLowerCase() ===
              'concierge') ||
          (this.editing &&
            this.currentSubscription?.subscription?.planType?.toLowerCase() ===
              'concierge')
        );
      },
      shouldHideFreemiumAndPlan() {
        return this.form.isConcierge || this.wasOriginallyOnConcierge;
      },
      hasAddressInfo() {
        return !!(
          this.form.address ||
          this.form.address2 ||
          this.form.city ||
          this.form.state ||
          this.form.zip ||
          this.form.country ||
          this.form.website
        );
      },
      cityStateZip() {
        return [this.form.city, this.form.state, this.form.zip]
          .filter(Boolean)
          .join(', ');
      },
      websiteHref() {
        if (!this.form.website) return '';
        return /^https?:\/\//i.test(this.form.website)
          ? this.form.website
          : `https://${this.form.website}`;
      },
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
      'form.isConcierge'(newVal, oldVal) {
        // Skip watcher logic if we're in the middle of confirming cancellation
        if (this.isConfirmingConciergeCancel) {
          return;
        }

        // Check if user is turning OFF Concierge (was true, now false)
        // AND they were originally subscribed to Concierge (not just toggling during setup)
        if (oldVal === true && newVal === false && this.editing) {
          // Only show confirmation if they were ALREADY on Concierge plan
          const wasOriginallyOnConcierge =
            this.currentSubscription?.subscription?.metadata?.planType?.toLowerCase() ===
              'concierge' ||
            this.currentSubscription?.subscription?.planType?.toLowerCase() ===
              'concierge';

          if (wasOriginallyOnConcierge) {
            this.isConfirmingConciergeCancel = true;
            this.showCancelConciergeDialog = true;
            this.$nextTick(() => {
              this.form.isConcierge = true;
              this.$nextTick(() => {
                this.isConfirmingConciergeCancel = false;
              });
            });
            return;
          }
        }

        if (newVal) {
          // Save the original form state before enabling Concierge
          if (this.originalFormState === null) {
            this.originalFormState = {
              isFreeTier: this.form.isFreeTier,
              permittedUsers: this.form.permittedUsers,
              permittedLocations: this.form.permittedLocations,
              isPOEnabled: this.form.isPOEnabled,
              isMultiStoreEnabled: this.form.isMultiStoreEnabled,
            };
          }
          this.$set(this.form, 'isFreeTier', false);
        } else {
          // Restore the original form state when Concierge is disabled
          if (this.originalFormState !== null) {
            this.$set(
              this.form,
              'isFreeTier',
              this.originalFormState.isFreeTier
            );
            this.$set(
              this.form,
              'permittedUsers',
              this.originalFormState.permittedUsers
            );
            this.$set(
              this.form,
              'permittedLocations',
              this.originalFormState.permittedLocations
            );
            this.$set(
              this.form,
              'isPOEnabled',
              this.originalFormState.isPOEnabled
            );
            this.$set(
              this.form,
              'isMultiStoreEnabled',
              this.originalFormState.isMultiStoreEnabled
            );
            this.originalFormState = null; // Reset after restoring
            this.switchKey++; // Force re-render of switches
          }
          // Clear subscription ID when Concierge is disabled
          this.form.subscriptionId = '';
        }
        // Reset form validation after change
        this.$nextTick(() => {
          if (this.$refs.form) {
            this.$refs.form.resetValidation();
          }
        });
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
      preventInvalidChars(event: KeyboardEvent) {
        const char = event.key;
        if (char === 'e' || char === 'E' || char === '+' || char === '-') {
          event.preventDefault();
        }
      },

      preventDecimalInput(event: KeyboardEvent) {
        const char = event.key;
        if (
          char === 'e' ||
          char === 'E' ||
          char === '+' ||
          char === '-' ||
          char === '.'
        ) {
          event.preventDefault();
        }
      },

      async fetchStoreSubscription(storeId) {
        try {
          const resp = await this.$http.get(`/stripe/subscriptions/${storeId}`);

          if (resp.data && resp.data.success === false) {
            this.hasSubscription = false;
            this.currentSubscription = null;
            return;
          }

          if (resp.data?.data?.subscription) {
            this.hasSubscription = true;
            const sub = resp.data.data.subscription;
            const ent = resp.data.data.entitlement;

            // Store the current subscription for comparison
            this.currentSubscription = resp.data.data;

            const isFreemiumPlan =
              sub.planName && sub.planName.toLowerCase().includes('freemium');
            this.form.isFreeTier = isFreemiumPlan;

            // Check if it's a Concierge plan from metadata
            const isConcierge =
              sub.metadata?.planType?.toLowerCase() === 'concierge' ||
              sub.planType?.toLowerCase() === 'concierge';
            this.form.isConcierge = isConcierge;

            // If Concierge, populate the subscription ID from the subscription object
            if (isConcierge && sub.stripeSubscriptionId) {
              this.form.subscriptionId = sub.stripeSubscriptionId;
            }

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
        this.form.isMfrLimited = false;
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

        // Reset the original form state tracker when opening the modal
        this.originalFormState = null;
        this.switchKey = 0;
      },

      closeModal() {
        this.isOpen = false;

        // Clean up form state and trackers
        this.form = { ...DEFAULT_FORM };
        this.originalFormState = null;
        this.switchKey = 0;
        this.currentSubscription = null;
        this.hasSubscription = false;
        this.plansLoading = false;
        this.nextBillingDate = '';
        this.selectedTier = 'business';
        this.defaultFormatDate = '';
        this.expiringDateMenu = false;
        this.showCancelConciergeDialog = false;
        this.isConfirmingConciergeCancel = false;

        // Reset form validation
        this.$nextTick(() => {
          if (this.$refs.form) {
            this.$refs.form.resetValidation();
          }
        });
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

        // Validate Concierge subscription ID
        if (this.form.isConcierge && !this.form.subscriptionId) {
          this.$root.openSnackbar({
            message: 'Subscription ID is required for Concierge plan',
            color: 'error',
          });
          return;
        }

        this.crudStore = true;
        try {
          // Destructure to exclude Concierge fields from the spread
          const { isConcierge, subscriptionId, ...formWithoutConcierge } =
            this.form;

          const payload = {
            ...formWithoutConcierge,
            permittedUsers: Number(this.form.permittedUsers),
            permittedLocations: Number(this.form.permittedLocations),
            expirationDate: this.form.expirationDate || null,
            adminDiscount:
              this.form.adminDiscount === '' || this.form.adminDiscount === null
                ? 0
                : Number(this.form.adminDiscount),
          };

          // Only include Concierge-related fields if Concierge status has changed or is active
          const originalIsConcierge =
            this.currentSubscription?.subscription?.metadata?.planType?.toLowerCase() ===
              'concierge' ||
            this.currentSubscription?.subscription?.planType?.toLowerCase() ===
              'concierge';
          const conciergeModeChanged =
            this.form.isConcierge !== originalIsConcierge;

          if (this.form.isConcierge || conciergeModeChanged) {
            payload.isConcierge = this.form.isConcierge || false;
            payload.subscriptionId = this.form.isConcierge
              ? this.form.subscriptionId
              : null;

            // When enabling Concierge, ensure all Business + Premium features are enabled
            if (this.form.isConcierge) {
              // Business features
              payload.isGalleryEnabled = true;
              payload.isLinkedEnabled = true;
              payload.isAltsEnabled = true;
              payload.isCalendarEnabled = true;
              payload.isLogicField = true;
              payload.isMeasurementProfileEnabled = true;
              payload.hasAllStatuses = true;
              payload.isMeasurementBoundary = true;
              payload.isGarmentShortcutEnabled = true;
              // Premium features
              payload.isReviewProcess = true;
              payload.isMasterMeasurementFormEnabled = true;
              payload.isCustomStatusEnabled = true;
              payload.isReplicateCustomerGarment = true;
            } else if (conciergeModeChanged && !this.form.isConcierge) {
              // When disabling Concierge, reset all Business + Premium features to false
              // Business features
              payload.isGalleryEnabled = false;
              payload.isLinkedEnabled = false;
              payload.isAltsEnabled = false;
              payload.isCalendarEnabled = false;
              payload.isLogicField = false;
              payload.isMeasurementProfileEnabled = false;
              payload.hasAllStatuses = false;
              payload.isMeasurementBoundary = false;
              payload.isGarmentShortcutEnabled = false;
              // Premium features
              payload.isReviewProcess = false;
              payload.isMasterMeasurementFormEnabled = false;
              payload.isCustomStatusEnabled = false;
              payload.isReplicateCustomerGarment = false;
              // Turn off add-ons
              payload.isPOEnabled = false;
              payload.isMultiStoreEnabled = false;
              // Reset users and locations to 1
              payload.permittedUsers = 1;
              payload.permittedLocations = 1;
            }
          }
          const resp = await this.$http.patch('/stores', payload);
          this.$root.openSnackbar({
            message: 'Account updated',
            color: 'info',
          });
          this.closeModal();
          this.$emit('storeUpdated', resp.data);
        } catch (error) {
          this.$root.openSnackbar({
            message:
              error.response?.statusText ||
              error?.response?.data?.message ||
              'Error',
            color: 'error',
          });
        } finally {
          this.crudStore = false;
        }
      },

      confirmCancelConcierge() {
        // User confirmed - actually disable Concierge
        this.showCancelConciergeDialog = false;
        this.isConfirmingConciergeCancel = true;
        this.form.isConcierge = false;
        this.form.subscriptionId = '';

        // Reset all Business features to false
        this.form.isGalleryEnabled = false;
        this.form.isLinkedEnabled = false;
        this.form.isAltsEnabled = false;
        this.form.isCalendarEnabled = false;
        this.form.isLogicField = false;
        this.form.isMfrLimited = false;
        this.form.isMeasurementProfileEnabled = false;
        this.form.hasAllStatuses = false;
        this.form.isMeasurementBoundary = false;
        this.form.isGarmentShortcutEnabled = false;

        // Reset all Premium features to false
        this.form.isReviewProcess = false;
        this.form.isMasterMeasurementFormEnabled = false;
        this.form.isCustomStatusEnabled = false;
        this.form.isReplicateCustomerGarment = false;

        // Turn off add-ons
        this.form.isPOEnabled = false;
        this.form.isMultiStoreEnabled = false;

        // Reset users and locations to 1
        this.form.permittedUsers = 1;
        this.form.permittedLocations = 1;

        this.$nextTick(() => {
          if (this.$refs.form) {
            this.$refs.form.resetValidation();
          }
          // Reset flag
          this.isConfirmingConciergeCancel = false;
        });
      },

      cancelConciergeCancel() {
        // User cancelled - keep Concierge enabled
        this.showCancelConciergeDialog = false;
        // The toggle is already reverted to true in the watcher
        // Just ensure the flag is reset
        this.isConfirmingConciergeCancel = false;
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
