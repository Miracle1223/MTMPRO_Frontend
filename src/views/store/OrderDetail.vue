<template>
  <v-container>
    <v-card class="mx-auto" outlined>
      <v-list-item three-line>
        <v-list-item-content>
          <div class="mb-4">
            {{ customer | name }}
          </div>
          <v-list-item-title class="headline mb-1">Order</v-list-item-title>
          <v-list-item-subtitle>
            Reference No:
            <v-icon size="20" color="black">mdi-pencil</v-icon>
          </v-list-item-subtitle>
          <v-list-item-subtitle v-if="order"
            >By {{ $auth.user.nickname }} on
            {{ order.createdDate | filteredDate }}</v-list-item-subtitle
          >
        </v-list-item-content>

        <v-btn
          class="primary align-self-end mb-3"
          @click="$refs.addGarmentModal.open()"
        >
          <v-icon class="mr-2">mdi-plus-circle</v-icon>Add Garments
        </v-btn>
      </v-list-item>
    </v-card>
    <div class="card-container my-5"> 
      <v-row v-if="garmentCards.length">
        <v-col sm="6" md="4" v-for="(garment, index) in garmentCards" :key="index">
          <order-card
            :garment="garment"
            @delete="deleteCard"
            @closeEditDesign="fetchAllDetails"
          />
        </v-col>
      </v-row>
      <v-row v-else>
        <v-col sm="6" md="4">
          <div class="empty-card"></div>
        </v-col>
      </v-row>
    </div>
    <v-container class="add-measurements pa-0">
      <v-row>
        <v-col align="center" justify="center">
          <v-card class="py-5">
            <v-btn
              class="primary align-self-center"
              @click="$refs.addOrderMeasurements.open()"
            >
              <v-icon class="mr-2">mdi-plus-circle</v-icon>Add Measurements
            </v-btn>
          </v-card>
        </v-col>
      </v-row>
    </v-container>
    <AddGarmentModal
      @garments="addToGarments"
      ref="addGarmentModal"
      :order="order"
    />
    <AddOrderMeasurementsModal
      :itemsForMeasurements="itemsForMeasurements"
      ref="addOrderMeasurements"
    />
  </v-container>
</template>

<script>
import OrderCard from "@/components/store/OrderCard.vue";
import AddGarmentModal from "@/components/store/AddGarmentsModal.vue";
import AddOrderMeasurementsModal from "@/components/store/AddOrderMeasurementsModal.vue";
import { mapActions, mapGetters } from "vuex";
import { filters } from "../../utils/utils";
export default {
  components: {
    OrderCard,
    AddGarmentModal,
    AddOrderMeasurementsModal
  },
  created() {
    this.fetchAllDetails();
  },
  mounted() {
    window.scroll(0, 0);
  },
  data() {
    return {
      customer: null,
      order: null,
      garmentCards: []
    };
  },
  watch: {
    itemsForMeasurements() {
      // set master measurement if available to the card itself
      const vm = this;
      vm.garmentCards.forEach(gCardEl => {
        vm.ongoingCustomer.mastermanagement.forEach(ogCustEl => {
          if (
            ogCustEl.parentGarmentType.name.toLowerCase() ===
              gCardEl.form.garmentType.name.toLowerCase() &&
            ogCustEl.manufacturer.name === gCardEl.form.manufacturer.name
          ) {
            gCardEl["availableMM"] = ogCustEl;
          }
        });
      });
    }
  },
  computed: {
    ...mapGetters(["ongoingCustomer"]),
    itemsForMeasurements() {
      if (this.garmentCards && this.garmentCards.length) {
        let output = [];
        this.garmentCards.forEach(function(item) {
          let existing = output.filter(function(v, i) {
            return v.form.garmentType.name == item.form.garmentType.name;
          });
          if (existing.length) {
            var existingIndex = output.indexOf(existing[0]);
            output[existingIndex].value = output[existingIndex].value.concat(
              item.form.garmentType.name
            );
          } else {
            if (typeof item.form.garmentType.name == "string")
              item.value = [item.form.garmentType.name];
            output.push(item);
          }
        });
        let actualOp = [];
        output.forEach(el => {
          actualOp.push({
            name: el.value[0],
            manufacturer: el.form.manufacturer.name,
            form: el.form
          });
        });
        return actualOp;
      } else {
        return [];
      }
    }
  },
  methods: {
    ...mapActions(["setLoading"]),
    async fetchOrders() {
      const vm = this;
      try {
        const resp = await vm.$http.get(
          "/orders/" + vm.$router.currentRoute.params.id
        );
        vm.customer = resp.data.customer;
        vm.order = resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.status}: ${error.response.statusText}`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async fetchGarmentCards() {
      const vm = this;
      try {
        const resp = await vm.$http.get(`/garment/${vm.order.id}`);
        vm.garmentCards = resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.status}: ${error.response.statusText}`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
      }
    },
    deleteCard(id) {
      this.garmentCards = this.garmentCards.filter(
        element => element.id !== id
      );
    },
    addToGarments(items) {
      items.forEach(element => {
        this.garmentCards.push(element);
      });
    },
    async fetchAllDetails() {
      this.setLoading(true);
      await this.fetchOrders();
      await this.fetchGarmentCards();
      this.setLoading(false);
    }
  },
  filters
};
</script>

<style scoped lang="scss">
.card-container {
  height: calc(100vh - 400px);
  overflow-y: scroll;
  overflow-x: hidden;
  -ms-overflow-style: none;
  &::-webkit-scrollbar {
    width: 0px;
    background: transparent;
  }
}
.add-measurements {
  position: sticky;
  bottom: 29px;
}
.empty-card {
    height: 315px;
    border: 2px dashed hsla(0, 0%, 84%, 0.7);
    border-radius: 5px;
}
</style>
