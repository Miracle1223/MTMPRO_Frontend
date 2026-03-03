<template>
  <v-dialog v-model="isOpen" persistent max-width="1400">
    <v-card class="pa-2">
      <v-card-title class="d-flex align-center">
        <div class="mr-auto">Choose Your Subscription Plan</div>
        <v-btn small icon @click="close">
          <v-icon size="20">mdi-close</v-icon>
        </v-btn>
      </v-card-title>

      <v-card-text class="px-6">
        <div class="text-caption grey--text mb-4 text-center">
          Select the plan that best fits your business needs
        </div>

        <!-- Users and Locations Sliders -->
        <v-row v-if="!subscriptionPlansLoading" justify="center" class="mb-6">
          <v-col cols="12" sm="5" md="4">
            <div class="slider-container">
              <div class="slider-label">Users</div>
              <div class="slider-value">{{ selectedUsers }}</div>
              <v-slider
                v-model="selectedUsers"
                :min="1"
                :max="11"
                :step="1"
                color="primary"
                track-color="grey lighten-2"
                thumb-label
                hide-details
                @change="handleSliderChange"
              ></v-slider>
            </div>
          </v-col>
          <v-col cols="12" sm="5" md="4">
            <div class="slider-container">
              <div class="slider-label">Locations</div>
              <div class="slider-value">{{ selectedLocations }}</div>
              <v-slider
                v-model="selectedLocations"
                :min="1"
                :max="3"
                :step="1"
                color="primary"
                track-color="grey lighten-2"
                thumb-label
                hide-details
                @change="handleSliderChange"
              ></v-slider>
            </div>
          </v-col>
        </v-row>

        <!-- Loading State -->
        <div v-if="subscriptionPlansLoading" class="text-center py-8">
          <v-progress-circular
            indeterminate
            color="primary"
            :size="60"
            :width="4"
          ></v-progress-circular>
        </div>

        <!-- Plans Content -->
        <v-row v-else justify="center">
          <!-- Dynamic Plans - Hide when concierge only -->
          <template v-if="!shouldShowConciergeOnly">
            <v-col
              v-for="plan in subscriptionPlans"
              :key="plan.id"
              cols="12"
              sm="6"
              md="3"
              class="d-flex"
            >
              <v-card
                outlined
                class="subscription-plan-card flex-grow-1 d-flex flex-column"
                :class="{
                  'selected-plan':
                    selectedPlanForUpgrade?.id === plan.id &&
                    currentPlan !== plan.id,
                }"
              >
                <v-card-text
                  class="text-center pa-6 flex-grow-1 d-flex flex-column"
                >
                  <!-- Plan Name -->
                  <div class="plan-title">
                    {{ plan.name || 'Unnamed Plan' }}
                  </div>

                  <!-- Plan Description -->
                  <div v-if="plan.description" class="plan-description">
                    {{ plan.description }}
                  </div>

                  <!-- Plan Price -->
                  <div class="plan-pricing mt-6 mb-6">
                    <div v-if="adminDiscount > 0 && !isFreemiumPlan(plan.name)">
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

                  <!-- Plan Features - Based on Metadata -->
                  <div class="flex-grow-1">
                    <div v-if="plan.metadata" class="plan-features text-left">
                      <!-- 30 Days Premium Trial - Only for Freemium -->
                      <div
                        v-if="isFreemiumPlan(plan.name)"
                        class="feature-item-simple font-weight-bold"
                      >
                        30 days premium trial
                      </div>

                      <!-- Seats - only show if key exists and not freemium -->
                      <div
                        v-if="
                          plan.metadata.no_of_paid_seats &&
                          !isFreemiumPlan(plan.name)
                        "
                        class="feature-item-simple"
                      >
                        {{ selectedUsers }} seat{{
                          selectedUsers > 1 ? 's' : ''
                        }}
                        included
                      </div>

                      <!-- Seats - show for freemium (no dynamic update) -->
                      <div
                        v-if="
                          plan.metadata.no_of_paid_seats &&
                          isFreemiumPlan(plan.name)
                        "
                        class="feature-item-simple"
                      >
                        {{ plan.metadata.no_of_paid_seats }} seat{{
                          plan.metadata.no_of_paid_seats > 1 ? 's' : ''
                        }}
                        included
                      </div>

                      <!-- Fabric Addon - only show if key exists and not freemium -->
                      <div
                        v-if="
                          plan.metadata.hasOwnProperty('fabric_addon') &&
                          !isFreemiumPlan(plan.name)
                        "
                      >
                        <div
                          v-if="plan.metadata.fabric_addon === 'true'"
                          class="feature-item-simple"
                        >
                          Fabric Purchase Ordering included
                        </div>
                        <div v-else class="feature-item">
                          <v-switch
                            v-model="planConfigs[plan.id].fabricAddonEnabled"
                            color="primary"
                            class="mt-0 pt-0 feature-switch"
                            hide-details
                            dense
                            :disabled="shouldDisableSwitch(plan)"
                            @change="handleAddonChange(plan.id)"
                          ></v-switch>
                          <span class="ml-2">Fabric Purchase Ordering</span>
                        </div>
                      </div>

                      <!-- Multi-location - COMMENTED OUT - Now handled by location slider -->
                      <!-- <div
                      v-if="
                        plan.metadata.hasOwnProperty('multi_location_enabled') &&
                        !isFreemiumPlan(plan.name)
                      "
                    >
                      <div
                        v-if="isMultiLocationEnabled(plan.id)"
                        class="feature-item-column"
                      >
                        <div class="feature-item">
                          <v-switch
                            v-model="planConfigs[plan.id].multiLocationEnabled"
                            color="primary"
                            class="mt-0 pt-0 feature-switch"
                            hide-details
                            dense
                            :disabled="
                              isCurrentPlan(plan.id) ||
                              shouldDisableSwitch(plan)
                            "
                            @change="onMultiLocationChange(plan.id)"
                          ></v-switch>
                          <span class="ml-2">Multi location (2)</span>
                        </div>
                        <div
                          v-if="planConfigs[plan.id].multiLocationEnabled"
                          class="concierge-message"
                        >
                          More than 2 locations concierge plan will be used
                        </div>
                      </div>
                      <div v-else class="feature-item">
                        <v-switch
                          v-model="planConfigs[plan.id].multiLocationEnabled"
                          color="primary"
                          class="mt-0 pt-0 feature-switch"
                          hide-details
                          dense
                          :disabled="
                            isCurrentPlan(plan.id) || shouldDisableSwitch(plan)
                          "
                          @change="onMultiLocationChange(plan.id)"
                        ></v-switch>
                        <span class="ml-2">Multi location (2)</span>
                      </div>
                    </div> -->

                      <!-- Plan Tier Features -->
                      <v-divider class="my-4"></v-divider>

                      <!-- Business Features (All Plans) -->
                      <div class="feature-item-simple">Gallery</div>
                      <div class="feature-item-simple">Linked Garments</div>
                      <div class="feature-item-simple">Alterations</div>
                      <div class="feature-item-simple">Calendar</div>
                      <div class="feature-item-simple">Logic Fields</div>
                      <div class="feature-item-simple">
                        Manufacturer Limited
                      </div>
                      <div class="feature-item-simple">
                        Measurement Profiles
                      </div>
                      <div class="feature-item-simple">All Statuses</div>
                      <div class="feature-item-simple">
                        Measurement Boundary
                      </div>
                      <div class="feature-item-simple">Garment Shortcuts</div>

                      <!-- Premier Features (Only for Premier/Concierge) -->
                      <template v-if="isPremierOrHigher(plan.name)">
                        <div class="feature-item-simple">Review Process</div>
                        <div class="feature-item-simple">
                          Master Measurement Forms
                        </div>
                        <div class="feature-item-simple">Custom Statuses</div>
                        <div class="feature-item-simple">
                          Replicate Customer Garments
                        </div>
                      </template>
                    </div>
                  </div>
                </v-card-text>

                <v-card-actions class="pa-6 pt-0 mt-auto">
                  <v-btn
                    v-if="
                      currentPlan !== plan.id &&
                      selectedPlanForUpgrade?.id !== plan.id
                    "
                    color="primary"
                    block
                    elevation="0"
                    class="subscription-btn"
                    @click="selectPlan(plan)"
                    :disabled="
                      isFreemiumPlan(plan.name) && currentPlan !== null
                    "
                  >
                    Select Plan
                  </v-btn>
                  <v-btn
                    v-else-if="
                      selectedPlanForUpgrade?.id === plan.id &&
                      currentPlan !== plan.id
                    "
                    color="primary"
                    block
                    elevation="0"
                    class="subscription-btn"
                    @click="openConfirmationModal"
                  >
                    Next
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
                      @click="openConfirmationModal"
                    >
                      Next
                    </v-btn>
                  </div>
                </v-card-actions>
              </v-card>
            </v-col>
          </template>

          <!-- Static Concierge Plan Card -->
          <v-col cols="12" sm="6" md="3" class="d-flex">
            <v-card
              outlined
              class="subscription-plan-card concierge-card flex-grow-1 d-flex flex-column"
            >
              <v-card-text
                class="text-center pa-6 flex-grow-1 d-flex flex-column"
              >
                <!-- Plan Name -->
                <div class="plan-title">Concierge</div>

                <!-- Plan Description -->
                <div class="plan-description">
                  Customized solutions at scale
                </div>

                <!-- Contact Message -->
                <div class="concierge-contact-message">
                  Contact us to learn how MTMPRO can meet your unique business
                  needs.
                </div>

                <!-- Concierge Features -->
                <div class="flex-grow-1 mt-4">
                  <div class="concierge-features">
                    <div class="concierge-feature-item">Concierge Setup</div>
                    <div class="concierge-feature-item">Extended Training</div>
                    <div class="concierge-feature-item">Dedicated Support</div>
                    <div class="concierge-feature-item">
                      Early Feature Access
                    </div>
                    <div class="concierge-feature-item">Exclusive Features</div>
                    <div class="concierge-feature-item">
                      Custom Development Opportunities
                    </div>
                  </div>
                </div>
              </v-card-text>
            </v-card>
          </v-col>

          <!-- Fallback: Show message if no plans available -->
          <!-- <v-col
            v-if="subscriptionPlans.length === 0"
            cols="12"
            class="text-center py-8"
          >
            <v-icon size="48" color="grey lighten-1" class="mb-4">
              mdi-credit-card-off-outline
            </v-icon>
            <div class="text-h6 grey--text mb-2">
              We don't have any plans at the moment
            </div>
            <div class="text-body-2 grey--text">
              Please contact support for assistance
            </div>
          </v-col> -->
        </v-row>
      </v-card-text>
    </v-card>

    <!-- Confirmation Modal -->
    <v-dialog v-model="showConfirmationModal" max-width="600" persistent>
      <v-card>
        <v-card-title class="text-h6">
          Confirm Subscription Upgrade
        </v-card-title>
        <v-card-text class="pt-4">
          <!-- Loading State -->
          <div v-if="previewLoading" class="text-center py-8">
            <v-progress-circular
              indeterminate
              color="primary"
              :size="60"
              :width="4"
            ></v-progress-circular>
            <div class="mt-4 text-body-2 grey--text">Loading...</div>
          </div>

          <!-- Preview Data -->
          <div v-else-if="previewData">
            <div class="text-body-1 mb-4">
              You will be charged new updated rate as of
              {{ formatDate(previewData.updatedRateEffectiveDate) }} on your
              billing method ending in ****
              {{ previewData.billingMethod?.last4 || '****' }}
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
          <v-btn
            color="primary"
            elevation="0"
            @click="confirmUpgrade"
            :loading="subscribing !== null"
            :disabled="previewLoading"
          >
            Confirm Upgrade
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-dialog>
</template>

