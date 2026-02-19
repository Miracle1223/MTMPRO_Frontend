<template>
  <v-dialog v-model="isOpen" persistent max-width="900">
    <v-card class="pa-2">
      <v-card-title class="d-flex align-center">
        <div class="mr-auto">Choose Your Subscription Plan</div>
        <v-btn small icon @click="close">
          <v-icon size="20">mdi-close</v-icon>
        </v-btn>
      </v-card-title>

      <v-card-text class="px-6">
        <div class="text-body-2 grey--text mb-6 text-center">
          Select the plan that best fits your business needs
        </div>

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
          <!-- Dynamic Plans -->
          <v-col
            v-for="plan in subscriptionPlans"
            :key="plan.id"
            cols="12"
            sm="6"
            md="4"
            class="d-flex"
          >
            <v-card
              outlined
              class="subscription-plan-card flex-grow-1 d-flex flex-column"
              :class="{
                'current-plan': currentPlan === plan.id,
              }"
            >
              <v-card-text
                class="text-center pa-6 flex-grow-1 d-flex flex-column"
              >
                <!-- Plan Name -->
                <div class="plan-title">{{ plan.name || 'Unnamed Plan' }}</div>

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
                    <!-- Seats - only show if key exists -->
                    <div
                      v-if="plan.metadata.no_of_paid_seats"
                      class="feature-item-simple"
                    >
                      {{ plan.metadata.no_of_paid_seats }} seat{{
                        plan.metadata.no_of_paid_seats > 1 ? 's' : ''
                      }}
                      included
                    </div>

                    <!-- Fabric Addon - only show if key exists -->
                    <div v-if="plan.metadata.hasOwnProperty('fabric_addon')">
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
                          :disabled="
                            isCurrentPlan(plan.id) || shouldDisableSwitch(plan)
                          "
                          @change="animateTotal(plan.id)"
                        ></v-switch>
                        <span class="ml-2">Fabric Purchase Ordering</span>
                      </div>
                    </div>

                    <!-- Multi-location - only show if key exists -->
                    <div
                      v-if="
                        plan.metadata.hasOwnProperty('multi_location_enabled')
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
                        <!-- Concierge Message -->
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
                    </div>

                    <!-- Plan Tier Features -->
                    <v-divider class="my-4"></v-divider>

                    <!-- Business Features (All Plans) -->
                    <div class="feature-item-simple">Gallery</div>
                    <div class="feature-item-simple">Linked Garments</div>
                    <div class="feature-item-simple">Alterations</div>
                    <div class="feature-item-simple">Calendar</div>
                    <div class="feature-item-simple">Logic Fields</div>
                    <div class="feature-item-simple">Manufacturer Limited</div>
                    <div class="feature-item-simple">Measurement Profiles</div>
                    <div class="feature-item-simple">All Statuses</div>
                    <div class="feature-item-simple">Measurement Boundary</div>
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
                  v-if="currentPlan !== plan.id"
                  color="primary"
                  block
                  elevation="0"
                  class="subscription-btn"
                  @click="subscribe(plan)"
                  :loading="subscribing === plan.id"
                  :disabled="
                    currentPlan &&
                    !isCurrentPlanFreemium &&
                    (plan.name.toLowerCase().includes('freemium') ||
                      plan.name.toLowerCase().includes('free'))
                  "
                >
                  Subscribe to {{ plan.name || 'Plan' }}
                </v-btn>
                <v-btn
                  v-else
                  color="success"
                  block
                  elevation="0"
                  disabled
                  class="current-plan-btn"
                >
                  <v-icon left small>mdi-check</v-icon>
                  Current Plan
                </v-btn>
              </v-card-actions>
            </v-card>
          </v-col>

          <!-- Static Concierge Plan Card -->
          <v-col cols="12" sm="6" md="4" class="d-flex">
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

                <!-- Coming Soon Message - This will grow to fill available space -->
                <div class="flex-grow-1 d-flex align-center justify-center">
                  <div class="coming-soon-text">Coming Soon</div>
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
  </v-dialog>
</template>

