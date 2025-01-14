<template>
  <v-container>
    <v-card flat class="mt-8">
      <v-card-text class="pb-5">
        <v-card
          outlined
          max-width="794"
          style="margin: 0 auto; outline: 2px solid #5b8e93"
          class="mb-2"
        >
          <v-card-text>
            <div style="max-width: 330px; margin: 0 auto">
              <!-- Field for selectedUsers -->
              <div class="d-flex justify-space-between">
                <div class="d-flex flex-row align-center">
                  <div>
                    <v-text-field
                      v-model="selectedUsers"
                      outlined
                      prefix="Users"
                      class="input-field"
                      hide-details
                    ></v-text-field>
                  </div>
                  <div class="d-flex flex-column pl-2">
                    <v-btn icon @click="increaseCount('users')">
                      <v-icon>mdi-chevron-up</v-icon>
                    </v-btn>
                    <v-btn
                      icon
                      @click="decreaseCount('users')"
                      :disabled="selectedUsers <= 1"
                    >
                      <v-icon>mdi-chevron-down</v-icon>
                    </v-btn>
                  </div>
                </div>
                <div class="d-flex flex-row align-center">
                  <div>
                    <v-text-field
                      v-model="selectedLocations"
                      class="input-field"
                      outlined
                      prefix="Locations"
                      hide-details
                    ></v-text-field>
                  </div>
                  <div class="d-flex flex-column pl-2">
                    <v-btn icon @click="increaseCount('locations')">
                      <v-icon>mdi-chevron-up</v-icon>
                    </v-btn>
                    <v-btn
                      icon
                      @click="decreaseCount('locations')"
                      :disabled="selectedLocations <= 1"
                    >
                      <v-icon>mdi-chevron-down</v-icon>
                    </v-btn>
                  </div>
                </div>
              </div>
              <!-- Field for selectedLocations -->
              <!-- <div>
              <v-slider
                v-model="selectedUsers"
                label="Users"
                :max="20"
                step="1"
                ticks="always"
                tick-size="0"
                color="upgrade"
                :tick-labels="userLabels"
                class="mb-12"
                hide-details
              >
              </v-slider>
            </div> -->
              <!-- <div class="mt-5">
              <v-slider
                v-model="selectedManfs"
                label="Manufacturers"
                :max="5"
                step="1"
                ticks="always"
                tick-size="0"
                color="upgrade"
                :tick-labels="manfLabels"
                class="mb-12"
              >
              </v-slider>
            </div> -->
              <!-- <div style="width: fit-content; margin: 0 auto">
              <v-switch
                color="upgrade"
                label="Pay annual (save 10%)"
                inset
                dense
                v-model="payAnnual"
                hide-details
              ></v-switch>
            </div> -->
            </div>
          </v-card-text>
        </v-card>

        <!-- Add Fabric -->
        <v-card
          flat
          @click="addFabric = !addFabric"
          :ripple="false"
          max-width="700"
          style="margin: 0 auto"
          class="mt-8 mb-6"
        >
          <v-card-text class="d-flex flex-row align-start">
            <div>
              <v-switch
                color="upgrade"
                inset
                dense
                v-model="addFabric"
                hide-details
                class="mt-1"
                @click="addFabric = !addFabric"
              ></v-switch>
            </div>
            <div class="d-flex flex-column">
              <v-card-title class="pa-0">
                Add automatic fabric ordering
              </v-card-title>
              <v-card-text class="pa-0">
                Automatically batch and send fabric purchase orders to your
                existing mills and distributors
              </v-card-text>
            </div>
            <!-- Price -->
            <div class="d-block ml-auto mt-1" style="min-width: 80px">
              <div class="ml-auto d-flex flex-row align-end">
                <div>$</div>
                <v-card-title class="headline d-flex price pa-0">
                  50
                </v-card-title>
                <div>/mo</div>
              </div>
            </div>
          </v-card-text>
        </v-card>

        <!-- Pricing Table -->
        <v-sheet flat max-width="800" style="margin: 0 auto">
          <v-row>
            <v-col cols="12" md="6">
              <v-card
                flat
                :disabled="
                  selectedUsers > 1 || selectedLocations > 1 || addFabric
                "
                class="pa-2 pb-8"
              >
                <v-card-title class="pb-2">Starter</v-card-title>
                <v-card-text class="explainer pb-6" style="height: 40px">
                  For startups and solopreneurs
                </v-card-text>
                <div class="px-6 d-flex flex-row align-end">
                  <div>$</div>
                  <v-card-title class="headline price d-flex pa-0">
                    {{ starterTierPrice }}
                  </v-card-title>
                  <div>/mo</div>
                </div>
                <div class="px-6">
                  <!-- <v-btn
                    class="mt-6"
                    color="upgrade"
                    block
                    large
                    elevation="0"
                    disabled
                    >Current Tier</v-btn
                  > -->
                </div>
                <v-list dense class="mt-4">
                  <v-list-item
                    v-for="(firstTierFeature, i) in firstTierFeatures"
                    :key="i"
                    class="px-6"
                  >
                    <v-list-item-icon class="mr-2">
                      <v-icon>mdi-check</v-icon>
                    </v-list-item-icon>
                    <v-list-item-content>
                      <v-menu
                        offset-y
                        :close-on-content-click="false"
                        max-width="300px"
                        open-on-hover
                        transition="slide-y-reverse-transition"
                        nudge-bottom="16"
                        nudge-left="22"
                      >
                        <template v-slot:activator="{ on }">
                          <span v-on="on" class="feature-name">
                            {{ firstTierFeature.featureName }}
                          </span>
                        </template>
                        <v-card>
                          <v-card-text>
                            {{ firstTierFeature.description }}
                          </v-card-text>
                        </v-card>
                      </v-menu>
                    </v-list-item-content>
                  </v-list-item>
                </v-list>
              </v-card>
            </v-col>
            <v-col cols="12" md="6">
              <v-card flat class="pop-background pb-8 pa-3">
                <div style="z-index: 2">
                  <v-card-title class="pb-2">
                    <v-icon color="upgrade" class="mr-2">
                      mdi-plus-circle-outline
                    </v-icon>
                    Plus
                  </v-card-title>
                  <v-card-text class="explainer pb-6" style="height: 40px">
                    For established retailers with dynamic operations
                  </v-card-text>
                  <div class="px-6 d-flex flex-row align-end">
                    <div>$</div>
                    <v-card-title class="headline price d-flex pa-0">
                      {{ plusTierPrice }}
                    </v-card-title>
                    <div>/mo</div>
                  </div>
                  <div class="px-6">
                    <!-- <v-btn
                      class="mt-6"
                      color="upgrade"
                      dark
                      block
                      large
                      elevation="0"
                      >Upgrade</v-btn 
                    >-->
                  </div>
                </div>
                <v-list class="mt-4" dense style="background: transparent">
                  <v-list-item
                    v-for="(secondTierFeature, i) in secondTierFeatures"
                    :key="i"
                    class="px-6"
                  >
                    <v-list-item-icon class="mr-2">
                      <v-icon>mdi-check</v-icon>
                    </v-list-item-icon>
                    <v-list-item-content>
                      <v-menu
                        offset-y
                        :close-on-content-click="false"
                        max-width="300px"
                        open-on-hover
                        transition="slide-y-reverse-transition"
                        nudge-bottom="16"
                        nudge-left="22"
                      >
                        <template v-slot:activator="{ on }">
                          <!-- Use secondTierFeature to refer to the current item -->
                          <span v-on="on" class="feature-name">
                            {{ secondTierFeature.featureName }}
                          </span>
                        </template>
                        <v-card>
                          <v-card-text>
                            <!-- Use secondTierFeature to refer to the current item -->
                            {{ secondTierFeature.description }}
                          </v-card-text>
                        </v-card>
                      </v-menu>
                    </v-list-item-content>
                  </v-list-item>
                </v-list>
              </v-card>
            </v-col>
          </v-row>

          <!-- Features for all plans -->
          <v-card flat max-width="800" style="margin: 24px auto 0 auto">
            <v-card-subtitle class="caps text-center">
              All plans include these powerful features
            </v-card-subtitle>
            <v-card-text>
              <v-row>
                <v-col
                  v-for="column in columns"
                  :key="column.id"
                  cols="12"
                  md="4"
                >
                  <v-list dense v-if="column.items">
                    <v-list-item v-for="item in column.items" :key="item.id">
                      <v-list-item-icon class="mr-2">
                        <v-icon>mdi-check</v-icon>
                      </v-list-item-icon>
                      <v-list-item-content>
                        <v-menu
                          offset-y
                          :close-on-content-click="false"
                          max-width="300px"
                          open-on-hover
                          transition="slide-y-reverse-transition"
                          nudge-bottom="10"
                        >
                          <template v-slot:activator="{ on }">
                            <span v-on="on" class="feature-name">
                              {{ item.featureName }}
                            </span>
                          </template>
                          <v-card>
                            <v-card-text>
                              {{ item.featureDesc }}
                            </v-card-text>
                          </v-card>
                        </v-menu>
                      </v-list-item-content>
                    </v-list-item>
                  </v-list>
                </v-col>
              </v-row>
            </v-card-text>
          </v-card>
        </v-sheet>
      </v-card-text>
    </v-card>
    <v-bottom-sheet v-model="contactUs" hide-overlay>
      <v-card class="rounded-0 text-center py-7">
        <v-icon size="54" class="mt-4">mdi-phone-in-talk</v-icon>
        <v-card-title class="d-flex justify-center">
          Contact us at (202) 833-8881 to upgrade your account today.
        </v-card-title>
      </v-card>
    </v-bottom-sheet>
  </v-container>
