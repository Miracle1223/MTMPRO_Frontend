<template>
  <v-container>
    <v-card flat class="mt-8">
      <v-card-text class="pb-5">
        <v-card
          outlined
          max-width="700"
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

        <v-card flat @click="addFabric = !addFabric" :ripple="false">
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
              <v-card-title class="pa-0"
                >Automatic Fabric Purchase Orders</v-card-title
              ><v-card-text class="pa-0"
                >Automatically batch and send fabric purchase orders to your
                mills and distributors</v-card-text
              >
            </div>
            <!-- Price -->
            <div class="ml-auto d-flex flex-row align-end">
              <div>$</div>
              <v-card-title class="headline d-flex pa-0"> 50 </v-card-title>
              <div>/mo</div>
            </div></v-card-text
          >
        </v-card>

        <!-- Features for all plans -->
        <v-card flat max-width="800" style="margin: 0 auto">
          <v-card-subtitle class="caps text-center"
            >All plans include these powerful features</v-card-subtitle
          >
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
                        max-width="500px"
                        open-on-hover
                        transition="slide-y-transition"
                        nudge-bottom="10"
                      >
                        <template v-slot:activator="{ on }">
                          <span v-on="on" class="feature-name">{{
                            item.featureName
                          }}</span>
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

        <v-sheet flat max-width="720" style="margin: 0 auto">
          <v-row>
            <v-col cols="12" md="6">
              <v-card outlined>
                <v-card-title class="pb-2">Sponsored</v-card-title>
                <v-card-text class="explainer pb-6" style="height: 40px"
                  >For retailers of MTMPRO manufacturing partners.</v-card-text
                >
                <v-card-title class="headline py-0">Free</v-card-title>
              </v-card>
            </v-col>
            <v-col cols="12" md="6">
              <v-card flat class="background">
                <v-card-title class="pb-2">Plus</v-card-title>
                <v-card-text class="explainer pb-6" style="height: 40px"
                  >For established retailers with advanced operations.
                </v-card-text>
                <div class="px-6 d-flex flex-row align-end">
                  <div>$</div>
                  <v-card-title class="headline d-flex pa-0">{{
                    plusTierPrice
                  }}</v-card-title>
                  <div>/mo</div>
                </div>
                <v-list>
                  <v-list-item></v-list-item>
                </v-list>
              </v-card>
            </v-col>
          </v-row>

          <!-- Header Row -->
          <v-row>
            <!-- Feature column -->
            <v-col cols="12" md="4"> </v-col>
            <!-- Plan columns -->
            <v-col
              v-for="(title, index) in planTitles"
              :key="index"
              cols="12"
              md="4"
              :class="title === 'Plus' ? 'background' : ''"
              class="header-col"
            >
              <v-card-title>{{ title }}</v-card-title>
              <v-card-text class="explainer pb-6" style="height: 80px"
                ><span v-if="title === 'Sponsored'"
                  >For retailers of MTMPRO manufacturing partners.</span
                ><span v-else
                  >For established retailers with advanced operations.
                </span></v-card-text
              >
              <!-- Price -->
              <template v-if="title === 'Plus'">
                <div class="px-6 d-flex flex-row align-end">
                  <div>$</div>
                  <v-card-title class="headline d-flex pa-0">{{
                    plusTierPrice
                  }}</v-card-title>
                  <div>/mo</div>
                </div>
              </template>
              <template v-else>
                <div class="px-6 d-flex flex-row align-end">
                  <v-card-title class="headline d-flex pa-0">Free</v-card-title>
                </div>
              </template>
              <v-btn class="mt-6" color="upgrade" dark block large elevation="0"
                >Upgrade</v-btn
              >
              <v-divider class="mt-5"></v-divider>
              <strong></strong>
            </v-col>
          </v-row>
          <!-- Nested loop for the features of each group -->
          <div v-for="group in featureGroups" :key="group.title">
            <!-- Check if the group has features before rendering it -->
            <template v-if="group.features && group.features.length">
              <!-- Group Title -->
              <v-row>
                <v-col cols="12" md="4" class="pa-1 pt-8">
                  <strong>{{ group.title }}</strong>
                </v-col>
                <!-- Placeholder cols for the titles of the plans -->
                <v-col
                  v-for="n in planTitles.length"
                  :key="n"
                  cols="12"
                  md="4"
                  class="pa-1"
                  :class="n === 2 ? 'background' : ''"
                ></v-col>
              </v-row>
              <!-- Group Features -->
              <v-row
                v-for="feature in group.features"
                :key="feature.name"
                class="feature-divider"
              >
                <!-- Feature Name -->
                <v-col cols="12" md="4" class="pa-1">
                  {{ feature.name }}
                </v-col>
                <!-- Feature Plans -->
                <v-col
                  v-for="(plan, index) in feature.plans"
                  :key="index"
                  cols="12"
                  md="4"
                  :class="index === 1 ? 'background' : ''"
                  class="pa-1"
                >
                  <v-icon v-if="plan === true">mdi-check</v-icon>
                  <span v-else-if="plan === false"></span>
                  <span v-else>{{ plan }}</span>
                </v-col>
              </v-row>
            </template>
          </div>
        </v-sheet>
      </v-card-text>
    </v-card>
    <v-bottom-sheet v-model="contactUs" hide-overlay>
      <v-card class="rounded-0 text-center py-7">
        <v-icon size="54" class="mt-4">mdi-phone-in-talk</v-icon>
        <v-card-title class="d-flex justify-center"
          >Contact us at (202) 833-8881 to upgrade your account
          today.</v-card-title
        >
      </v-card>
    </v-bottom-sheet>
  </v-container>
