<template>
  <div>
    <v-row class="pl-5 pr-7">
      <v-col
        sm="12"
        md="6"
        lg="4"
        v-for="(garment, index) in customerWardobe"
        :key="index"
      >
        <v-col sm="12" md="12" lg="12" class="pb-0">
          <v-card-title
            class="title pa-0"
            v-if="garment && garment.form && garment.form.garmentType"
            >{{ garment.form.garmentType.name }}</v-card-title
          >
          <v-card-title
            class="title pa-0"
            v-else-if="
              garment && garment.form && garment.form.compositeGarmentType
            "
            >{{ garment.form.compositeGarmentType.name }}</v-card-title
          >
          <v-card-title
            class="title pa-0"
            v-else-if="garment && !garment.form && garment.garmentTypeName"
            >{{ garment.garmentTypeName }}</v-card-title
          >
        </v-col>
        <!-- Wardrobe Card -->
        <v-col sm="12" md="12" lg="12">
          <v-hover v-slot:default="{ hover }">
            <v-card class="mx-auto" max-width="400">
              <v-img
                height="225"
                src="https://cdn.vuetifyjs.com/images/cards/docks.jpg"
                class="white--text align-end"
              >
                <v-fade-transition>
                  <div
                    v-if="hover"
                    class="d-flex transition-fast-in-fast-out fabric-hover-gradient"
                  >
                    <v-card-text class="white--text pb-3 d-flex align-end px-4">
                      {{ garment.fabric_source }} {{ garment.fabric_number }}
                    </v-card-text>
                  </div>
                </v-fade-transition>
                <v-btn
                  v-if="hover"
                  icon
                  plain
                  style="position:absolute; right:10px; margin-top:5px;"
                  @click="routeToOrderPage(garment)"
                  ><v-icon size="18">mdi-open-in-new</v-icon></v-btn
                >
                <v-card-subtitle class="white pb-0 pt-2 px-4">
                  {{ garment.createdDate | filteredDate }}
                </v-card-subtitle>
                <v-card-text class="white text--primary pb-2 px-4">
                  <div v-if="garment.form">
                    {{ garment.form.manufacturer.showName
                    }}<span class="text-sep">·</span>{{ garment.garmentNumber }}
                  </div>
                  <div v-else-if="!garment.form">
                    {{
                      garment.manufacturerDisplayName
                        ? garment.manufacturerDisplayName
                        : garment.manufacturerName
                    }}<span class="text-sep">·</span>{{ garment.garmentNumber }}
                  </div>
                </v-card-text>
                <v-expand-transition>
                  <div v-if="hover" class="transition-fast-in-fast-out">
                    <v-card-text class="white pt-0 pb-3 px-4">
                      <v-chip small color="success">
                        Alterations 05/2/21
                      </v-chip>
                    </v-card-text>
                  </div>
                </v-expand-transition>
              </v-img>
            </v-card>
          </v-hover>
        </v-col>
      </v-col>
    </v-row>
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
    }
  },
  filters
};
</script>

<style lang="scss" scoped>
.v-chip {
  visibility: hidden;
}
</style>