</template>
<script lang="ts">
  import { mapGetters } from 'vuex';
  export default {
    props: {
      activator: String,
    },
    data() {
      return {
        curLocations: 1,
        value: 0,
        selectedUsers: 1,
        selectedLocations: 1,
        payAnnual: false,
        addFabric: false,
        contactUs: false,

        firstTierFeatures: [
          {
            id: 1,
            featureName: 'Available for Select Manufacturing Parters',
            description:
              'Free tier is only available for select manufacturing partners',
          },
          {
            id: 2,
            featureName: 'Single User Account',
            description:
              'Limited to one user account with Ownership level permissions',
          },
          {
            id: 3,
            featureName: 'Real-time Status Updates',
            description:
              'Receive real-time updates in MTMPRO from your manufacturers, including statuses, estimated shipping dates, and shipment tracking information',
          },
          {
            id: 4,
            featureName: 'Manufacturer Chat',
            description:
              'Chat directly with the manufacturer in MTMPRO, eliminating the need for email communication',
          },
          // Add more features as needed
        ],

        secondTierFeatures: [
          {
            featureName: 'Unlimited Manufacturers',
            description:
              'Add any combination of manufacturers for any type of garment or accessory',
          },
          {
            featureName: 'Multiple Users with Permissions',
            description:
              'Add and track users with permissions to view settings, customers, and send orders',
          },
          {
            featureName: 'Multiple Locations',
            description:
              'Track customers and orders across locations, and set shipping destinations on each outbound order',
          },

          {
            featureName: 'Customizable Order Forms',
            description:
              'Create customized order forms for style options and measurements. Includes options for search, image galleries, alphanumeric codes, and more. Available for select manufacturers only.',
          },
          // {
          //   featureName: "Measurement History",
          //   description: "Description for Second Tier Feature 3",
          // },
          {
            featureName: 'Advanced Statuses',
            description:
              'Track garments beyond order submissions and shipments. With a comprehensive list of statuses, you can track garments through the entire product lifecycle.',
          },
          {
            featureName: 'Status Timers',
            description:
              'Add timers to any status to be notified when items are due. View upcoming due dates on a monthly calendar.',
          },
          {
            featureName: 'Alterations',
            description:
              'A full suite of alteration tools to create custom alteration tickets and track due dates in MTMPRO',
          },
        ],
        columns: [
          {
            id: 1,
            items: [
              {
                featureName: 'Order Form Logic',
                featureDesc:
                  'Dynamically hides or displayes fields on orders forms',
              },
              {
                featureName: 'Image Galleries',
                featureDesc:
                  'Displays images for design or measurement options',
              },
              {
                featureName: 'Customer and Style Photos',
                featureDesc:
                  'Add images using a device camera and automatically attach them to your orders',
              },
              {
                featureName: 'Custom Search Filters',
                featureDesc:
                  'Create and save custom garment filters to easily manage your garments',
              },
            ],
          },
          {
            items: [
              {
                featureName: 'Connected Measurements',
                featureDesc:
                  'Automatically copies measurements across garments and manufacturers',
              },
              {
                featureName: 'Flexible Fabric Ordering',
                featureDesc:
                  'Choose from multiple ways of ordering fabric, whether manufacturer provided, manufacturer ordered for CMT, or retailer ordered for CMT with purchase orders',
              },
              {
                featureName: 'Unlimited Templates',
                featureDesc:
                  'Create an unlimited number of pre-loaded templates with locking options for styles and measurements.',
              },
              {
                featureName: 'Customer Tagging',
                featureDesc:
                  'Create custom tags for customers to track garments in groups',
              },
            ],
          },
          {
            items: [
              {
                featureName: 'Try-on Sizes',
                featureDesc:
                  'Create sets of try-on sizes for your garments. Available with select manufacturers',
              },
              {
                featureName: 'Custom Branding',
                featureDesc: 'Upload your company logo for a personalized look',
              },
              {
                featureName: 'Favorites',
                featureDesc:
                  'Add any order to a favorites list for quick access',
              },
            ],
          },
        ],
      };
    },
    computed: {
      ...mapGetters([
        'isLinkedEnabled',
        'isAltsEnabled',
        'isGalleryEnabled',
        'isPOEnabled',
      ]),

      users() {
        return this.selectedUsers + 1;
      },
      manfs() {
        return this.selectedManfs + 1;
      },
      fabricPrice() {
        if (this.addFabric == true) {
          return 50;
        } else return 0;
      },
      // highTierDiscount() {
      //   const price = this.highTierPrice + this.fabricPrice - 1;
      //   return Math.round((price - price * this.annualDiscount) * 12);
      // },
      plusTierPrice() {
        let basePrice = 199; // base price for 1 user
        let additionalUserPrice = (this.selectedUsers - 1) * 50; // -1 because the first user has a base price

        let locationPrice = 0;
        if (this.selectedLocations >= 2) {
          locationPrice = this.selectedLocations * 25; // price for locations when they are 2 or more
        }

        let fabricPrice = this.addFabric ? 50 : 0; // +50 when addFabric is true

        return basePrice + additionalUserPrice + locationPrice + fabricPrice;
      },

      businessCriteria() {
        if (
          !this.isGalleryEnabled &&
          !this.isAltsEnabled &&
          !this.isLinkedEnabled
        ) {
          return true;
        } else return false;
      },
    },
    async created() {
      this.detectPO();
    },
    methods: {
      async detectPO() {
        if (this.isPOEnabled) {
          this.addFabric = true;
        } else {
          this.addFabric = false;
        }
      },
      increaseCount(type) {
        if (type === 'users') {
          this.selectedUsers++;
        } else if (type === 'locations') {
          this.selectedLocations++;
        }
      },
      decreaseCount(type) {
        if (type === 'users' && this.selectedUsers > 1) {
          this.selectedUsers--;
        } else if (type === 'locations' && this.selectedLocations > 1) {
          this.selectedLocations--;
        }
      },
    },
  };
</script>
<style scoped lang="scss">
  .price {
    margin: 0 2px -3px 2px;
  }
  .pop-background::v-deep {
    // background-color: #f4fbfb !important;
    background: url('/public/upgrade_bg2.jpg');
    background-size: cover;
  }
  // &:after {
  //   content: "";
  //   background-color: #f4fbfb !important;
  //   mix-blend-mode: color;
  //   position: absolute;
  //   left: 0;
  //   right: 0;
  //   top: 0;
  //   bottom: 0;
  //   width: 100%;
  //   height: 100%;
  // }
  .v-card--link:before {
    opacity: 0 !important;
  }
  .input-field::v-deep {
    max-width: 110px;
    input {
      text-align: right !important;
    }
  }
  .feature-divider {
    border-bottom: thin solid rgba(0, 0, 0, 0.058) !important;
  }
  .feature-name {
    border-bottom: 1px dotted rgba(0, 0, 0, 0.26);
    max-width: fit-content;
    cursor: default;
  }
  .v-card::v-deep {
    transition: opacity 0.5s ease;
    &.v-card--disabled {
      opacity: 0.7;
    }
  }
</style>