</template>
<script lang="ts">
import { mapGetters } from "vuex";
export default {
  props: {
    activator: String,
  },
  data() {
    return {
      value: 0,
      selectedUsers: 1,
      selectedLocations: 1,
      payAnnual: false,
      addFabric: null,
      contactUs: false,
      columns: [
        {
          id: 1,
          items: [
            {
              id: 1,
              featureName: "Feature 1A",
              featureDesc: "Description for Feature 1A",
            },
            {
              id: 2,
              featureName: "Feature 1B",
              featureDesc: "Description for Feature 1B",
            },
            {
              id: 3,
              featureName: "Feature 1C",
              featureDesc: "Description for Feature 1C",
            },
          ],
        },
        {
          id: 2,
          items: [
            {
              id: 4,
              featureName: "Feature 2A",
              featureDesc: "Description for Feature 2A",
            },
            {
              id: 5,
              featureName: "Feature 2B",
              featureDesc: "Description for Feature 2B",
            },
            {
              id: 6,
              featureName: "Feature 2C",
              featureDesc: "Description for Feature 2C",
            },
          ],
        },
        {
          id: 3,
          items: [
            {
              id: 7,
              featureName: "Feature 3A",
              featureDesc: "Description for Feature 3A",
            },
            {
              id: 8,
              featureName: "Feature 3B",
              featureDesc: "Description for Feature 3B",
            },
            {
              id: 9,
              featureName: "Feature 3C",
              featureDesc: "Description for Feature 3C",
            },
          ],
        },
      ],
      // userLabels: ["1", "2", "3", "4", "5", "6+"],

      planTitles: ["Sponsored", "Plus"],
      featureGroups: [
        {
          title: "Users",
          features: [
            { name: "Maximum Users", plans: [1, "Unlimited"] },
            { name: "User Permissions", plans: [false, true] },
            { name: "Multi-Location", plans: [false, true] },

            //... more features for Group 1
          ],
        },
        {
          title: "Order Forms",
          features: [
            { name: "Manufacturers", plans: [1, "Unlimited"] },
            { name: "Customizable Forms", plans: [false, true] },
            { name: "Basted Fitting Feedback", plans: [false, true] },
            { name: "Maximum Customer Photos", plans: [6, 12] },

            //... more features for Group 2
          ],
        },
        {
          title: "Measurements",
          features: [
            { name: "Measurement History Timeline", plans: [false, true] },
            //... more features for Group 2
          ],
        },
        {
          title: "Tracking",
          features: [
            { name: "Advanced Statuses", plans: [false, true] },
            { name: "Status Timers", plans: [false, true] },
            //... more features for Group 2
          ],
        },
      ],
    };
  },
  computed: {
    ...mapGetters([
      "isLinkedEnabled",
      "isAltsEnabled",
      "isGalleryEnabled",
      "isPOEnabled",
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
      if (type === "users") {
        this.selectedUsers++;
      } else if (type === "locations") {
        this.selectedLocations++;
      }
    },
    decreaseCount(type) {
      if (type === "users" && this.selectedUsers > 1) {
        this.selectedUsers--;
      } else if (type === "locations" && this.selectedLocations > 1) {
        this.selectedLocations--;
      }
    },
  },
};
</script>
<style scoped lang="scss">
.background {
  background-color: #f4fbfb !important;
}
.header-col {
  border-top-left-radius: 12px;
  border-top-right-radius: 12px;
}
.v-list-item__title span {
  border-bottom: 1px dotted grey;
}
.subtext {
  margin-top: 6px;
  color: rgba(0, 0, 0, 0.5);
  white-space: normal;
  line-height: 1.1rem;
}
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
  border-bottom: 1px dotted #777;
  max-width: fit-content;
  cursor: default;
}
</style>
