<template>
  <div>
    <v-row class="pl-5 pr-7">
      <v-col sm="12" md="12" lg="12" class="pb-0">
        <v-card-title class="title pa-0">2 Piece Suit</v-card-title>
      </v-col>
      <!-- Wardrobe Card -->
      <v-col md="4">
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
                    Gladson 446-7B
                  </v-card-text>
                </div>
              </v-fade-transition>
              <v-btn
                v-if="hover"
                icon
                plain
                style="position:absolute; right:10px; margin-top:5px;"
                ><v-icon size="18">mdi-open-in-new</v-icon></v-btn
              >
              <v-card-subtitle class="white pb-0 pt-2 px-4">
                06/01/21
              </v-card-subtitle>
              <v-card-text class="white text--primary pb-2 px-4">
                <div>Adriano Bespoke<span class="text-sep">·</span>221564</div>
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
      <v-col sm="12" md="12" lg="12" class="pb-0">
        <v-card-title class="title pa-0">Suits</v-card-title>
      </v-col>
      <!-- Wardrobe Card -->
      <v-col md="4">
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
                    Gladson 446-7B
                  </v-card-text>
                </div>
              </v-fade-transition>
              <v-btn
                v-if="hover"
                icon
                plain
                style="position:absolute; right:10px; margin-top:5px;"
                ><v-icon size="18">mdi-open-in-new</v-icon></v-btn
              >
              <v-card-subtitle class="white pb-0 pt-2 px-4">
                06/01/21
              </v-card-subtitle>
              <v-card-text class="white text--primary pb-2 px-4">
                <div>Adriano Bespoke<span class="text-sep">·</span>221564</div>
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
    </v-row>
  </div>
</template>

<script>
import { filters } from "@/utils/utils";
import { mapGetters } from "vuex";
export default {
  data() {
    return {};
  },
  computed: {
    ...mapGetters(["storeId"]),
    items() {
      let items = [];
      if (
        Object.keys(this.customer).length &&
        this.customer.orders &&
        this.customer.orders.length
      ) {
        this.customer.orders.forEach(item => {
          let obj = {};
          (obj.id = item.id),
            (obj.created = filters.filteredDate(item.createdDate)),
            (obj.normalcreated = filters.normalDate(obj.created)),
            (obj.createdBy =
              item.storeUserFirstName + " " + item.storeUserLastName),
            (obj.reference = item.reference ? item.reference : "N/A"),
            (obj.garments = item.garmentCount);
          items.push(obj);
        });
        return items;
      } else {
        return items;
      }
    }
  },
  methods: {
    async createOrder() {
      const date = new Date().toISOString().substr(0, 10);
      const createdDate = this.formatDate(date);
      const vm = this;
      vm.isloadingCO = true;
      const fname = this.$auth.user["https://api.mtmpro.com/firstName"]
        ? this.$auth.user["https://api.mtmpro.com/firstName"]
        : "firstName";
      const lname = this.$auth.user["https://api.mtmpro.com/lastName"]
        ? this.$auth.user["https://api.mtmpro.com/lastName"]
        : "lastName";
      try {
        const resp = await vm.$http.post("/orders", {
          customerId: parseInt(vm.$router.currentRoute.params.id),
          storeId: vm.storeId,
          storeUserName: this.$auth.user.name,
          storeUserFirstName: fname,
          storeUserLastName: lname,
          storeUserNickName: this.$auth.user.nickname,
          storeUserPicture: this.$auth.user.picture,
          storeUserEmail: this.$auth.user.email,
          storeUserId: this.$auth.user.sub,
          orderDate: createdDate
        });
        if (resp.status === 201) {
          vm.navToOrderDetail(resp.data.id);
        }
        vm.isloadingCO = false;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
        vm.isloadingCO = false;
      }
    },
    navToOrderDetail(id) {
      this.$router.push(`/orders/${id}`);
    },
    formatDate(date) {
      if (!date) return null;
      const [year, month, day] = date.split("-");
      return `${month}/${day}/${year}`;
    }
  }
};
</script>

<style lang="scss" scoped>
.v-chip {
  // visibility: hidden;
}
</style>
