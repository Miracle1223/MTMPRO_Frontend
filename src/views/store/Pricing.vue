<template>
  <v-container>
    <v-card flat>
      <v-card-text class="pb-5">
        <div style="max-width: 500px; margin: 0 auto">
          <div>
            <v-slider
              v-model="selectedUsers"
              label="Users"
              :max="5"
              step="1"
              ticks="always"
              tick-size="0"
              color="upgrade"
              :tick-labels="userLabels"
              class="mb-12"
              hide-details
            >
            </v-slider>
          </div>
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

          <div style="width: fit-content; margin: 0 auto">
            <v-switch
              color="upgrade"
              label="Pay annual (save 10%)"
              inset
              dense
              v-model="payAnnual"
              hide-details
            ></v-switch>
          </div>
        </div>
        <v-row class="mt-5 mb-5" style="max-width: 900px; margin: 0 auto">
          <v-col>
            <v-card outlined @click="addFabric = !addFabric" :ripple="false">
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
                  <v-card-title class="title pa-0"
                    >Automatic CMT Fabric Ordering</v-card-title
                  ><v-card-text class="pa-0"
                    >Automatically batch and send fabric purchase orders to your
                    mills and distributors</v-card-text
                  >
                </div>
                <!-- Price -->
                <div class="ml-auto d-flex flex-row align-end">
                  <div>$</div>
                  <v-card-title class="title headline d-flex pa-0">
                    50
                  </v-card-title>
                  <div>/mo</div>
                </div></v-card-text
              >
            </v-card>
          </v-col>
        </v-row>
        <v-row style="max-width: 900px; margin: 0 auto">
          <v-col cols="12" md="6">
            <!-- Card Left -->
            <v-card flat class="mr-12 pr-8">
              <v-card-title class="title">Business</v-card-title>
              <!-- <v-card-text class="pt-0 d-flex align-center"
                ><v-icon size="16" class="mr-1">mdi-factory</v-icon
                >{{ basicManfs[value] }}</v-card-text
              > -->
              <!-- Price -->
              <div v-if="users < 6" class="px-6 d-flex flex-row align-end">
                <div>$</div>
                <v-card-title class="title headline d-flex pa-0">{{
                  lowTierFinal
                }}</v-card-title>
                <div>/mo</div>
                <div class="ml-2 grey--text" v-show="payAnnual">
                  (save ${{ lowTierDiscount }} annually)
                </div>
              </div>
              <div v-else>
                <v-card-title class="title py-0">Contact Us</v-card-title>
              </div>
              <v-divider class="mt-5"></v-divider>
              <!-- List -->
              <v-list dense class="px-3 pt-5">
                <!-- Fabric Item -->
                <v-list-item class="mb-4 mt-n3" v-if="addFabric">
                  <v-list-item-icon class="mr-1"
                    ><v-icon size="18" style="margin-top: 2px; opacity: 0.6"
                      >$fabricIcon</v-icon
                    ></v-list-item-icon
                  >
                  <v-list-item-content>
                    <v-list-item-title
                      >With CMT Fabric Ordering
                    </v-list-item-title></v-list-item-content
                  ></v-list-item
                >
                <v-list-item>
                  <v-list-item-icon class="mr-1"
                    ><v-icon color="success" size="17"
                      >mdi-check</v-icon
                    ></v-list-item-icon
                  >
                  <v-list-item-content>
                    <v-list-item-title
                      >Unlimited Manufacturers</v-list-item-title
                    ></v-list-item-content
                  ></v-list-item
                >
                <v-list-item>
                  <v-list-item-icon class="mr-1"
                    ><v-icon color="success" size="17"
                      >mdi-check</v-icon
                    ></v-list-item-icon
                  >
                  <v-list-item-content>
                    <v-list-item-title
                      >Status Tracking and History</v-list-item-title
                    ></v-list-item-content
                  ></v-list-item
                >
                <v-list-item>
                  <v-list-item-icon class="mr-1"
                    ><v-icon color="success" size="17"
                      >mdi-check</v-icon
                    ></v-list-item-icon
                  >
                  <v-list-item-content>
                    <v-list-item-title
                      >Measurement History</v-list-item-title
                    ></v-list-item-content
                  ></v-list-item
                >
                <v-list-item>
                  <v-list-item-icon class="mr-1"
                    ><v-icon color="success" size="17"
                      >mdi-check</v-icon
                    ></v-list-item-icon
                  >
                  <v-list-item-content>
                    <v-list-item-title
                      >Style Templates</v-list-item-title
                    ></v-list-item-content
                  ></v-list-item
                >
                <v-list-item>
                  <v-list-item-icon class="mr-1"
                    ><v-icon color="success" size="17"
                      >mdi-check</v-icon
                    ></v-list-item-icon
                  >
                  <v-list-item-content>
                    <v-list-item-title
                      >Try-on Sizes</v-list-item-title
                    ></v-list-item-content
                  ></v-list-item
                ><v-list-item>
                  <v-list-item-icon class="mr-1"
                    ><v-icon color="success" size="17"
                      >mdi-check</v-icon
                    ></v-list-item-icon
                  >
                  <v-list-item-content>
                    <v-list-item-title
                      >Customer Tagging</v-list-item-title
                    ></v-list-item-content
                  ></v-list-item
                ></v-list
              >
              <v-card-text>
                <v-btn
                  v-if="
                    businessCriteria &&
                    ((!isPOEnabled && !addFabric) || (isPOEnabled && addFabric))
                  "
                  depressed
                  large
                  block
                  disabled
                  >Current Plan</v-btn
                >
                <v-btn
                  v-if="businessCriteria && !isPOEnabled && addFabric"
                  depressed
                  large
                  block
                  dark
                  color="upgrade"
                  @click="contactUs = !contactUs"
                  >Upgrade</v-btn
                >
              </v-card-text>
            </v-card></v-col
          >
          <v-col cols="12" md="6">
            <!-- Card Left -->
            <v-card elevation="5">
              <v-card-title class="title">Professional</v-card-title>
              <!-- Price -->
              <div v-if="users < 6" class="px-6 d-flex flex-row align-end">
                <div>$</div>
                <v-card-title class="title headline d-flex pa-0">{{
                  highTierFinal
                }}</v-card-title>
                <div>/mo</div>
                <div class="ml-2 grey--text" v-show="payAnnual">
                  (save ${{ highTierDiscount }} annually)
                </div>
              </div>
              <div v-else>
                <v-card-title class="title py-0">Contact Us</v-card-title>
              </div>
              <v-divider class="mt-5"></v-divider>
              <!-- List -->
              <v-list class="px-3 pt-5">
                <!-- Fabric Item -->
                <v-list-item class="mb-4 mt-n3" v-if="addFabric">
                  <v-list-item-icon class="mr-1"
                    ><v-icon size="18" style="margin-top: 2px; opacity: 0.6"
                      >$fabricIcon</v-icon
                    ></v-list-item-icon
                  >
                  <v-list-item-content>
                    <v-list-item-title
                      >With CMT Fabric Ordering
                    </v-list-item-title></v-list-item-content
                  ></v-list-item
                >
                <!-- Item Multi-Store -->
                <v-slide-x-transition>
                  <v-list-item v-show="users >= 100">
                    <v-list-item-icon class="mr-1"
                      ><v-icon
                        color="success"
                        size="17"
                        class="align-self-start"
                        >mdi-plus-circle-outline</v-icon
                      ></v-list-item-icon
                    >
                    <v-list-item-content>
                      <v-list-item-title>
                        <div>Multi Store</div>
                        <div class="subtext">
                          Track and filter customers and garment point of origin
                        </div>
                      </v-list-item-title></v-list-item-content
                    ></v-list-item
                  ></v-slide-x-transition
                >
                <!-- Item User Permissions -->
                <!-- <v-slide-x-transition> -->
                <v-list-item v-show="users >= 2">
                  <v-list-item-icon class="mr-1"
                    ><v-icon color="success" size="17" class="align-self-start"
                      >mdi-plus-circle-outline</v-icon
                    ></v-list-item-icon
                  >
                  <v-list-item-content>
                    <v-list-item-title>
                      <div>User Permissions</div>
                      <div class="subtext">
                        Customize employee access to customers and functionality
                      </div>
                    </v-list-item-title></v-list-item-content
                  ></v-list-item
                >
                <!-- </v-slide-x-transition> -->

                <!-- Item -->
                <v-list-item>
                  <v-list-item-icon class="mr-1"
                    ><v-icon
                      color="success"
                      size="17"
                      class="align-self-start"
                      style="margin-top: -2px"
                      >mdi-check</v-icon
                    ></v-list-item-icon
                  >
                  <v-list-item-content>
                    <v-list-item-title
                      ><div>Calendar with Timers</div>
                      <div class="subtext">
                        Set timers on garment statuses and view a calendar with
                        daily due dates
                      </div></v-list-item-title
                    ></v-list-item-content
                  ></v-list-item
                >
                <!-- Item -->
                <v-list-item>
                  <v-list-item-icon class="mr-1"
                    ><v-icon
                      color="success"
                      size="17"
                      class="align-self-start"
                      style="margin-top: -2px"
                      >mdi-check</v-icon
                    ></v-list-item-icon
                  >
                  <v-list-item-content>
                    <v-list-item-title
                      ><div>Alterations</div>
                      <div class="subtext">
                        Manage and track alterations, and print alteration
                        tickets
                      </div></v-list-item-title
                    ></v-list-item-content
                  ></v-list-item
                >
                <!-- Item -->
                <v-list-item>
                  <v-list-item-icon class="mr-1"
                    ><v-icon
                      color="success"
                      size="17"
                      class="align-self-start"
                      style="margin-top: -2px"
                      >mdi-check</v-icon
                    ></v-list-item-icon
                  >
                  <v-list-item-content>
                    <v-list-item-title
                      ><div>Linking Measurements</div>
                      <div class="subtext">
                        Automatically copy measurements across garments and
                        manufacturers
                      </div></v-list-item-title
                    ></v-list-item-content
                  ></v-list-item
                >
                <!-- Item -->
                <v-list-item>
                  <v-list-item-icon class="mr-1"
                    ><v-icon
                      color="success"
                      size="17"
                      class="align-self-start"
                      style="margin-top: -2px"
                      >mdi-check</v-icon
                    ></v-list-item-icon
                  >
                  <v-list-item-content>
                    <v-list-item-title
                      ><div>Order Form Logic</div>
                      <div class="subtext">
                        Streamline your input process by only displaying the
                        fields you need using conditional logic
                      </div></v-list-item-title
                    ></v-list-item-content
                  ></v-list-item
                >
                <!-- Item -->
                <v-list-item>
                  <v-list-item-icon class="mr-1"
                    ><v-icon
                      color="success"
                      size="17"
                      class="align-self-start"
                      style="margin-top: -2px"
                      >mdi-check</v-icon
                    ></v-list-item-icon
                  >
                  <v-list-item-content>
                    <v-list-item-title
                      ><div>Custom Image Galleries</div>
                      <div class="subtext">
                        Add custom image to selectable options on your order
                        forms
                      </div></v-list-item-title
                    ></v-list-item-content
                  ></v-list-item
                >
              </v-list>
              <v-card-text>
                <v-btn
                  v-if="
                    (!isLinkedEnabled && !isAltsEnabled && !isGalleryEnabled) ||
                    (!isPOEnabled && addFabric)
                  "
                  depressed
                  large
                  block
                  dark
                  color="upgrade"
                  @click="contactUs = !contactUs"
                  >Upgrade</v-btn
                >
                <v-btn v-else depressed large block color="upgrade" disabled
                  >Your Current Plan</v-btn
                >
              </v-card-text>
            </v-card></v-col
          >
        </v-row>
      </v-card-text>
    </v-card>
    <v-bottom-sheet v-model="contactUs" hide-overlay>
      <v-card class="rounded-0 text-center py-7">
        <v-icon size="54" class="mt-4">mdi-phone-in-talk</v-icon>
        <v-card-title class="title d-flex justify-center"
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
      selectedUsers: 0,
      payAnnual: false,
      addFabric: null,
      contactUs: false,
      userLabels: ["1", "2", "3", "4", "5", "6+"],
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
    annualDiscount() {
      if (this.payAnnual == true) {
        return 0.9;
      } else return 1;
    },
    lowTierPrice() {
      if (this.users == 1) {
        return 130;
      } else if (this.users == 2) {
        return 180;
      } else if (this.users == 3) {
        return 230;
      } else if (this.users == 4) {
        return 280;
      } else if (this.users == 5) {
        return 300;
      } else return null;
    },
    lowTierDiscount() {
      const price = this.lowTierPrice + this.fabricPrice - 1;
      return Math.round((price - price * this.annualDiscount) * 12);
    },
    lowTierFinal() {
      return Math.round(
        (this.lowTierPrice + this.fabricPrice - 1) * this.annualDiscount
      );
    },
    highTierPrice() {
      if (this.users == 1) {
        return 180;
      } else if (this.users == 2) {
        return 230;
      } else if (this.users == 3) {
        return 300;
      } else if (this.users == 4) {
        return 330;
      } else if (this.users == 5) {
        return 350;
      } else return null;
    },
    highTierDiscount() {
      const price = this.highTierPrice + this.fabricPrice - 1;
      return Math.round((price - price * this.annualDiscount) * 12);
    },
    highTierFinal() {
      return Math.round(
        (this.highTierPrice + this.fabricPrice - 1) * this.annualDiscount
      );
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
  },
};
</script>
<style scoped lang="scss">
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
</style>
