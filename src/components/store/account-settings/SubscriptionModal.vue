<template>
  <v-dialog v-model="isOpen" persistent fullscreen transition="none" eager>
    <v-card class="pa-1 d-flex flex-column" style="height: 100%">
      <v-btn
        v-if="!$store.getters.store?.isPaywallActivated"
        icon
        @click="close"
        absolute
        top
        right
      >
        <v-icon>mdi-close</v-icon>
      </v-btn>
      <v-card-title
        v-if="!$store.getters.store?.isPaywallActivated"
        :class="{ 'pb-0': $vuetify.breakpoint.mdAndUp }"
      >
        Update Your Subscription Plan
      </v-card-title>
      <div v-else>
        <v-card-title class="justify-center">Select A Plan</v-card-title>
        <v-card-text class="text-center grey--text">
          To continue using MTMPRO, please select a plan that works for your
          business. You can update or cancel your subscription at any time.
        </v-card-text>
      </div>
      <v-card-text class="px-6 flex-grow-1 pt-0" style="overflow-y: auto">
        <v-container class="pt-0">
          <v-row v-if="!subscriptionPlansLoading" justify="center" class="pb-2">
            <v-col cols="12" sm="5" md="4">
              <div class="slider-container">
                <v-card-subtitle class="caps pt-0 pb-2">Users</v-card-subtitle>
                <div class="slider-stepper">
                  <v-btn
                    icon
                    small
                    :disabled="selectedUsers <= 1 || isCurrentPlanConcierge"
                    @click="
                      selectedUsers = Math.max(1, selectedUsers - 1);
                      handleSliderChange();
                    "
                  >
                    <v-icon>mdi-minus</v-icon>
                  </v-btn>
                  <div class="slider-value">
                    {{ selectedUsers }}
                    <span v-if="selectedUsers === 20">+</span>
                  </div>
                  <v-btn
                    icon
                    small
                    :disabled="selectedUsers >= 20 || isCurrentPlanConcierge"
                    @click="
                      selectedUsers = Math.min(20, selectedUsers + 1);
                      handleSliderChange();
                    "
                  >
                    <v-icon>mdi-plus</v-icon>
                  </v-btn>
                </div>
                <v-slider
                  v-if="!isCurrentPlanConcierge"
                  v-model="selectedUsers"
                  :min="1"
                  :max="20"
                  :step="1"
                  color="primary"
                  track-color="grey lighten-2"
                  hide-details
                  @input="handleSliderChange"
                ></v-slider>
              </div>
            </v-col>
            <v-col cols="12" sm="5" md="4">
              <div class="slider-container">
                <v-card-subtitle class="caps pt-0 pb-2">
                  Locations
                </v-card-subtitle>
                <div class="slider-stepper">
                  <v-btn
                    icon
                    small
                    :disabled="selectedLocations <= 1 || isCurrentPlanConcierge"
                    @click="
                      selectedLocations = Math.max(1, selectedLocations - 1);
                      handleSliderChange();
                    "
                  >
                    <v-icon>mdi-minus</v-icon>
                  </v-btn>
                  <div class="slider-value">{{ selectedLocations }}</div>
                  <v-btn
                    icon
                    small
                    :disabled="
                      selectedLocations >= 11 || isCurrentPlanConcierge
                    "
                    @click="
                      selectedLocations = Math.min(11, selectedLocations + 1);
                      handleSliderChange();
                    "
                  >
                    <v-icon>mdi-plus</v-icon>
                  </v-btn>
                </div>
                <v-slider
                  v-if="!isCurrentPlanConcierge"
                  v-model="selectedLocations"
                  :min="1"
                  :max="11"
                  :step="1"
                  color="primary"
                  track-color="grey lighten-2"
                  hide-details
                  @input="handleSliderChange"
                ></v-slider>
              </div>
            </v-col>
          </v-row>
          <!-- Combined Validation Alert -->
          <v-row
            v-if="validationErrorMessage && !subscriptionPlansLoading"
            justify="center"
          >
            <v-col cols="12" sm="10" md="8">
              <div
                class="notice-error notice--text px-4 py-4 mt-2 mb-3 d-flex flex-row align-start"
              >
                <v-icon color="error" class="mr-3" style="margin-top: 2px">
                  mdi-alert-circle
                </v-icon>
                <div class="pt-1 error--text">
                  {{ validationErrorMessage }}
                </div>
              </div>
            </v-col>
          </v-row>
          <div
            v-if="subscriptionPlansLoading"
            class="d-flex align-center justify-center"
            style="height: calc(100vh - 100px)"
          >
            <v-progress-circular
              indeterminate
              color="grey lighten-1"
              :size="60"
              :width="2"
            ></v-progress-circular>
          </div>
          <v-row v-else justify="center">
            <template v-if="!shouldShowConciergeOnly">
              <v-col
                v-for="plan in filteredSubscriptionPlans"
                :key="plan.id"
                cols="12"
                sm="6"
                md="3"
                class="d-flex"
                :class="{
                  'plan-dimmed': isScaleFocusMode && !isScalePlan(plan),
                }"
              >
                <v-card
                  outlined
                  class="subscription-plan-card flex-grow-1 d-flex flex-column"
                  :class="{
                    'plan-scale-focus': isScaleFocusMode && isScalePlan(plan),
                  }"
                  style="position: relative"
                >
                  <!-- Current Plan banner -->
                  <div
                    v-if="currentPlan === plan.id"
                    class="plan-badge plan-badge--current"
                  >
                    Current Plan
                  </div>
                  <!-- Popular banner (Premier tier only, when not current plan) -->
                  <div
                    v-else-if="isPremierPlan(plan)"
                    class="plan-badge plan-badge--popular"
                  >
                    <v-icon size="14" color="white" class="mr-1">
                      mdi-star
                    </v-icon>
                    Popular
                  </div>
                  <v-card-text
                    class="text-center pa-6 pt-10 flex-grow-1 d-flex flex-column"
                  >
                    <v-card-title class="pa-0 justify-center plan-tier-title">
                      {{ getPlanDisplayName(plan) }}
                    </v-card-title>
                    <div v-if="plan.description" class="plan-description">
                      {{ plan.description }}
                    </div>
                    <div
                      class="plan-pricing"
                      :class="{
                        'price-hidden': isScaleFocusMode && !isScalePlan(plan),
                      }"
                    >
                      <div v-if="adminDiscount > 0 && !isFreemiumPlan(plan)">
                        <div
                          style="
                            text-decoration: line-through;
                            color: #e57373;
                            font-size: 24px;
                            margin-bottom: 4px;
                          "
                        >
                          ${{ getAnimatedTotal(plan.id) }}
                        </div>
                        <div>
                          <span class="currency">$</span>
                          <span class="price-amount">
                            {{ getDiscountedTotal(plan.id) }}
                          </span>
                          <span class="period">/month</span>
                        </div>
                      </div>
                      <div v-else>
                        <span class="currency">$</span>
                        <span class="price-amount">
                          {{ getAnimatedTotal(plan.id) }}
                        </span>
                        <span class="period">/month</span>
                      </div>
                    </div>
                    <div class="flex-grow-1 text-left plan-features">
                      <template v-if="plan.metadata">
                        <div v-if="isFreemiumPlan(plan)">
                          <div class="feature-item-simple explainer">
                            30 day Premier trial included
                          </div>
                          <div class="feature-item-simple explainer">
                            Up to 2 users with no permissions
                          </div>
                          <div class="feature-item-simple explainer">
                            Up to 2 manufacturers
                          </div>
                          <div class="feature-item-simple explainer">
                            Up to 10 garments per month
                          </div>
                          <div class="feature-item-simple explainer">
                            Up to 50 customers
                          </div>
                        </div>
                        <!-- <div
                          v-if="plan.metadata.no_of_paid_seats"
                          class="feature-item-simple"
                        >
                          {{ getSeatDisplay(plan) }} included
                        </div> -->
                        <div
                          v-if="
                            plan.metadata.hasOwnProperty('fabric_addon') &&
                            !isFreemiumPlan(plan) &&
                            !isScalePlan(plan)
                          "
                        >
                          <div
                            v-if="plan.metadata.fabric_addon === 'true'"
                            class="feature-item-simple explainer"
                          >
                            Fabric Purchase Ordering included
                          </div>
                          <div v-else class="switch-item">
                            <v-switch
                              v-model="planConfigs[plan.id].fabricAddonEnabled"
                              color="primary"
                              class="mt-0 pt-0 feature-switch"
                              hide-details
                              dense
                              inset
                              :disabled="shouldDisableSwitch(plan)"
                              @change="handleAddonChange(plan.id)"
                            ></v-switch>
                            <span class="ml-2">Fabric Purchase Ordering</span>
                          </div>
                        </div>
                      </template>
                      <!-- Active-customer tier add-on indicator -->
                      <div
                        v-if="activeCustomerTier && !isFreemiumPlan(plan)"
                        class="feature-item-simple explainer"
                      >
                        <div class="align-center">
                          {{ activeCustomerTier.label }}
                          <v-tooltip bottom max-width="250">
                            <template v-slot:activator="{ on }">
                              <v-icon
                                v-on="on"
                                class="ml-1"
                                size="15"
                                color="grey"
                                style="margin-top: -2px"
                              >
                                mdi-information-outline
                              </v-icon>
                            </template>
                            <span>
                              Active customers are customers with saved
                              measurements or at least one garment in their
                              profile. Your plan includes 1,000 active customers
                              at no charge. Additional active customers are
                              billed at $50/month per 1,000.
                            </span>
                          </v-tooltip>
                        </div>
                      </div>
                      <v-divider
                        v-if="!isScalePlan(plan)"
                        class="mt-3 mb-4"
                      ></v-divider>
                      <div
                        v-for="(feature, index) in getPlanFeatures(plan)"
                        :key="`feat-${index}`"
                        class="feature-item-simple explainer"
                      >
                        {{ feature }}
                      </div>
                    </div>
                  </v-card-text>
                  <!-- Freemium requirements checker: shown on Free plan card when not current plan -->
                  <div
                    v-if="
                      isFreemiumPlan(plan) &&
                      currentPlan !== plan.id &&
                      freemiumDowngradeBlockers.length > 0
                    "
                    class="px-6 pb-3"
                  >
                    <div class="notice-error px-3 py-3 d-flex flex-column">
                      <div class="caption error--text mb-2">
                        {{
                          isCurrentPlanFreemium || !currentPlan
                            ? 'To subscribe to Free, reduce:'
                            : 'To downgrade to Free, reduce:'
                        }}
                      </div>
                      <div
                        v-for="req in freemiumRequirements.filter((r) => !r.ok)"
                        :key="req.label"
                        class="d-flex justify-space-between align-center py-1"
                      >
                        <span class="caption error--text font-weight-medium">
                          {{ req.label }}
                        </span>
                        <span class="caption error--text">
                          {{ req.current }} → max {{ req.max }}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div v-if="isPremierPlan(plan)" class="text-center pb-4 px-6">
                    <help-link
                      path="premier-trial"
                      content="Learn more about Premier"
                    ></help-link>
                  </div>

                  <v-card-actions class="pa-6 pt-0 mt-auto">
                    <v-btn
                      v-if="currentPlan !== plan.id"
                      color="primary"
                      block
                      elevation="0"
                      class="subscription-btn"
                      :disabled="
                        hasValidationErrors ||
                        (isFreemiumPlan(plan) &&
                          freemiumDowngradeBlockers.length > 0)
                      "
                      @click="selectPlan(plan)"
                    >
                      Select Plan
                    </v-btn>
                    <div
                      v-else
                      class="d-flex flex-column"
                      style="width: 100%; gap: 8px"
                    >
                      <v-btn
                        color="success"
                        block
                        elevation="0"
                        disabled
                        class="current-plan-btn"
                      >
                        <v-icon left small>mdi-check</v-icon>
                        Current Plan
                      </v-btn>
                      <v-btn
                        v-if="canUpgradeCurrentPlan"
                        color="primary"
                        block
                        elevation="0"
                        class="subscription-btn"
                        :disabled="hasValidationErrors"
                        @click="openConfirmationModal(plan)"
                      >
                        Update Plan
                      </v-btn>
                    </div>
                  </v-card-actions>
                </v-card>
              </v-col>
            </template>
            <!-- Concierge tier hidden for now (pricing update) -->
            <v-col v-if="false" cols="12" sm="6" md="3" class="d-flex">
              <v-card
                outlined
                class="subscription-plan-card concierge-card flex-grow-1 d-flex flex-column"
              >
                <v-card-text
                  class="text-center pa-6 pt-12 flex-grow-1 d-flex flex-column"
                >
                  <v-card-title class="pa-0 justify-center">
                    {{ conciergeTier.name }}
                  </v-card-title>
                  <div class="plan-description">
                    Customized solutions at scale
                  </div>
                  <div class="concierge-contact-message">
                    Contact us to learn how MTMPRO can meet your unique business
                    needs.
                  </div>
                  <div class="flex-grow-1 mt-4">
                    <div class="concierge-features">
                      <div
                        v-for="(feature, i) in conciergeTier.features"
                        :key="`concierge-${i}`"
                        class="concierge-feature-item"
                      >
                        {{ feature }}
                      </div>
                    </div>
                  </div>
                </v-card-text>
              </v-card>
            </v-col>
          </v-row>
        </v-container>
      </v-card-text>
    </v-card>

    <v-dialog v-model="showConfirmationModal" max-width="600" persistent>
      <v-card>
        <v-card-title>
          {{
            confirmationStep === 1
              ? 'Add Payment Method'
              : 'Confirm Subscription'
          }}
        </v-card-title>
        <v-card-text class="pt-4">
          <div v-if="previewLoading" class="text-center py-8">
            <v-progress-circular
              indeterminate
              color="grey lighten-1"
              :size="60"
              :width="2"
            ></v-progress-circular>
            <div class="mt-4 text-body-2 grey--text">Loading...</div>
          </div>

          <div v-else-if="previewData">
            <!-- Step 1: Card form (only shown when no payment method exists) -->
            <div v-if="confirmationStep === 1">
              <div class="text-body-2 grey--text mb-4">
                Add a payment method to continue with your subscription.
              </div>
              <add-payment-method
                ref="inlinePaymentForm"
                :inline="true"
                @cardComplete="inlineCardComplete = $event"
                @paymentMethodAdded="onInlinePaymentMethodAdded"
              />
            </div>

            <!-- Step 2: Charge summary -->
            <div v-else>
              <div class="text-body-1 mb-4">
                You will be charged new updated rate as of
                {{ formatDate(previewData.updatedRateEffectiveDate) }} on your
                billing method ending in ****
                {{
                  previewData.billingMethod?.last4 || savedCardLast4 || '****'
                }}
              </div>
              <ul class="confirmation-list">
                <li
                  v-if="
                    previewData.todayProratedCharge &&
                    previewData.todayProratedCharge.amount !== null
                  "
                >
                  Today you will be charged prorated amount of ${{
                    formatAmount(previewData.todayProratedCharge.amount)
                  }}
                </li>
                <li
                  v-else-if="
                    previewData.todayCharge &&
                    previewData.todayCharge.amount !== null
                  "
                >
                  Today you will be charged amount of ${{
                    formatAmount(previewData.todayCharge.amount)
                  }}
                </li>
                <li v-if="previewData.nextBillingCycleCharge">
                  At the beginning of your next billing cycle ({{
                    formatDate(previewData.nextBillingCycleCharge.date)
                  }}) you will be charged ${{
                    formatAmount(previewData.nextBillingCycleCharge.amount)
                  }}
                </li>
                <li v-if="previewData.upgradesAppliedThroughBillingCycle">
                  Any upgrades are applied through the billing cycle
                </li>
              </ul>

              <v-alert
                v-if="customerAddonIndicator && customerAddonIndicator.show"
                type="info"
                outlined
                dense
                class="mt-4 mb-0"
              >
                <div>
                  Your active customers have increased to
                  <strong>{{ customerAddonIndicator.activeCustomers }}</strong>
                  . For every
                  {{ customerAddonIndicator.customersPerUnit }}
                  customers beyond the included
                  {{ customerAddonIndicator.includedCustomers }}, an additional
                  ${{
                    formatAmount(customerAddonIndicator.addonCharge.unitAmount)
                  }}
                  is charged. Based on your current count,
                  <strong>
                    ${{
                      formatAmount(
                        customerAddonIndicator.addonCharge.totalAmount
                      )
                    }}
                  </strong>
                  is added to your prorated charge.
                </div>
              </v-alert>
            </div>
          </div>
        </v-card-text>
        <v-card-actions class="pa-4">
          <v-spacer></v-spacer>
          <v-btn
            text
            @click="closeConfirmationModal"
            :disabled="subscribing !== null"
          >
            Cancel
          </v-btn>
          <!-- Step 1: Save card -->
          <v-btn
            v-if="confirmationStep === 1"
            color="primary"
            elevation="0"
            @click="saveAndContinue"
            :loading="savingCard"
            :disabled="previewLoading || !inlineCardComplete"
          >
            Save and Continue
          </v-btn>
          <!-- Step 2: Confirm upgrade -->
          <v-btn
            v-else
            color="primary"
            elevation="0"
            @click="confirmUpgrade"
            :loading="subscribing !== null"
            :disabled="previewLoading"
          >
            Confirm Subscription
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-dialog>
</template>