<script>
  export default {
    name: 'SubscriptionModal',
    props: {
      currentPlan: {
        type: [String, Number],
        default: null,
      },
      currentSubscription: {
        type: Object,
        default: null,
      },
      subscriptionPlans: {
        type: Array,
        default: () => [],
      },
      subscriptionPlansLoading: {
        type: Boolean,
        default: false,
      },
    },
    data() {
      return {
        isOpen: false,
        subscribing: null,
        planConfigs: {},
        animatedTotals: {},
      };
    },
    computed: {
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
    },
    methods: {
      open() {
        this.isOpen = true;
        this.initializePlanConfigs();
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

            if (this.isCurrentPlan(plan.id) && this.currentSubscription) {
              const entitlement = this.currentSubscription.entitlement;
              if (entitlement) {
                config.multiLocationEnabled =
                  entitlement.multiLocationEnabled || false;
                config.fabricAddonEnabled =
                  entitlement.fabricAddonEnabled || false;
              }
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
        return name.includes('premier') || name.includes('concierge');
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

        const difference = targetTotal - currentTotal;
        const duration = 200;
        const steps = Math.abs(difference);
        const stepDuration = duration / steps;
        const increment = difference > 0 ? 1 : -1;

        let current = currentTotal;
        const animate = () => {
          current += increment;
          this.$set(this.animatedTotals, planId, current);

          if (
            (increment > 0 && current < targetTotal) ||
            (increment < 0 && current > targetTotal)
          ) {
            setTimeout(animate, stepDuration);
          } else {
            this.$set(this.animatedTotals, planId, targetTotal);
          }
        };

        animate();
      },

      calculatePlanTotal(plan) {
        const baseAmount = this.formatAmount(plan.totalAmount);
        let total = parseInt(baseAmount);

        const config = this.planConfigs[plan.id];

        if (config && plan.metadata) {
          // Multi-location addon - get price from locationPricing
          if (config.multiLocationEnabled && plan.metadata.locationPricing) {
            const multiLocationPrice = this.formatAmount(
              plan.metadata.locationPricing.amount
            );
            total += parseInt(multiLocationPrice);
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
        return (amountInCents / 100).toFixed(0);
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
            // Multi-location addon - only if user enabled it (not already included)
            if (
              config.multiLocationEnabled &&
              plan.metadata.locationPricing &&
              plan.metadata.multi_location_enabled !== 'true'
            ) {
              subscriptionData.addons.multi_location_enabled = true;
              subscriptionData.addons.multi_location_id =
                plan.metadata.locationPricing.id;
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

          this.close();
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

  /* Concierge Card Styling */
  .concierge-card {
    background: #f8f9fa;
    border: 1px solid rgba(0, 0, 0, 0.08);
    min-height: 300px;
  }

  .concierge-card:hover {
    transform: none;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  }

  /* Plan Title */
  .plan-title {
    font-size: 28px;
    font-weight: 600;
    color: #212121;
    margin-bottom: 8px;
    line-height: 1.2;
  }

  /* Plan Description */
  .plan-description {
    font-size: 14px;
    color: #757575;
    line-height: 1.4;
    margin-bottom: 24px;
    min-height: 40px;
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
  }

  /* Plan Pricing */
  .plan-pricing {
    margin: 32px 0;
  }

  .currency {
    font-size: 18px;
    font-weight: 500;
    color: #424242;
    vertical-align: bottom;
    margin-right: 2px;
  }

  .price-amount {
    font-size: 56px;
    font-weight: 600;
    color: #212121;
    line-height: 1;
    letter-spacing: -0.02em;
  }

  .period {
    font-size: 16px;
    color: #757575;
    font-weight: 400;
    margin-left: 4px;
  }

  /* Coming Soon Section */
  .coming-soon-section {
    margin: 32px 0;
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 80px;
  }

  .coming-soon-text {
    font-size: 24px;
    font-weight: 500;
    color: #757575;
    text-align: center;
  }

  /* Plan Features */
  .plan-features {
    margin-top: 24px;
    margin-bottom: 32px;
  }

  .feature-item {
    font-size: 14px;
    color: #424242;
    line-height: 1.5;
    margin-bottom: 8px;
    padding: 2px 0;
    display: flex;
    align-items: center;
  }

  .feature-item-simple {
    font-size: 13px;
    color: #616161;
    line-height: 1.6;
    margin-bottom: 6px;
    padding-left: 16px;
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
    font-size: 14px;
    color: #424242;
    line-height: 1.5;
    margin-bottom: 8px;
    padding: 2px 0;
  }

  .location-slider {
    max-width: 200px;
  }

  .location-slider-control {
    margin-top: 8px;
  }

  .feature-switch {
    max-width: 40px;
  }

  .concierge-message {
    font-size: 12px;
    color: #757575;
    margin-top: 4px;
    margin-left: 32px;
    line-height: 1.4;
  }

  /* Buttons */
  .subscription-btn {
    font-weight: 500;
    text-transform: none;
    letter-spacing: 0.5px;
    border-radius: 6px;
    height: 44px;
  }

  .current-plan-btn {
    font-weight: 500;
    text-transform: none;
    letter-spacing: 0.5px;
    border-radius: 6px;
    height: 44px;
    background-color: #e8f5e8 !important;
    color: #2e7d32 !important;
  }

  /* Mobile responsive */
  @media (max-width: 960px) {
    .plan-title {
      font-size: 24px;
    }

    .price-amount {
      font-size: 48px;
    }

    .plan-description {
      font-size: 13px;
      min-height: 36px;
    }
  }

  @media (max-width: 600px) {
    .plan-title {
      font-size: 22px;
    }

    .price-amount {
      font-size: 42px;
    }
  }
</style>