<script>
  export default {
    name: 'SubscriptionModal',
    props: {
      selectedPlan: {
        type: Object,
        default: null,
      },
    },
    data() {
      return {
        isOpen: false,
        subscribing: null,
        planConfigs: {},
        animatedTotals: {},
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
        previewLoading: false,
      };
    },
    computed: {
      currentPlan() {
        if (this.selectedPlan && this.selectedPlan.subscription) {
          const planId = this.selectedPlan.subscription.metadata?.planId;
          return planId ? parseInt(planId) : null;
        }
        return null;
      },

      shouldShowConciergeOnly() {
        // Show only concierge when locations >= 3 OR users >= 11
        return this.selectedLocations >= 3 || this.selectedUsers >= 11;
      },

      hasSliderChanges() {
        // Check if user has changed sliders from their initial subscription values
        return (
          this.selectedUsers !== this.initialUsers ||
          this.selectedLocations !== this.initialLocations
        );
      },

      hasAddonChanges() {
        // Check if user has changed any addon settings from current subscription
        if (!this.currentPlan || !this.currentSubscription) return false;

        const currentPlanObj = this.subscriptionPlans.find(
          (p) => p.id === this.currentPlan
        );
        if (!currentPlanObj) return false;

        const config = this.planConfigs[this.currentPlan];
        if (!config) return false;

        const currentEntitlement = this.currentSubscription.entitlement || {};

        // Check if fabric addon setting changed
        if (
          config.fabricAddonEnabled !==
          (currentEntitlement.fabricAddonEnabled || false)
        ) {
          return true;
        }

        return false;
      },

      canUpgradeCurrentPlan() {
        // Can upgrade if on current plan and has any changes (sliders or addons), and not on Freemium
        if (!this.currentPlan) return false;

        const currentPlanObj = this.subscriptionPlans.find(
          (p) => p.id === this.currentPlan
        );
        if (!currentPlanObj) return false;

        const isFreemium = this.isFreemiumPlan(currentPlanObj.name);
        return (this.hasSliderChanges || this.hasAddonChanges) && !isFreemium;
      },

      isCurrentPlanFreemium() {
        if (!this.currentPlan || !this.subscriptionPlans) return false;

        const currentPlanObj = this.subscriptionPlans.find(
          (p) => p.id === this.currentPlan
        );
        if (!currentPlanObj) return false;

        const planNameLower = (currentPlanObj.name || '').toLowerCase();
        return planNameLower.includes('freemium');
      },

      isFreemiumPlan() {
        return (planName) => {
          const planNameLower = (planName || '').toLowerCase();
          return (
            planNameLower.includes('freemium') || planNameLower.includes('free')
          );
        };
      },

      shouldDisableSwitch() {
        return (plan) => {
          return (
            this.currentPlan &&
            !this.isCurrentPlanFreemium &&
            this.isFreemiumPlan(plan.name)
          );
        };
      },

      adminDiscount() {
        return this.$store.getters.store?.adminDiscount || 0;
      },
    },
    watch: {
      subscriptionPlans: {
        handler(newPlans) {
          console.log('Plans changed:', newPlans);
          if (newPlans && newPlans.length > 0) {
            this.initializePlanConfigs();
          }
        },
        immediate: true,
        deep: true,
      },
      selectedPlan: {
        handler(newPlan) {
          if (newPlan) {
            this.currentSubscription = newPlan;
          }
        },
        immediate: true,
        deep: true,
      },
    },
    methods: {
      async open() {
        this.isOpen = true;

        await this.fetchSubscriptionPlans();
        await this.fetchCurrentSubscription();

        // Initialize sliders from current subscription or default to 1
        this.initializeSliders();

        this.initializePlanConfigs();
      },

      initializeSliders() {
        // Set sliders based on current subscription or default to 1
        if (this.currentSubscription && this.currentSubscription.entitlement) {
          const entitlement = this.currentSubscription.entitlement;
          this.selectedUsers = entitlement.paidSeats || 1;
          this.selectedLocations = entitlement.paidLocations || 1;
        } else {
          this.selectedUsers = 1;
          this.selectedLocations = 1;
        }

        // Store initial values to compare against later
        this.initialUsers = this.selectedUsers;
        this.initialLocations = this.selectedLocations;
      },

      selectPlan(plan) {
        this.selectedPlanForUpgrade = plan;
      },

      openConfirmationModal() {
        // If upgrading current plan with slider changes
        if (this.canUpgradeCurrentPlan && !this.selectedPlanForUpgrade) {
          const currentPlanObj = this.subscriptionPlans.find(
            (p) => p.id === this.currentPlan
          );
          this.selectedPlanForUpgrade = currentPlanObj;
        }

        // Fetch preview data before showing modal
        this.fetchSubscriptionPreview();
      },

      async fetchSubscriptionPreview() {
        if (!this.selectedPlanForUpgrade) return;

        const vm = this;
        vm.previewLoading = true;
        vm.showConfirmationModal = true;

        try {
          const plan = this.selectedPlanForUpgrade;
          // const isPremierOrHigher = this.isPremierOrHigher(plan.name);

          const previewPayload = {
            planId: plan.id,
            addons: {},
          };

          const config = this.planConfigs[plan.id];

          if (config) {
            // Additional seats
            if (
              this.selectedUsers > 1 &&
              plan.metadata.singleSeatPricing &&
              !this.isFreemiumPlan(plan.name)
            ) {
              previewPayload.addons.single_seat_price_id =
                plan.metadata.singleSeatPricing.id;
              previewPayload.addons.no_of_paid_seats = this.selectedUsers;
            }

            // Multi-location addon
            if (
              this.selectedLocations > 1 &&
              plan.metadata.locationPricing &&
              plan.metadata.multi_location_enabled !== 'true'
            ) {
              previewPayload.addons.multi_location_enabled = true;
              previewPayload.addons.multi_location_id =
                plan.metadata.locationPricing.id;
              previewPayload.addons.no_of_paid_locations =
                this.selectedLocations;
            }

            // Fabric ordering addon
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
            // Handle API error response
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

            // Check for validation warnings - if reducing below current usage
            const data = resp.data.data;
            let validationErrors = [];

            // Determine the target seats and locations based on plan type
            const isTargetFreemium = vm.isFreemiumPlan(plan.name);
            const targetSeats = isTargetFreemium
              ? parseInt(plan.metadata.no_of_paid_seats) || 1
              : vm.selectedUsers;
            const targetLocations = isTargetFreemium
              ? parseInt(plan.metadata.no_of_paid_location) || 1
              : vm.selectedLocations;

            // Check users/seats validation
            if (
              data.usedSeats &&
              data.permittedUsers &&
              targetSeats < data.usedSeats
            ) {
              const needToDeactivate = data.usedSeats - targetSeats;
              const userWord = needToDeactivate === 1 ? 'user' : 'users';

              let userMessage = '';

              if (isTargetFreemium) {
                userMessage = `Freemium plan allows ${targetSeats} ${
                  targetSeats === 1 ? 'user' : 'users'
                }, but you currently have ${data.usedSeats} ${
                  data.usedSeats === 1 ? 'user' : 'users'
                }. Please deactivate/delete ${needToDeactivate} ${userWord} in Users & Permission section before proceeding.`;
              } else {
                userMessage = `You have selected ${targetSeats} ${
                  targetSeats === 1 ? 'user' : 'users'
                }, but you currently have ${data.usedSeats} ${
                  data.usedSeats === 1 ? 'user' : 'users'
                }. Please deactivate/delete ${needToDeactivate} ${userWord} in Users & Permission section or increase users to ${
                  data.usedSeats
                } before proceeding.`;
              }

              validationErrors.push(userMessage);
            }

            // Check locations validation
            if (
              data.usedLocations &&
              data.permittedLocations &&
              targetLocations < data.usedLocations
            ) {
              const needToDelete = data.usedLocations - targetLocations;
              const locationWord =
                needToDelete === 1 ? 'location' : 'locations';

              let locationMessage = '';

              if (isTargetFreemium) {
                locationMessage = `Freemium plan allows ${targetLocations} ${
                  targetLocations === 1 ? 'location' : 'locations'
                }, but you currently have ${data.usedLocations} ${
                  data.usedLocations === 1 ? 'location' : 'locations'
                }. Please delete ${needToDelete} ${locationWord} from Locations section before proceeding.`;
              } else {
                locationMessage = `You have selected ${targetLocations} ${
                  targetLocations === 1 ? 'location' : 'locations'
                }, but you currently have ${data.usedLocations} ${
                  data.usedLocations === 1 ? 'location' : 'locations'
                }. Please delete ${needToDelete} ${locationWord} from Locations section or increase locations to ${
                  data.usedLocations
                } before proceeding.`;
              }

              validationErrors.push(locationMessage);
            }

            if (validationErrors.length > 0) {
              let finalMessage = '';

              // If both validations failed, combine them more readably
              if (validationErrors.length === 2) {
                if (isTargetFreemium) {
                  finalMessage = `Freemium plan allows ${targetSeats} user and ${targetLocations} location, but you currently have ${
                    data.usedSeats
                  } users and ${
                    data.usedLocations
                  } locations. Please deactivate/delete ${
                    data.usedSeats - targetSeats
                  } ${
                    data.usedSeats - targetSeats === 1 ? 'user' : 'users'
                  } in Users & Permission section and delete ${
                    data.usedLocations - targetLocations
                  } ${
                    data.usedLocations - targetLocations === 1
                      ? 'location'
                      : 'locations'
                  } from Locations section before proceeding.`;
                } else {
                  finalMessage = `You have selected ${targetSeats} ${
                    targetSeats === 1 ? 'user' : 'users'
                  } and ${targetLocations} ${
                    targetLocations === 1 ? 'location' : 'locations'
                  }, but you currently have ${data.usedSeats} ${
                    data.usedSeats === 1 ? 'user' : 'users'
                  } and ${data.usedLocations} ${
                    data.usedLocations === 1 ? 'location' : 'locations'
                  }. Please deactivate/delete ${data.usedSeats - targetSeats} ${
                    data.usedSeats - targetSeats === 1 ? 'user' : 'users'
                  } in Users & Permission section and delete ${
                    data.usedLocations - targetLocations
                  } ${
                    data.usedLocations - targetLocations === 1
                      ? 'location'
                      : 'locations'
                  } from Locations section, or increase users to ${
                    data.usedSeats
                  } and locations to ${data.usedLocations} before proceeding.`;
                }
              } else {
                finalMessage = validationErrors[0];
              }

              const obj = {
                message: finalMessage,
                color: 'warning',
                timeout: 4000,
              };
              vm.$root.openSnackbar(obj);
              vm.closeConfirmationModal();
              return;
            }
          }
        } catch (error) {
          console.error('Error fetching subscription preview:', error);

          // Handle error response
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
      },

      async confirmUpgrade() {
        if (!this.selectedPlanForUpgrade) return;
        await this.subscribe(this.selectedPlanForUpgrade);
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
        // Recalculate totals when sliders change
        this.subscriptionPlans.forEach((plan) => {
          this.animateTotal(plan.id);
        });
      },

      handleAddonChange(planId) {
        // Recalculate total and trigger reactivity for Next button
        this.animateTotal(planId);
        // Force reactivity update for computed properties
        this.$forceUpdate();
      },

      async fetchSubscriptionPlans() {
        const vm = this;
        vm.subscriptionPlansLoading = true;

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
        } finally {
          vm.subscriptionPlansLoading = false;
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

      close() {
        this.isOpen = false;
        this.subscribing = null;
      },

      initializePlanConfigs() {
        this.subscriptionPlans.forEach((plan) => {
          if (plan.metadata) {
            let config = {
              multiLocationEnabled:
                plan.metadata.multi_location_enabled === 'true',
              locationCount: parseInt(plan.metadata.no_of_paid_location) || 1,
              fabricAddonEnabled: plan.metadata.fabric_addon === 'true',
            };

            if (
              this.isCurrentPlan(plan.id) &&
              this.currentSubscription &&
              this.currentSubscription.entitlement
            ) {
              const entitlement = this.currentSubscription.entitlement;
              config.multiLocationEnabled =
                entitlement.multiLocationEnabled || false;
              config.fabricAddonEnabled =
                entitlement.fabricAddonEnabled || false;
            }

            this.$set(this.planConfigs, plan.id, config);

            // Initialize animated total
            const initialTotal = this.calculatePlanTotal(plan);
            this.$set(this.animatedTotals, plan.id, initialTotal);
          }
        });
      },

      isCurrentPlan(planId) {
        return this.currentPlan === planId;
      },

      isPremierOrHigher(planName) {
        if (!planName) return false;
        const name = planName.toLowerCase();
        return (
          name.includes('freemium') ||
          name.includes('premier') ||
          name.includes('concierge')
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
        console.log('Toggle multi-location for plan:', planId);
        if (this.planConfigs[planId]) {
          const newValue = !this.planConfigs[planId].multiLocationEnabled;
          this.$set(this.planConfigs[planId], 'multiLocationEnabled', newValue);

          // Reset location count to 1 when disabling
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

        const difference = Math.abs(targetTotal - currentTotal);
        const maxDuration = 300; // Maximum 300ms regardless of price difference

        // Calculate step size based on difference to keep animation smooth but fast
        const steps = Math.min(difference, 50); // Max 50 steps
        const stepDuration = maxDuration / steps;
        const increment = (targetTotal - currentTotal) / steps;

        let current = currentTotal;
        let stepCount = 0;

        const animate = () => {
          stepCount++;
          if (stepCount >= steps) {
            this.$set(this.animatedTotals, planId, targetTotal);
          } else {
            current += increment;
            this.$set(this.animatedTotals, planId, Math.round(current));
            setTimeout(animate, stepDuration);
          }
        };

        animate();
      },

      calculatePlanTotal(plan) {
        const baseAmount = this.formatAmount(plan.totalAmount);
        let total = parseInt(baseAmount);

        const config = this.planConfigs[plan.id];

        if (config && plan.metadata) {
          // Additional seats pricing - calculate based on selectedUsers
          // User 1 is included by default, so charge for additional users
          if (
            this.selectedUsers > 1 &&
            plan.metadata.singleSeatPricing &&
            !this.isFreemiumPlan(plan.name)
          ) {
            const additionalSeats = this.selectedUsers - 1;
            const seatPrice = this.formatAmount(
              plan.metadata.singleSeatPricing.amount
            );
            total += parseInt(seatPrice) * additionalSeats;
          }

          // Multi-location addon - calculate based on selectedLocations
          // Location 1 is included by default, so charge for additional locations
          if (this.selectedLocations > 1 && plan.metadata.locationPricing) {
            const additionalLocations = this.selectedLocations - 1;
            const locationPrice = this.formatAmount(
              plan.metadata.locationPricing.amount
            );
            total += parseInt(locationPrice) * additionalLocations;
          }

          // Fabric addon - get price from addonPricing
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
          const isPremierOrHigher = this.isPremierOrHigher(plan.name);

          const subscriptionData = {
            planId: plan.id,
            addons: {},
            features: {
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
              isReviewProcess: isPremierOrHigher,
              isMasterMeasurementFormEnabled: isPremierOrHigher,
              isCustomStatusEnabled: isPremierOrHigher,
              isReplicateCustomerGarment: isPremierOrHigher,
            },
          };

          const config = this.planConfigs[plan.id];

          if (config) {
            // Additional seats - based on selectedUsers slider
            // Only add if more than 1 user selected
            if (
              this.selectedUsers > 1 &&
              plan.metadata.singleSeatPricing &&
              !this.isFreemiumPlan(plan.name)
            ) {
              subscriptionData.addons.single_seat_price_id =
                plan.metadata.singleSeatPricing.id;
              subscriptionData.addons.no_of_paid_seats = this.selectedUsers;
            }

            // Multi-location addon - based on selectedLocations slider
            // Only add if more than 1 location selected
            if (
              this.selectedLocations > 1 &&
              plan.metadata.locationPricing &&
              plan.metadata.multi_location_enabled !== 'true'
            ) {
              subscriptionData.addons.multi_location_enabled = true;
              subscriptionData.addons.multi_location_id =
                plan.metadata.locationPricing.id;
              subscriptionData.addons.no_of_paid_locations =
                this.selectedLocations;
            }

            // Fabric ordering addon - only if user enabled it (not already included)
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

          console.log('Final subscription object:', subscriptionData);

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

<style scoped>
  .subscription-plan-card {
    height: 100%;
    position: relative;
    transition: all 0.3s ease;
    border-radius: 12px;
    border: 1px solid rgba(0, 0, 0, 0.12);
    background: #ffffff;
  }

  .subscription-plan-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  }

  .current-plan {
    border: 2px solid #1976d2;
    background: rgba(25, 118, 210, 0.02);
  }

  .selected-plan {
    border: 2px solid #1976d2;
    background: rgba(25, 118, 210, 0.02);
  }

  /* Concierge Card Styling */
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

  /* Slider Styling */
  .slider-container {
    text-align: center;
  }

  .slider-label {
    font-size: 14px;
    font-weight: 600;
    color: #212121;
    margin-bottom: 8px;
  }

  .slider-value {
    font-size: 24px;
    font-weight: 700;
    color: #1976d2;
    margin-bottom: 8px;
  }

  .slider-range-text {
    font-size: 11px;
    color: #757575;
    margin-top: 4px;
  }

  /* Confirmation Modal List */
  .confirmation-list {
    padding-left: 20px;
    margin: 16px 0;
  }

  .confirmation-list li {
    margin-bottom: 12px;
    line-height: 1.5;
  }

  /* Plan Title */
  .plan-title {
    font-size: 20px;
    font-weight: 600;
    color: #212121;
    margin-bottom: 6px;
    line-height: 1.2;
  }

  /* Plan Description */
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

  /* Plan Pricing */
  .plan-pricing {
    margin: 20px 0;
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
    font-weight: 600;
    color: #212121;
    line-height: 1;
    letter-spacing: -0.02em;
  }

  .period {
    font-size: 12px;
    color: #757575;
    font-weight: 400;
    margin-left: 4px;
  }

  /* Coming Soon Section */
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

  /* Plan Features */
  .plan-features {
    margin-top: 16px;
    margin-bottom: 20px;
  }

  .feature-item {
    font-size: 11px;
    color: #424242;
    line-height: 1.4;
    margin-bottom: 6px;
    padding: 2px 0;
    display: flex;
    align-items: center;
  }

  .feature-item-simple {
    font-size: 10px;
    color: #616161;
    line-height: 1.5;
    margin-bottom: 4px;
    padding-left: 14px;
    position: relative;
  }

  .feature-item-simple::before {
    content: '✓';
    position: absolute;
    left: 0;
    color: #4caf50;
    font-weight: bold;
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

  /* Buttons */
  .subscription-btn {
    font-weight: 500;
    text-transform: none;
    letter-spacing: 0.3px;
    border-radius: 6px;
    height: 38px;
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

  /* Tablet responsive - 2 cards per row */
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

  /* Mobile responsive */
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
