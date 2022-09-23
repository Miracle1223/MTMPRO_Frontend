<template>
  <v-data-table
    :headers="headers"
    :items="shippingGarments"
    :items-per-page="-1"
    sort-by="name"
    no-data-text="No garments"
    :mobile-breakpoint="200"
    hide-default-footer
  >
    <template v-slot:[`item.customer`]="{ item }">
      <div class="d-flex align-center">
        <v-menu
          right
          open-on-hover
          offset-x
          transition="slide-y-reverse-transition"
          nudge-top="4"
          min-width="300"
          close-on-click
          :close-on-content-click="false"
          v-model="item.showCustomerPreviewCard"
        >
          <template v-slot:activator="{ on: onMenu }">
            <!-- <v-icon  size="16" color="grey lighten-1" v-on="onMenu" class="mr-2"
                >mdi-account-circle</v-icon
              > -->
            <!-- show preview on hover -->
            <div
              v-if="$vuetify.breakpoint.mdAndUp"
              v-on="onMenu"
              class="customer-name"
            >
              <router-link
                class="hover-links"
                :to="'/clients/' + item.customerObj.id + '?tab=orders'"
              >
                {{ item.customer }}
              </router-link>
            </div>
            <!-- else smAndDown do not show on hover -->
            <div v-else class="customer-name">
              <router-link
                class="hover-links"
                :to="'/clients/' + item.customerObj.id + '?tab=orders'"
              >
                {{ item.customer }}
              </router-link>
            </div>
          </template>
          <customer-preview-card
            :customer="item.customerObj"
            :tags="tags"
            @close="item.showCustomerPreviewCard = false"
          />
        </v-menu>
      </div>
    </template>
    <template v-slot:[`item.fabric`]="{ item }">
      <div class="d-flex flex-column">
        <div class="d-flex align-center">
          <div>{{ item.fabricName }}</div>
          <div v-if="item.fabricNumber">&nbsp;{{ item.fabricNumber }}</div>
          <div class="ml-auto">
            <fabric-order-status
              :isPOEnabled="isPOEnabled"
              :fabricStatus="item.firstFabricStatus"
              :sendDate="item.firstFabricSendDate"
            />
          </div>
        </div>
        <div class="d-flex align-center">
          <div>{{ item.fabricName2 }}</div>
          <div v-if="item.fabricNumber2">&nbsp;{{ item.fabricNumber2 }}</div>
          <div class="ml-auto">
            <fabric-order-status
              :isPOEnabled="isPOEnabled"
              :fabricStatus="item.secondFabricStatus"
              :sendDate="item.secondFabricSendDate"
            />
          </div>
        </div>
      </div>
    </template>
    <template v-slot:[`item.garmentType`]="{ item }">
      {{
        item.form.garmentType
          ? item.form.garmentType.name
          : item.form.compositeGarmentType.name
      }}
    </template>
  </v-data-table>
</template>
<script>
import { mapGetters } from "vuex";
import CustomerPreviewCard from "@/components/store/CustomerPreviewCard";
import FabricOrderStatus from "@/components/store/garments/FabricOrderStatus";

export default {
  components: {
    FabricOrderStatus,
    CustomerPreviewCard,
  },
  props: {
    headers: {
      type: Array,
      default: () => [],
    },
    shippingGarments: {
      type: Array,
      default: () => [],
    },
    tags: {
      type: Array,
      default: () => [],
    },
  },
  computed: {
    ...mapGetters(["isPOEnabled"]),
  },
};
</script>
