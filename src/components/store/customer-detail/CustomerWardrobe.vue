<template>
  <div>
    <template v-if="customerWardobe.length">
      <v-card-text>
        <v-row v-for="(wardobeData, index) in customerWardobe" :key="index">
          <v-col sm="12" md="12" lg="12" class="pb-0">
            <v-card-title
              class="pa-0 title"
              v-if="wardobeData && wardobeData.garmentTypeName"
              >{{ wardobeData.garmentTypeName }}</v-card-title
            >
          </v-col>
          <!-- Wardrobe Card -->
          <v-col
            lg="3"
            md="4"
            sm="6"
            xs="12"
            v-for="(garment, index) in wardobeData.garments"
            :key="index"
          >
            <v-hover v-slot:default="{ hover }">
              <v-card
                class="mx-auto transition-swing"
                max-width="400"
                outlined
                :style="
                  hover
                    ? 'border: thin solid rgba(0,0,0,.8)'
                    : 'border: thin solid rgba(0,0,0,.12)'
                "
              >
                <v-img
                  height="200"
                  :src="Image(garment.garmentImage)"
                  class="white--text align-end d-flex"
                >
                  <v-fade-transition>
                    <v-btn
                      v-if="hover"
                      color="primary"
                      small
                      depressed
                      style="position: absolute; right: 10px; top: 12px"
                      @click="routeToOrderPage(garment)"
                      >Go to Order</v-btn
                    >
                  </v-fade-transition>
                  <!-- No image -->
                  <div
                    v-if="!garment.garmentImage"
                    class="w-100 text-center cancel"
                  >
                    <v-icon size="36" class="cancel-icon"
                      >mdi-image-remove</v-icon
                    >
                    <!-- <div class="cancel-text">No Image</div> -->
                  </div>
                  <!-- Fabric Info -->
                  <div class="fabric-gradient d-flex align-self-end">
                    <v-card-text class="fabric-text px-4 py-0">
                      <span
                        v-if="garment.fabric_source || garment.fabric_number"
                        >{{ garment.fabric_source }}
                        {{ garment.fabric_number }}</span
                      >
                      <span v-else style="color: rgba(0, 0, 0, 0.3)"
                        >No fabric info</span
                      >
                    </v-card-text>
                  </div>
                  <v-card class="pa-0" tile flat>
                    <v-card-subtitle class="pb-0 pt-2 px-4">
                      {{ garment.createdDate | filteredDate }}
                    </v-card-subtitle>
                    <v-card-text class="pb-2 px-4">
                      <div v-if="garment.form">
                        {{ garment.form.manufacturer.name
                        }}<span v-if="garment.garmentNumber" class="text-sep"
                          >·</span
                        >{{
                          garment.garmentNumber
                            ? garment.garmentNumber.trim()
                            : ""
                        }}
                      </div>
                      <div v-else-if="!garment.form">
                        {{
                          garment.manufacturerDisplayName
                            ? garment.manufacturerDisplayName
                            : garment.manufacturerName
                        }}<span v-if="garment.garmentNumber" class="text-sep"
                          >·</span
                        >{{
                          garment.garmentNumber
                            ? garment.garmentNumber.trim()
                            : ""
                        }}
                      </div>
                    </v-card-text>
                  </v-card>
                  <!-- <v-expand-transition>
                <div v-if="hover" class="transition-fast-in-fast-out">
                  <v-card-text class="white pt-0 pb-3 px-4">
                    <v-chip small color="success">
                      Alterations 05/2/21
                    </v-chip>
                  </v-card-text>
                </div>
              </v-expand-transition> -->
                </v-img>
              </v-card>
            </v-hover>
          </v-col>
        </v-row>
      </v-card-text>
    </template>
    <template v-else>
      <v-card-text class="pt-1 grey--text">
        This customer has no orders. Add a new order to view all of the
        customer's fabric swatches here.
      </v-card-text>
    </template>
  </div>
</template>

<script>
import { mapGetters } from "vuex";
import { filters } from "@/utils/utils";

export default {
  props: {
    customerWardobe: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {};
  },
  computed: {
    ...mapGetters({
      ongoingCustomer: "ongoingCustomer",
      storeId: "storeId",
    }),
  },
  methods: {
    async routeToOrderPage(param) {
      // localStorage.setItem("orderId", param.order.id);
      if (this.ongoingCustomer && Object.keys(this.ongoingCustomer).length) {
        this.$router.push(`/orders/${this.storeId}/${param.order.aliasId}`);
      } else {
        await this.fetchCustomer({ customerId: param.order.customer.id });
        this.$router.push(`/orders/${this.storeId}/${param.order.aliasId}`);
      }
    },
    Image(val) {
      let img = require("../../../assets/imgs/fabric_bg.png");
      if (val) {
        img = this.UpdateURL(val);
      }
      return img;
    },
    UpdateURL(url) {
      const dynamicWidth = "w_400,f_auto/";
      const position = url.indexOf("upload/") + 7;
      const output = [
        url.slice(0, position),
        dynamicWidth,
        url.slice(position),
      ].join("");
      return output;
    },
  },
  filters,
};
</script>

<style lang="scss" scoped>
.cancel {
  position: absolute;
  top: 44px;
}
.cancel-icon {
  opacity: 0.1;
}
.cancel-text {
  color: rgba(0, 0, 0, 0.2);
}
.fabric-gradient {
  position: absolute;
  margin-top: -20px;
}
</style>
