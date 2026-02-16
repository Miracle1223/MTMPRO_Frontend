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
                  <span class="currency">$</span>
                  <span class="price-amount">
                    {{ calculatePlanTotal(plan) }}
                  </span>
                  <span class="period">/month</span>
                </div>

                <!-- Plan Features - Based on Metadata -->
                <div class="flex-grow-1">
                  <div v-if="plan.metadata" class="plan-features text-left">
                    <!-- Seats - only show if key exists -->
                    <div
                      v-if="plan.metadata.no_of_paid_seats"
                      class="feature-item"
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
                        class="feature-item"
                      >
                        Fabric Purchase Ordering included
                      </div>
                      <div v-else class="feature-item">
                        <v-switch
                          :value="isFabricAddonEnabled(plan.id)"
                          color="primary"
                          class="mt-0 pt-0 feature-switch"
                          hide-details
                          dense
                          @change="toggleFabricAddon(plan.id)"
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
                            @change="onMultiLocationChange(plan.id)"
                          ></v-switch>
                          <span class="ml-2">Multi-location</span>
                        </div>
                        <!-- Location Count Slider -->
                        <div class="location-slider">
                          <v-slider
                            :value="getLocationCount(plan.id)"
                            min="1"
                            max="5"
                            step="1"
                            thumb-label
                            color="primary"
                            hide-details
                            track-color="grey lighten-2"
                            class="location-slider-control"
                            @input="updateLocationCount(plan.id, $event)"
                          >
                            <template v-slot:thumb-label="{ value }">
                              {{ value }}
                            </template>
                          </v-slider>
                        </div>
                      </div>
                      <div v-else class="feature-item">
                        <v-switch
                          v-model="planConfigs[plan.id].multiLocationEnabled"
                          color="primary"
                          class="mt-0 pt-0 feature-switch"
                          hide-details
                          dense
                          @change="onMultiLocationChange(plan.id)"
                        ></v-switch>
                        <span class="ml-2">Multi-location</span>
                      </div>
                    </div>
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
      };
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
        console.log(
          'Initializing plan configs for plans:',
          this.subscriptionPlans
        );
        // Initialize local config for each plan based on metadata
        this.subscriptionPlans.forEach((plan) => {
          console.log('Processing plan:', plan.id, 'metadata:', plan.metadata);
          if (plan.metadata) {
            const config = {
              multiLocationEnabled:
                plan.metadata.multi_location_enabled === 'true',
              locationCount: parseInt(plan.metadata.no_of_paid_location) || 1,
              fabricAddonEnabled: plan.metadata.fabric_addon === 'true',
            };
            console.log('Setting config for plan', plan.id, ':', config);
            this.$set(this.planConfigs, plan.id, config);
          }
        });
        console.log('Final planConfigs:', this.planConfigs);
      },

      isMultiLocationEnabled(planId) {
        const enabled = this.planConfigs[planId]?.multiLocationEnabled || false;
        console.log('isMultiLocationEnabled for plan', planId, ':', enabled);
        return enabled;
      },

      isFabricAddonEnabled(planId) {
        const enabled = this.planConfigs[planId]?.fabricAddonEnabled || false;
        console.log('isFabricAddonEnabled for plan', planId, ':', enabled);
        return enabled;
      },

      getLocationCount(planId) {
        const count = this.planConfigs[planId]?.locationCount || 1;
        console.log('getLocationCount for plan', planId, ':', count);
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
        console.log(
          'Multi-location changed for plan:',
          planId,
          'new value:',
          this.planConfigs[planId].multiLocationEnabled
        );

        // Reset location count to 1 when disabling
        if (!this.planConfigs[planId].multiLocationEnabled) {
          this.$set(this.planConfigs[planId], 'locationCount', 1);
        }

        this.$emit('toggleMultiLocation', { planId });
      },

      toggleFabricAddon(planId) {
        if (this.planConfigs[planId]) {
          const newValue = !this.planConfigs[planId].fabricAddonEnabled;
          this.$set(this.planConfigs[planId], 'fabricAddonEnabled', newValue);
        }
        this.$emit('toggleFabricAddon', { planId });
      },

      calculatePlanTotal(plan) {
        const baseAmount = this.formatAmount(plan.totalAmount);
        let total = parseInt(baseAmount);

        const config = this.planConfigs[plan.id];

        if (config) {
          // Add $100 base cost when multi-location is enabled, plus $100 for each additional location
          if (config.multiLocationEnabled) {
            total += 100; // Base multi-location cost
            console.log('Added multi-location base cost, new total:', total);
            if (config.locationCount > 1) {
              const additionalCost = (config.locationCount - 1) * 100;
              total += additionalCost; // Additional locations
              console.log(
                'Added additional location cost:',
                additionalCost,
                'new total:',
                total
              );
            }
          }

          // Add fabric addon cost ($50)
          if (config.fabricAddonEnabled) {
            total += 50;
            console.log('Added fabric addon cost, new total:', total);
          }
        }

        console.log('Final total for plan', plan.id, ':', total);
        return total;
      },

      formatAmount(amountInCents) {
        return (amountInCents / 100).toFixed(0);
      },

      async subscribe(plan) {
        this.subscribing = plan.id;

        try {
          const subscriptionData = {
            planId: plan.id,
            addons: {},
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
          const obj = {
            message: 'Failed to update subscription. Please try again.',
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
