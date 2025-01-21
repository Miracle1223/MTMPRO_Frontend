<template>
  <v-data-table
    :headers="headers"
    :items="shippingGarments"
    :items-per-page="-1"
    sort-by="name"
    no-data-text="No garments"
    :mobile-breakpoint="200"
    hide-default-footer
    hide-default-header
    style="
      border-top: thin solid rgba(0, 0, 0, 0.058);
      border-bottom: thin solid rgba(0, 0, 0, 0.058);
    "
  >
    <!-- :item-class="itemRowBackground" -->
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
                :to="'/customers/' + item.customerObj.id + '?tab=orders'"
              >
                {{ item.customer }}
              </router-link>
            </div>
            <!-- else smAndDown do not show on hover -->
            <div v-else class="customer-name">
              <router-link
                class="hover-links"
                :to="'/customers/' + item.customerObj.id + '?tab=orders'"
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
    <template v-slot:[`item.action`]="{ item }">
      <v-menu
        offset-x
        left
        transition="slide-x-reverse-transition"
        nudge-top="4"
      >
        <template v-slot:activator="{ on: onMenu }">
          <v-btn
            icon
            :small="$vuetify.breakpoint.smAndUp"
            class="float-right"
            v-on="onMenu"
          >
            <v-icon size="20">mdi-dots-vertical</v-icon>
          </v-btn>
        </template>
        <v-card>
          <v-list dense class="py-0">
            <!-- <v-list-item class="pl-4 pr-10" @click="lookup(item)">
              <v-list-item-icon class="mr-3">
                <v-icon size="18">mdi-list-box-outline</v-icon>
              </v-list-item-icon>
              <v-list-item-title>Lookup Order</v-list-item-title>
            </v-list-item> -->
            <!-- Standalone opens in same tab -->
            <v-list-item
              v-if="isStandAlone"
              class="pl-4 pr-10"
              @click="navToOrderDetail(item.order, item.customer_id)"
            >
              <v-list-item-icon class="mr-3">
                <v-icon size="19">mdi-arrow-right-thin</v-icon>
              </v-list-item-icon>
              <v-list-item-title>Go to Order</v-list-item-title>
            </v-list-item>
            <!-- Else open in new tab -->
            <v-list-item
              v-else
              class="pl-4 pr-10"
              @click="navToOrderDetailNewTab(item.order, item.customer_id)"
            >
              <v-list-item-icon class="mr-3">
                <v-icon size="19">mdi-arrow-right-thin</v-icon>
              </v-list-item-icon>
              <v-list-item-title>
                Go to Order
                <v-icon
                  class="ml-2"
                  style="margin-top: -2px"
                  size="16"
                  color="grey"
                >
                  mdi-open-in-new
                </v-icon>
              </v-list-item-title>
            </v-list-item>
            <!-- 
            <v-list-item class="pl-4 pr-10" @click="viewForm(item)">
              <v-list-item-icon class="mr-3">
                <v-icon size="19">mdi-file-document-outline</v-icon>
              </v-list-item-icon>
              <v-list-item-title>Preview</v-list-item-title>
            </v-list-item>

            <v-list-item class="pl-4 pr-10" @click="downloadPdf(item)">
              <v-list-item-icon class="mr-3">
                <v-icon size="19">mdi-tray-arrow-down</v-icon>
              </v-list-item-icon>
              <v-list-item-title>Download PDF</v-list-item-title>
            </v-list-item> -->
          </v-list>
        </v-card>
      </v-menu>
    </template>
  </v-data-table>
</template>
<script>
  import { mapGetters, mapActions } from 'vuex';
  import CustomerPreviewCard from '@/components/store/CustomerPreviewCard';
  import FabricOrderStatus from '@/components/store/garments/FabricOrderStatus';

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
      ...mapGetters(['isPOEnabled', 'storeId']),
    },
    data() {
      return {
        isStandAlone: false,
      };
    },
    methods: {
      ...mapActions({
        fetchCustomerWithNoLoading: 'customer/fetchCustomerWithNoLoading',
      }),
      checkStandAlone() {
        // Detects if device is in standalone mode
        const isInStandaloneMode = () =>
          window.matchMedia('(display-mode: standalone)').matches ||
          window.navigator.standalone ||
          document.referrer.includes('android-app://');

        // Checks if should display install popup notification:
        if (isInStandaloneMode()) {
          this.isStandAlone = true;
        }
      },
      async navToOrderDetailNewTab(order, customer_id) {
        // localStorage.setItem("orderId", order.id);
        const ntLink = this.$router.resolve(
          `/orders/${this.storeId}/${order.aliasId}`
        );
        if (
          this.ongoingCustomer &&
          Object.keys(this.ongoingCustomer).length &&
          this.ongoingCustomer.id === customer_id
        ) {
          window.open(ntLink.href, '_blank');
        } else {
          await this.fetchCustomerWithNoLoading({ customerId: customer_id });
          window.open(ntLink.href, '_blank');
        }
      },
      async navToOrderDetail(order, customer_id) {
        // localStorage.setItem("orderId", order.id);
        if (
          this.ongoingCustomer &&
          Object.keys(this.ongoingCustomer).length &&
          this.ongoingCustomer.id === customer_id
        ) {
          this.$router.push(`/orders/${this.storeId}/${order.aliasId}`);
        } else {
          await this.fetchCustomerWithNoLoading({ customerId: customer_id });
          this.$router.push(`/orders/${this.storeId}/${order.aliasId}`);
        }
      },
    },
  };
</script>