<script>
  import AddPaymentMethod from './AddPaymentMethod.vue';

  export default {
    name: 'SubscriptionModal',
    components: { AddPaymentMethod },
    props: {},
    data() {
      return {
        // ----------------------------------------------------
        // CONFIGURE PLAN NAMES AND FEATURES HERE
        // Define your completely unstacked checklists per tier.
        // Keys should partially match the string coming from the API
        // (e.g. "freemium", "standard", "premier").
        // ----------------------------------------------------
        tierDefinitions: {
          freemium: {
            name: 'Free',
            features: ['All Business Plan Features'],
          },
          // Replace 'standard' with whatever name your middle tier API uses
          business: {
            name: 'Business',
            features: [
              'Unlimited Manufacturers',
              'Customizable Order Forms',
              'Email Order Submission',
              'Contact Data Import',
              'Connected Measurements',
              'Custom Try-on Size Garments',
              'Measurement Boundaries',
              'Alterations Tickets and Tracking',
              'Operations Calendar',
            ],
          },
          premier: {
            name: 'Premier',
            features: [
              'All Business Plan features plus...',
              'Master Measurement Forms',
              'Review Process',
              'Custom Statuses',
              'Replicate Customer Garments',
              'Item-Based Order Form Logic (Coming Soon)',
            ],
          },
          scale: {
            name: 'Scale',
            features: [
              'All Premier features plus...',
              'Concierge onboarding and setup support',
              'Extended team training',
              'Priority phone and ticket support',
              'Included consulting and optimization support',
              'Quarterly platform audit included',
              'Early access to select product updates',
              'Custom development opportunities available by quote',
            ],
          },
        },
        // Distinct config for Concierge
        conciergeTier: {
          name: 'Concierge',
          features: [
            'Concierge Setup',
            'Extended Training',
            'Dedicated Support',
            'Early Feature Access',
            'Custom Development Opportunities',
          ],
        },
        // ----------------------------------------------------

        isOpen: false,
        subscribing: null,
        planConfigs: {},
        animatedTotals: {},
        animationTimers: {},
        subscriptionPlans: [],
        subscriptionPlansLoading: false,
        currentSubscription: null,
        subscriptionLoading: false,
        selectedUsers: 1,
        selectedLocations: 1,
        initialUsers: 1,
        initialLocations: 1,
        selectedPlanForUpgrade: null,
        showConfirmationModal: false,
        previewData: null,
        customerAddonIndicator: null,
        previewLoading: false,
        confirmationStep: 2,
        savingCard: false,
        savedCardLast4: null,
        inlineCardComplete: false,
        paymentMethods: [],
        paymentMethodsLoading: false,
        usageSummary: null,
        usageSummaryLoading: false,
      };
    },
    computed: {
      currentPlan() {
        if (this.currentSubscription && this.currentSubscription.subscription) {
          const planId = this.currentSubscription.subscription.metadata?.planId;
          return planId ? parseInt(planId) : null;
        }
        return null;
      },

      filteredSubscriptionPlans() {
        // return this.subscriptionPlans.filter((plan) => {
        //   if (this.isFreemiumPlan(plan)) {
        //     if (this.selectedUsers >= 3 || this.selectedLocations > 1) {
        //       return false;
        //     }
        //     if (this.usageSummary) {
        //       const activeManufacturers = this.usageSummary.activeManufacturers || 0;
        //       const activeCustomers = this.usageSummary.activeCustomers || 0;
        //       if (activeManufacturers > 2 || activeCustomers > 50) {
        //         return false;
        //       }
        //     }
        //   }
        //   return true;
        // });
        return this.subscriptionPlans;
      },

      // Returns a list of things the user must reduce before they can downgrade to Free.
      // Empty array means they are eligible to downgrade.
      freemiumDowngradeBlockers() {
        const blockers = [];
        const activeUsers = this.usageSummary?.activeUsers || 0;
        const activeManufacturers = this.usageSummary?.activeManufacturers || 0;
        const activeCustomers = this.usageSummary?.activeCustomers || 0;

        if (this.selectedUsers >= 3) blockers.push('users');
        if (this.selectedLocations > 1) blockers.push('locations');
        if (activeUsers > 2) blockers.push('activeUsers');
        if (activeManufacturers > 2) blockers.push('manufacturers');
        if (activeCustomers > 50) blockers.push('customers');

        return blockers;
      },

      // Structured rows for the Free plan requirements UI (only failing ones are shown)
      freemiumRequirements() {
        const activeUsers = this.usageSummary?.activeUsers || 0;
        const activeManufacturers = this.usageSummary?.activeManufacturers || 0;
        const activeCustomers = this.usageSummary?.activeCustomers || 0;

        return [
          {
            label: 'Users',
            max: 2,
            current: this.selectedUsers,
            ok: this.selectedUsers <= 2,
          },
          {
            label: 'Locations',
            max: 1,
            current: this.selectedLocations,
            ok: this.selectedLocations <= 1,
          },
          {
            label: 'Active Users',
            max: 2,
            current: activeUsers,
            ok: activeUsers <= 2,
          },
          {
            label: 'Manufacturers',
            max: 2,
            current: activeManufacturers,
            ok: activeManufacturers <= 2,
          },
          {
            label: 'Customers',
            max: 50,
            current: activeCustomers,
            ok: activeCustomers <= 50,
          },
        ];
      },

      shouldShowConciergeOnly() {
        // Concierge tier hidden for now (pricing update): always show the main plan
        // cards (Free / Business / Premier / Scale) across the full 1-20 user range.
        // return this.selectedUsers >= 11 || this.isCurrentPlanConcierge;
        return false;
      },

      // Once users reach 15, steer buyers to Scale: dim the other tiers.
      isScaleFocusMode() {
        return this.selectedUsers >= 15;
      },

      hasSliderChanges() {
        return (
          this.selectedUsers !== this.initialUsers ||
          this.selectedLocations !== this.initialLocations
        );
      },

      hasAddonChanges() {
        if (!this.currentPlan || !this.currentSubscription) return false;

        const currentPlanObj = this.subscriptionPlans.find(
          (p) => p.id === this.currentPlan
        );
        if (!currentPlanObj) return false;

        const config = this.planConfigs[this.currentPlan];
        if (!config) return false;

        const currentEntitlement = this.currentSubscription.entitlement || {};

        if (
          config.fabricAddonEnabled !==
          (currentEntitlement.fabricAddonEnabled || false)
        ) {
          return true;
        }

        return false;
      },

      canUpgradeCurrentPlan() {
        if (!this.currentPlan) return false;

        const currentPlanObj = this.subscriptionPlans.find(
          (p) => p.id === this.currentPlan
        );
        if (!currentPlanObj) return false;

        if (this.isFreemiumPlan(currentPlanObj)) return false;

        return this.hasSliderChanges || this.hasAddonChanges;
      },

      isCurrentPlanFreemium() {
        if (!this.currentPlan || !this.subscriptionPlans) return false;

        const currentPlanObj = this.subscriptionPlans.find(
          (p) => p.id === this.currentPlan
        );
        if (!currentPlanObj) return false;

        return this.isFreemiumPlan(currentPlanObj);
      },

      isFreemiumPlan() {
        return (plan) => {
          // Check metadata.planType first (preferred method)
          if (plan && typeof plan === 'object' && plan.metadata?.planType) {
            const planType = plan.metadata.planType.toLowerCase();
            return planType === 'freemium' || planType === 'free';
          }

          // Fallback to plan name for backward compatibility
          const planName = typeof plan === 'string' ? plan : plan?.name;
          if (planName) {
            const planNameLower = planName.toLowerCase();
            return (
              planNameLower.includes('freemium') ||
              planNameLower.includes('free')
            );
          }

          return false;
        };
      },

      isBusinessPlan() {
        return (plan) => {
          if (plan && typeof plan === 'object' && plan.metadata?.planType) {
            return plan.metadata.planType.toLowerCase() === 'business';
          }
          const planName = typeof plan === 'string' ? plan : plan?.name;
          if (planName) {
            return planName.toLowerCase().includes('business');
          }
          return false;
        };
      },

      isScalePlan() {
        return (plan) => {
          if (plan && typeof plan === 'object' && plan.metadata?.planType) {
            return plan.metadata.planType.toLowerCase() === 'scale';
          }
          const planName = typeof plan === 'string' ? plan : plan?.name;
          if (planName) {
            return planName.toLowerCase().includes('scale');
          }
          return false;
        };
      },

      isPremierPlan() {
        return (plan) => {
          if (plan && typeof plan === 'object' && plan.metadata?.planType) {
            return plan.metadata.planType.toLowerCase() === 'premier';
          }
          const planName = typeof plan === 'string' ? plan : plan?.name;
          if (planName) {
            return planName.toLowerCase().includes('premier');
          }
          return false;
        };
      },

      shouldDisableSwitch() {
        return (plan) => {
          return (
            this.currentPlan &&
            !this.isCurrentPlanFreemium &&
            this.isFreemiumPlan(plan)
          );
        };
      },

      isCurrentPlanConcierge() {
        if (!this.currentSubscription || !this.currentSubscription.subscription)
          return false;

        const subscription = this.currentSubscription.subscription;

        // Check subscription.planType first
        if (subscription.planType) {
          const planType = subscription.planType.toLowerCase();
          return planType === 'concierge';
        }

        // Fallback to planName for backward compatibility
        const planName = subscription.planName;
        if (planName) {
          const planNameLower = planName.toLowerCase();
          return planNameLower.includes('concierge');
        }

        return false;
      },

      adminDiscount() {
        return this.$store.getters.store?.adminDiscount || 0;
      },

      needsPaymentMethod() {
        return (
          this.paymentMethods.filter((pm) => pm && pm.id && pm.card).length ===
          0
        );
      },

      // Combined validation error message
      validationErrorMessage() {
        if (!this.usageSummary) return null;

        const activeUsers = this.usageSummary.activeUsers || 0;
        const activeLocations = this.usageSummary.activeLocations || 0;

        const hasUserError = this.selectedUsers < activeUsers;
        const hasLocationError = this.selectedLocations < activeLocations;

        if (!hasUserError && !hasLocationError) return null;

        // Both errors
        if (hasUserError && hasLocationError) {
          const needToDeactivateUsers = activeUsers - this.selectedUsers;
          const needToDeleteLocations =
            activeLocations - this.selectedLocations;
          const userWord = needToDeactivateUsers === 1 ? 'user' : 'users';
          const locationWord =
            needToDeleteLocations === 1 ? 'location' : 'locations';

          return `You have ${activeUsers} active ${
            activeUsers === 1 ? 'user' : 'users'
          } and ${activeLocations} active ${
            activeLocations === 1 ? 'location' : 'locations'
          }, but selected ${this.selectedUsers} ${
            this.selectedUsers === 1 ? 'user' : 'users'
          } and ${this.selectedLocations} ${
            this.selectedLocations === 1 ? 'location' : 'locations'
          }. Please deactivate ${needToDeactivateUsers} ${userWord} and delete ${needToDeleteLocations} ${locationWord}, or increase your selection.`;
        }

        // Only user error
        if (hasUserError) {
          const needToDeactivate = activeUsers - this.selectedUsers;
          const userWord = needToDeactivate === 1 ? 'user' : 'users';
          return `You have ${activeUsers} active ${
            activeUsers === 1 ? 'user' : 'users'
          }, but selected ${
            this.selectedUsers
          }. Please deactivate ${needToDeactivate} ${userWord} or increase your selection.`;
        }

        // Only location error
        if (hasLocationError) {
          const needToDelete = activeLocations - this.selectedLocations;
          const locationWord = needToDelete === 1 ? 'location' : 'locations';
          return `You have ${activeLocations} active ${
            activeLocations === 1 ? 'location' : 'locations'
          }, but selected ${
            this.selectedLocations
          }. Please delete ${needToDelete} ${locationWord} or increase your selection.`;
        }

        return null;
      },

      // Check if there are any validation errors
      hasValidationErrors() {
        return !!this.validationErrorMessage;
      },

      // Returns null when ≤1000 customers (no charges applies).
      // For every 1000 customers above 1000, $50 is added.
      // e.g. 1001-2000 → $50, 2001-3000 → $100, 3001-4000 → $150, etc.
      activeCustomerTier() {
        const count = this.usageSummary?.activeCustomers || 0;
        if (count <= 1000) return null;

        const tier = Math.ceil((count - 1000) / 1000);
        const thresholdLabel = tier * 1000 + '+';
        const amount = tier * 50;

        return {
          label: `Includes ${thresholdLabel} active customers at $${amount}/mo`,
          amount,
        };
      },
    },
    watch: {
      subscriptionPlans: {
        handler(newPlans) {
          if (newPlans && newPlans.length > 0) {
            this.initializePlanConfigs();
          }
        },
        immediate: true,
        deep: true,
      },
    },
    methods: {
      async open() {
        this.isOpen = true;
        this.subscriptionPlansLoading = true;

        await Promise.all([
          this.fetchSubscriptionPlans(),
          this.fetchCurrentSubscription(),
          this.fetchPaymentMethods(),
          this.fetchUsageSummary(),
        ]);

        this.initializeSliders();
        this.initializePlanConfigs();

        this.subscriptionPlansLoading = false;
      },

      // Gets the mapped Display Name from data(), falls back to original API name
      getPlanDisplayName(plan) {
        if (!plan) return 'Unnamed Plan';

        // Check metadata.planType first (preferred method)
        if (plan.metadata?.planType) {
          const planType = plan.metadata.planType.toLowerCase();
          if (this.tierDefinitions[planType]) {
            return this.tierDefinitions[planType].name;
          }
        }

        // Fallback to plan name for backward compatibility
        const name = typeof plan === 'string' ? plan : plan.name;
        if (!name) return 'Unnamed Plan';

        const nameLower = name.toLowerCase();
        for (const key in this.tierDefinitions) {
          if (nameLower.includes(key)) {
            return this.tierDefinitions[key].name;
          }
        }
        return name;
      },

      // Gets the mapped completely separate features array from data()
      getPlanFeatures(plan) {
        if (!plan) return [];

        // Check metadata.planType first (preferred method)
        if (plan.metadata?.planType) {
          const planType = plan.metadata.planType.toLowerCase();
          if (this.tierDefinitions[planType]) {
            return this.tierDefinitions[planType].features;
          }
        }

        // Fallback to plan name for backward compatibility
        if (!plan.name) return [];
        const nameLower = plan.name.toLowerCase();

        for (const key in this.tierDefinitions) {
          if (nameLower.includes(key)) {
            return this.tierDefinitions[key].features;
          }
        }
        // Ultimate fallback if no match
        return [
          'Unlimited Manufacturers',
          'Connected Measurements',
          'Measurement Boundaries',
          'Alterations Tickets and Tracking',
        ];
      },

      getSeatDisplay(plan) {
        const isFreemium = this.isFreemiumPlan(plan);
        const seats = isFreemium
          ? plan.metadata.no_of_paid_seats
          : this.selectedUsers;
        return `${seats} seat${seats > 1 ? 's' : ''}`;
      },

      initializeSliders() {
        const store = this.$store.getters.store;
        const permittedUsers = store?.permittedUsers || 1;
        const permittedLocations = store?.permittedLocations || 1;
        const activeUsers = this.usageSummary?.activeUsers || 0;
        const activeLocations = this.usageSummary?.activeLocations || 0;

        // If active count exceeds permitted, default to active count to avoid immediate error
        this.selectedUsers =
          activeUsers > permittedUsers ? activeUsers : permittedUsers;
        this.selectedLocations =
          activeLocations > permittedLocations
            ? activeLocations
            : permittedLocations;

        this.initialUsers = this.selectedUsers;
        this.initialLocations = this.selectedLocations;
      },

      selectPlan(plan) {
        this.selectedPlanForUpgrade = plan;
        this.openConfirmationModal();
      },

      openConfirmationModal(planOverride) {
        if (planOverride) {
          this.selectedPlanForUpgrade = planOverride;
        } else if (this.canUpgradeCurrentPlan && !this.selectedPlanForUpgrade) {
          const currentPlanObj = this.subscriptionPlans.find(
            (p) => p.id === this.currentPlan
          );
          this.selectedPlanForUpgrade = currentPlanObj;
        }

        // If no payment method, start at step 1 (card form)
        this.confirmationStep = this.needsPaymentMethod ? 1 : 2;
        this.savedCardLast4 = null;

        this.fetchSubscriptionPreview();
      },

      async fetchSubscriptionPreview() {
        if (!this.selectedPlanForUpgrade) return;

        const vm = this;
        vm.previewLoading = true;
        vm.showConfirmationModal = true;

        try {
          const plan = this.selectedPlanForUpgrade;

          const previewPayload = {
            planId: plan.id,
            addons: {},
          };

          const config = this.planConfigs[plan.id];

          if (config) {
            const includedSeats =
              plan.metadata.no_of_paid_seats !== undefined
                ? parseInt(plan.metadata.no_of_paid_seats)
                : 1;

            const shouldSendSeats =
              includedSeats === 0
                ? this.selectedUsers >= 1
                : this.selectedUsers > 1;

            if (
              shouldSendSeats &&
              plan.metadata.singleSeatPricing &&
              !this.isFreemiumPlan(plan)
            ) {
              previewPayload.addons.single_seat_price_id =
                plan.metadata.singleSeatPricing.id;
              previewPayload.addons.no_of_paid_seats = this.selectedUsers;
            }

            const includedLocations =
              plan.metadata.no_of_paid_location !== undefined
                ? parseInt(plan.metadata.no_of_paid_location)
                : 1;

            const shouldSendLocations =
              this.selectedLocations > 1 ||
              (this.selectedLocations === 1 && includedLocations === 0);

            if (
              shouldSendLocations &&
              plan.metadata.locationPricing &&
              plan.metadata.multi_location_enabled !== 'true'
            ) {
              const locationPricing = plan.metadata.locationPricing;

              if (locationPricing) {
                previewPayload.addons.multi_location_enabled =
                  this.selectedLocations > 1;
                previewPayload.addons.multi_location_id = locationPricing.id;
                previewPayload.addons.no_of_paid_locations =
                  this.selectedLocations;
              }
            }

            if (
              config.fabricAddonEnabled &&
              plan.metadata.addonPricing &&
              plan.metadata.fabric_addon !== 'true'
            ) {
              previewPayload.addons.fabric_addon = true;
              previewPayload.addons.fabric_addon_id =
                plan.metadata.addonPricing.id;
            }
          }

          const resp = await vm.$http.post(
            `/stripe/subscriptions/preview/${vm.$store.getters.storeId}`,
            previewPayload
          );

          if (resp.data && resp.data.success === false) {
            const errorMessage =
              typeof resp.data.message === 'string'
                ? resp.data.message
                : resp.data.message?.message ||
                  'Failed to load subscription preview';

            const obj = {
              message: errorMessage,
              color: 'error',
            };
            vm.$root.openSnackbar(obj);
            vm.closeConfirmationModal();
            return;
          }

          if (resp.data && resp.data.data) {
            vm.previewData = resp.data.data.confirmationValues;
            vm.customerAddonIndicator =
              resp.data.data.activeCustomerAddonIndicator || null;
          }
        } catch (error) {
          let errorMessage = 'Failed to load subscription preview';
          if (error.response?.data?.message) {
            errorMessage =
              typeof error.response.data.message === 'string'
                ? error.response.data.message
                : error.response.data.message?.message || errorMessage;
          }

          const obj = {
            message: errorMessage,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
          vm.closeConfirmationModal();
        } finally {
          vm.previewLoading = false;
        }
      },

      closeConfirmationModal() {
        this.showConfirmationModal = false;
        this.previewData = null;
        this.customerAddonIndicator = null;
        this.confirmationStep = 2;
        this.savingCard = false;
        this.savedCardLast4 = null;
        this.inlineCardComplete = false;
      },

      async confirmUpgrade() {
        if (!this.selectedPlanForUpgrade) return;
        await this.subscribe(this.selectedPlanForUpgrade);
      },

      async saveAndContinue() {
        if (!this.selectedPlanForUpgrade) return;
        this.savingCard = true;
        await this.$refs.inlinePaymentForm.savePaymentMethod();
        this.savingCard = false;
      },

      onInlinePaymentMethodAdded(paymentMethod) {
        this.savedCardLast4 = paymentMethod?.card?.last4 || null;
        this.fetchPaymentMethods().then(() => {
          // Pass the freshly fetched list to parent so it can sync without a second API call
          if (this.$listeners && this.$listeners['paymentMethodAdded']) {
            this.$emit('paymentMethodAdded', this.paymentMethods);
          }
          this.confirmationStep = 2;
        });
      },

      async refreshStore() {
        try {
          const resp = await this.$http.get(
            `/stores/${this.$store.getters.storeId}`
          );
          this.$store.dispatch('setStore', resp.data);
        } catch (error) {
          console.error('Failed to refresh store:', error);
        }
      },

      handleSliderChange() {
        this.subscriptionPlans.forEach((plan) => {
          this.animateTotal(plan.id);
        });
      },

      handleAddonChange(planId) {
        this.animateTotal(planId);
        this.$forceUpdate();
      },

      async fetchSubscriptionPlans() {
        const vm = this;

        try {
          const resp = await vm.$http.get('/stripe/subscription-plans');

          if (resp.data && resp.data.data) {
            vm.subscriptionPlans = Array.isArray(resp.data.data)
              ? resp.data.data
              : [];
          } else {
            vm.subscriptionPlans = [];
          }
        } catch (error) {
          const obj = {
            message: 'Failed to load subscription plans',
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
          vm.subscriptionPlans = [];
        }
      },

      async fetchPaymentMethods() {
        try {
          const resp = await this.$http.get(
            `/stripe/payment-methods/${this.$store.getters.storeId}`
          );
          this.paymentMethods = Array.isArray(resp.data?.data)
            ? resp.data.data
            : [];
        } catch (error) {
          this.paymentMethods = [];
        }
      },

      async fetchCurrentSubscription() {
        const vm = this;
        vm.subscriptionLoading = true;

        try {
          const resp = await vm.$http.get(
            `/stripe/subscriptions/${vm.$store.getters.storeId}`
          );

          if (resp.data && resp.data.data) {
            vm.currentSubscription = resp.data.data;
          }
        } catch (error) {
          const obj = {
            message: 'Failed to load subscription',
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        } finally {
          vm.subscriptionLoading = false;
        }
      },

      async fetchUsageSummary() {
        const vm = this;
        vm.usageSummaryLoading = true;

        try {
          const resp = await vm.$http.get(
            `/stores/usage-summary/${vm.$store.getters.storeId}`
          );

          if (resp.data) {
            vm.usageSummary = resp.data;
          }
        } catch (error) {
          vm.usageSummary = null;
        } finally {
          vm.usageSummaryLoading = false;
        }
      },

      close() {
        this.isOpen = false;
        this.subscribing = null;
        this.selectedPlanForUpgrade = null;

        this.selectedUsers = 1;
        this.selectedLocations = 1;
        this.initialUsers = 1;
        this.initialLocations = 1;
        this.$emit('close');
      },

      initializePlanConfigs() {
        const store = this.$store.getters.store;

        this.subscriptionPlans.forEach((plan) => {
          if (plan.metadata) {
            let config = {
              multiLocationEnabled:
                plan.metadata.multi_location_enabled === 'true',
              locationCount: parseInt(plan.metadata.no_of_paid_location) || 1,
              fabricAddonEnabled: plan.metadata.fabric_addon === 'true',
            };

            // For current plan, use store values instead of subscription entitlement
            if (this.isCurrentPlan(plan.id)) {
              config.multiLocationEnabled = store?.isMultiStoreEnabled || false;
              config.fabricAddonEnabled = store?.isPOEnabled || false;
            }

            this.$set(this.planConfigs, plan.id, config);

            const initialTotal = this.calculatePlanTotal(plan);
            this.$set(this.animatedTotals, plan.id, initialTotal);
          }
        });
      },

      isCurrentPlan(planId) {
        return this.currentPlan === planId;
      },

      isPremierOrHigher(plan) {
        if (!plan) return false;

        // Check metadata.planType first (preferred method)
        if (plan.metadata?.planType) {
          const planType = plan.metadata.planType.toLowerCase();
          return (
            planType === 'freemium' ||
            planType === 'premier' ||
            planType === 'concierge' ||
            planType === 'scale'
          );
        }

        // Fallback to plan name for backward compatibility
        const planName = typeof plan === 'string' ? plan : plan?.name;
        if (!planName) return false;
        const name = planName.toLowerCase();
        return (
          name.includes('freemium') ||
          name.includes('premier') ||
          name.includes('concierge') ||
          name.includes('scale')
        );
      },

      isMultiLocationEnabled(planId) {
        const enabled = this.planConfigs[planId]?.multiLocationEnabled || false;
        return enabled;
      },

      isFabricAddonEnabled(planId) {
        const enabled = this.planConfigs[planId]?.fabricAddonEnabled || false;
        return enabled;
      },

      getLocationCount(planId) {
        const count = this.planConfigs[planId]?.locationCount || 1;
        return count;
      },

      updateLocationCount(planId, count) {
        if (this.planConfigs[planId]) {
          this.$set(this.planConfigs[planId], 'locationCount', count);
        }
      },

      toggleMultiLocation(planId) {
        if (this.planConfigs[planId]) {
          const newValue = !this.planConfigs[planId].multiLocationEnabled;
          this.$set(this.planConfigs[planId], 'multiLocationEnabled', newValue);

          if (!newValue) {
            this.$set(this.planConfigs[planId], 'locationCount', 1);
          }
        }
        this.$emit('toggleMultiLocation', { planId });
      },

      onMultiLocationChange(planId) {
        this.animateTotal(planId);
        this.$emit('toggleMultiLocation', { planId });
      },

      toggleFabricAddon(planId) {
        if (this.planConfigs[planId]) {
          const newValue = !this.planConfigs[planId].fabricAddonEnabled;
          this.$set(this.planConfigs[planId], 'fabricAddonEnabled', newValue);
        }
        this.animateTotal(planId);
        this.$emit('toggleFabricAddon', { planId });
      },

      getAnimatedTotal(planId) {
        return this.animatedTotals[planId] || 0;
      },

      getDiscountedTotal(planId) {
        const total = this.animatedTotals[planId] || 0;
        const discount = this.adminDiscount;
        return Math.max(0, total - discount).toFixed(2);
      },

      animateTotal(planId) {
        const plan = this.subscriptionPlans.find((p) => p.id === planId);
        if (!plan) return;

        const targetTotal = this.calculatePlanTotal(plan);
        const currentTotal = this.animatedTotals[planId] || targetTotal;

        if (currentTotal === targetTotal) return;

        // Cancel any ongoing animation for this plan
        if (this.animationTimers && this.animationTimers[planId]) {
          clearTimeout(this.animationTimers[planId]);
        }

        const difference = Math.abs(targetTotal - currentTotal);
        const maxDuration = 150;

        const steps = Math.min(difference, 30);
        const stepDuration = maxDuration / steps;
        const increment = (targetTotal - currentTotal) / steps;

        let current = currentTotal;
        let stepCount = 0;

        const animate = () => {
          stepCount++;
          if (stepCount >= steps) {
            this.$set(this.animatedTotals, planId, targetTotal);
            if (this.animationTimers) {
              delete this.animationTimers[planId];
            }
          } else {
            current += increment;
            this.$set(this.animatedTotals, planId, Math.round(current));
            if (!this.animationTimers) {
              this.$set(this, 'animationTimers', {});
            }
            this.animationTimers[planId] = setTimeout(animate, stepDuration);
          }
        };

        animate();
      },

      calculatePlanTotal(plan) {
        const baseAmount = this.formatAmount(plan.totalAmount);
        let total = parseInt(baseAmount);

        const config = this.planConfigs[plan.id];

        if (config && plan.metadata) {
          if (
            this.selectedUsers > 1 &&
            plan.metadata.singleSeatPricing &&
            !this.isFreemiumPlan(plan)
          ) {
            const additionalSeats = this.selectedUsers - 1;
            const seatPrice = this.formatAmount(
              plan.metadata.singleSeatPricing.amount
            );
            total += parseInt(seatPrice) * additionalSeats;
          }

          const includedLocations =
            plan.metadata.no_of_paid_location !== undefined
              ? parseInt(plan.metadata.no_of_paid_location)
              : 1;

          const shouldChargeLocations =
            includedLocations === 0
              ? this.selectedLocations >= 1
              : this.selectedLocations > 1;

          if (shouldChargeLocations && plan.metadata.locationPricing) {
            const locationPricing = plan.metadata.locationPricing;

            if (locationPricing) {
              const locationPrice = this.formatAmount(locationPricing.amount);
              // Per-location pricing: multiply by total locations
              total += parseInt(locationPrice) * this.selectedLocations;
            }
          }

          if (
            config.fabricAddonEnabled &&
            plan.metadata.addonPricing &&
            plan.metadata.fabric_addon !== 'true'
          ) {
            const fabricAddonPrice = this.formatAmount(
              plan.metadata.addonPricing.amount
            );
            total += parseInt(fabricAddonPrice);
          }
        }

        // Add active-customer tier add-on for non-freemium plans so the
        // displayed price reflects the upcoming charge.
        if (!this.isFreemiumPlan(plan) && this.activeCustomerTier) {
          total += this.activeCustomerTier.amount;
        }

        return total;
      },

      formatAmount(amountInCents) {
        if (!amountInCents) return '0.00';
        return (amountInCents / 100).toFixed(2);
      },

      formatDate(dateString) {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const year = date.getFullYear();
        return `${month}/${day}/${year}`;
      },

      async subscribe(plan) {
        this.subscribing = plan.id;

        try {
          const isPremierOrHigher = this.isPremierOrHigher(plan);

          const subscriptionData = {
            planId: plan.id,
            addons: {},
            features: {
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
              isReviewProcess: isPremierOrHigher,
              isMasterMeasurementFormEnabled: isPremierOrHigher,
              isCustomStatusEnabled: isPremierOrHigher,
              isReplicateCustomerGarment: isPremierOrHigher,
            },
          };

          const config = this.planConfigs[plan.id];

          if (config) {
            const includedSeats =
              plan.metadata.no_of_paid_seats !== undefined
                ? parseInt(plan.metadata.no_of_paid_seats)
                : 1;

            const shouldSendSeats =
              includedSeats === 0
                ? this.selectedUsers >= 1
                : this.selectedUsers > 1;

            if (
              shouldSendSeats &&
              plan.metadata.singleSeatPricing &&
              !this.isFreemiumPlan(plan)
            ) {
              subscriptionData.addons.single_seat_price_id =
                plan.metadata.singleSeatPricing.id;
              subscriptionData.addons.no_of_paid_seats = this.selectedUsers;
            }

            const includedLocations =
              plan.metadata.no_of_paid_location !== undefined
                ? parseInt(plan.metadata.no_of_paid_location)
                : 1;

            const shouldSendLocations =
              this.selectedLocations > 1 ||
              (this.selectedLocations === 1 && includedLocations === 0);

            if (
              shouldSendLocations &&
              plan.metadata.locationPricing &&
              plan.metadata.multi_location_enabled !== 'true'
            ) {
              const locationPricing = plan.metadata.locationPricing;

              if (locationPricing) {
                subscriptionData.addons.multi_location_enabled =
                  this.selectedLocations > 1;
                subscriptionData.addons.multi_location_id = locationPricing.id;
                subscriptionData.addons.no_of_paid_locations =
                  this.selectedLocations;
              }
            }

            if (
              config.fabricAddonEnabled &&
              plan.metadata.addonPricing &&
              plan.metadata.fabric_addon !== 'true'
            ) {
              subscriptionData.addons.fabric_addon = true;
              subscriptionData.addons.fabric_addon_id =
                plan.metadata.addonPricing.id;
            }
          }

          const resp = await this.$http.post(
            `/stripe/subscriptions/${this.$store.getters.storeId}`,
            subscriptionData
          );

          if (resp.data && resp.data.success === false) {
            const obj = {
              message: resp.data.message || 'Failed to update subscription.',
              color: 'error',
            };
            this.$root.openSnackbar(obj);
            return;
          }

          this.$emit('subscriptionChanged', {
            planId: plan.id,
            timestamp: new Date().toISOString(),
          });

          // Broadcast globally so InternalApp and other listeners refresh their subscription state
          this.$root.$emit('subscription-updated');

          const obj = {
            message: `Successfully subscribed to ${plan.name} plan!`,
            color: 'success',
          };
          this.$root.openSnackbar(obj);

          await this.refreshStore();

          this.close();
          this.closeConfirmationModal();
        } catch (error) {
          const errorMessage =
            error.response?.data?.message ||
            'Failed to update subscription. Please try again.';
          const obj = {
            message: errorMessage,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        } finally {
          this.subscribing = null;
        }
      },
    },
  };
</script>

<style lang="scss" scoped>
  .subscription-plan-card {
    height: 100%;
    position: relative;
    transition: all 0.3s ease;
    border-radius: 12px;
    border: 1px solid rgba(0, 0, 0, 0.12);
    background: #ffffff;
    /* Reserve the Scale-focus outline geometry on every card so toggling the
       highlight only fades the color in (no outline-width animation / jump). */
    outline: 2px dotted transparent;
    outline-offset: -1px;
  }

  /* At 15+ users the non-Scale tiers dim out so Scale is the focus */
  .plan-dimmed {
    opacity: 0.2;
    pointer-events: none;
    transition: opacity 0.3s ease;
  }

  /* Hide the price on the dimmed tiers while keeping its space so the card
     layout does not shift */
  .price-hidden {
    visibility: hidden;
  }

  /* Scale card highlight when it is the focus (15+ users). Only the colors
     change - the outline geometry is already reserved on .subscription-plan-card
     so nothing shifts when this toggles on. */
  .plan-scale-focus {
    outline-color: #215369;
    border-color: transparent;
  }

  .subscription-plan-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  }

  .disabled-plan {
    opacity: 0.5;
    pointer-events: none;
    background-color: #f5f5f5;
    border-color: #e0e0e0;
  }

  .current-plan {
    border: 2px solid #1976d2;
    background: rgba(25, 118, 210, 0.02);
  }

  .selected-plan {
    border: 2px solid #1976d2;
    background: rgba(25, 118, 210, 0.02);
  }

  .concierge-card {
    background: #ffffff;
    border: 1px solid rgba(0, 0, 0, 0.12);
    min-height: 300px;
  }

  .concierge-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  }

  .concierge-contact-message {
    font-size: 11px;
    color: #616161;
    line-height: 1.4;
    margin-top: 8px;
    margin-bottom: 12px;
    text-align: center;
  }

  .concierge-features {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .concierge-feature-item {
    font-size: 11px;
    color: #616161;
    line-height: 1.4;
    text-align: center;
    padding: 4px 0;
  }

  .slider-container {
    text-align: center;
  }

  .slider-container ::v-deep .v-slider__track-background {
    height: 1px;
  }

  .slider-stepper {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    margin-bottom: 8px;
  }

  /* Round grey-outline steppers. Override the app-wide rounded-rect icon-button
     radius back to a circle. */
  .slider-stepper ::v-deep .v-btn.v-btn--icon {
    border-radius: 50% !important;
    background: transparent;
    outline: 1px solid rgba(0, 0, 0, 0.12);
    outline-offset: -1px;
    color: rgba(0, 0, 0, 0.54);
  }

  /* When disabled, fade the whole button (ring + icon) uniformly rather than
     only dimming the icon. */
  .slider-stepper ::v-deep .v-btn.v-btn--icon.v-btn--disabled {
    opacity: 0.4;
  }

  .slider-stepper ::v-deep .v-btn.v-btn--icon.v-btn--disabled .v-icon {
    color: rgba(0, 0, 0, 0.42) !important;
  }

  .slider-value {
    font-size: 22px;
    font-weight: 500;
    color: #215369;
    min-width: 48px;
    text-align: center;
    font-family: 'Montserrat', sans-serif;
  }

  .slider-range-text {
    font-size: 11px;
    color: #757575;
    margin-top: 4px;
  }

  .confirmation-list {
    padding-left: 20px;
    margin: 16px 0;
  }

  .confirmation-list li {
    margin-bottom: 12px;
    line-height: 1.5;
  }

  .plan-title {
    font-size: 20px;
    font-weight: 600;
    color: #212121;
    margin-bottom: 6px;
    line-height: 1.2;
  }

  .plan-tier-title {
    text-transform: uppercase;
    letter-spacing: 0.2rem;
    font-weight: 500;
    font-size: 1rem !important;
  }

  .plan-description {
    font-size: 11px;
    color: #757575;
    line-height: 1.3;
    margin-bottom: 16px;
    min-height: 32px;
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
  }

  .plan-pricing {
    padding: 0 0 46px;
  }

  .currency {
    font-size: 14px;
    font-weight: 500;
    color: #424242;
    vertical-align: bottom;
    margin-right: 2px;
  }

  .price-amount {
    font-size: 40px;
    font-weight: 300;
    color: #212121;
    line-height: 1;
    font-family: 'Montserrat', sans-serif;
  }

  .period {
    font-size: 12px;
    color: #757575;
    font-weight: 400;
    margin-left: 4px;
  }

  .coming-soon-section {
    margin: 20px 0;
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 60px;
  }

  .coming-soon-text {
    font-size: 18px;
    font-weight: 500;
    color: #757575;
    text-align: center;
  }

  // .plan-features {
  //   margin-top: 16px;
  //   margin-bottom: 20px;
  // }

  .switch-item {
    font-size: 11px;
    color: #424242;
    line-height: 1.4;
    display: flex;
    align-items: center;
    margin-top: -4px;
    margin-bottom: -4px;
  }

  .feature-item-simple {
    margin-bottom: 4px;
    padding-left: 22px;
    position: relative;
    font-size: 0.825rem;
  }

  .feature-item-simple::before {
    content: '\F012C';
    font-family: 'Material Design Icons';
    font-size: 17px;
    margin-top: -2px;
    line-height: 1.4;
    position: absolute;
    left: 0;
    color: var(--v-success-base);
  }

  .feature-item-column {
    font-size: 11px;
    color: #424242;
    line-height: 1.4;
    margin-bottom: 6px;
    padding: 2px 0;
  }

  .location-slider {
    max-width: 180px;
  }

  .location-slider-control {
    margin-top: 6px;
  }

  .feature-switch {
    max-width: 36px;
  }

  .concierge-message {
    font-size: 10px;
    color: #757575;
    margin-top: 3px;
    margin-left: 28px;
    line-height: 1.3;
  }

  .subscription-btn {
    font-weight: 500;
    text-transform: none;
    letter-spacing: 0.3px;
    border-radius: 6px;
    height: 38px !important;
    font-size: 12px;
  }

  .current-plan-btn {
    font-weight: 500;
    text-transform: none;
    letter-spacing: 0.3px;
    border-radius: 6px;
    height: 38px;
    font-size: 12px;
    background-color: #e8f5e8 !important;
    color: #2e7d32 !important;
  }

  .plan-badge {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    text-align: center;
    font-size: 11px;
    font-weight: 400;
    letter-spacing: 1px;
    text-transform: uppercase;
    padding: 3px 0;
    border-radius: 3px 3px 0 0;
    z-index: 1;
    .v-icon {
      margin-top: -2px;
    }
  }

  .plan-badge--current {
    background-color: #f5f5f5;
    color: #9e9e9e;
  }

  .plan-badge--popular {
    /* Matches the UpgradeBanner (premier-banner-background) gradient */
    background: radial-gradient(
      circle at 20% 32%,
      #25586f,
      #174559,
      #1a3845,
      #0e2935,
      #0e1d24,
      #0c1315,
      #07090a,
      #000000
    );
    color: #ffffff;
  }

  @media (max-width: 960px) and (min-width: 601px) {
    .plan-title {
      font-size: 22px;
    }

    .price-amount {
      font-size: 44px;
    }

    .plan-description {
      font-size: 12px;
      min-height: 36px;
    }

    .feature-item-simple {
      font-size: 11px;
    }

    .feature-item {
      font-size: 12px;
    }
  }

  @media (max-width: 600px) {
    .plan-title {
      font-size: 22px;
    }

    .price-amount {
      font-size: 42px;
    }

    .plan-description {
      font-size: 12px;
      min-height: 36px;
    }

    .feature-item-simple {
      font-size: 11px;
    }

    .feature-item {
      font-size: 12px;
    }
  }
</style>
