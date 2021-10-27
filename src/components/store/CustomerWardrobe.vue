<template>
  <div>
    <template v-if="customerWardobe.length">
      <v-card-text>
        <v-row v-for="(wardobeData, index) in customerWardobe" :key="index">
          <v-col sm="12" md="12" lg="12" class="pb-0">
            <v-card-title
              class="pa-0"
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
              <v-card class="mx-auto" max-width="400">
                <v-img
                  height="200"
                  :src="Image(garment.garmentImage)"
                  class="white--text align-end"
                >
                  <v-fade-transition>
                    <div
                      v-if="hover"
                      class="d-flex transition-fast-in-fast-out fabric-hover-gradient"
                    >
                      <v-card-text
                        class="white--text pb-3 d-flex align-end px-4"
                      >
                        <span
                          v-if="garment.fabric_source || garment.fabric_number"
                          >{{ garment.fabric_source }}
                          {{ garment.fabric_number }}</span
                        >
                        <span v-else>No fabric info</span>
                      </v-card-text>
                    </div>
                  </v-fade-transition>
                  <v-divider class="grey lighten-3"></v-divider>
                  <v-sheet>
                    <v-btn
                      v-if="hover"
                      class="grey lighten-4"
                      icon
                      style="position:absolute; right:10px; margin-top:12px;"
                      @click="routeToOrderPage(garment)"
                      ><v-icon size="22">mdi-chevron-right</v-icon></v-btn
                    >
                    <v-card-subtitle class="white pb-0 pt-2 px-4">
                      {{ garment.createdDate | filteredDate }}
                    </v-card-subtitle>
                    <v-card-text class="white text--primary pb-2 px-4">
                      <div v-if="garment.form">
                        {{ garment.form.manufacturer.name
                        }}<span class="text-sep">·</span
                        >{{ garment.garmentNumber }}
                      </div>
                      <div v-else-if="!garment.form">
                        {{
                          garment.manufacturerDisplayName
                            ? garment.manufacturerDisplayName
                            : garment.manufacturerName
                        }}<span class="text-sep">·</span
                        >{{ garment.garmentNumber }}
                      </div>
                    </v-card-text>
                  </v-sheet>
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
      default: () => []
    }
  },
  data() {
    return {};
  },
  computed: {
    ...mapGetters({
      ongoingCustomer: "ongoingCustomer",
      storeId: "storeId"
    })
  },
  methods: {
    async routeToOrderPage(param) {
      if (this.ongoingCustomer && Object.keys(this.ongoingCustomer).length) {
        this.$router.push(`/orders/${param.order.id}`);
      } else {
        await this.fetchCustomer({ customerId: param.order.customer.id });
        this.$router.push(`/orders/${param.order.id}`);
      }
    },
    Image(val) {
      let img = require("../../assets/imgs/dummy.jpg");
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
        url.slice(position)
      ].join("");
      return output;
    }
  },
  filters
};
</script>

<style lang="scss" scoped></style>
