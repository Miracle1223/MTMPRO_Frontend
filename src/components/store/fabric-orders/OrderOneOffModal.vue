<template>
  <v-dialog v-model="dialog" max-width="800">
    <v-card class="pa-1">
      <v-card-title class="pb-0">Order One-Off Fabric</v-card-title>
      <v-card-text>
        <v-row>
          <v-col class="pr-12" md="6">
            <v-card-subtitle class="caps px-0">Order Info</v-card-subtitle>
            <v-card-text class="px-0">
              <v-autocomplete
                v-model="customerId"
                :items="customers"
                item-text="name"
                item-value="id"
                label="Customer"
                outlined
              ></v-autocomplete>
              <v-switch
                v-model="isUseCustomGarmentNumber"
                label="Use custom garment number"
                style="margin-top: -10px"
                dense
                inset
                hide-details
              ></v-switch>
              <v-autocomplete
                v-model="garmentId"
                :items="garments"
                item-text="garmentNumber"
                item-value="id"
                label="Garment #"
                class="mt-3"
                outlined
                :disabled="isUseCustomGarmentNumber"
              ></v-autocomplete>
              <v-autocomplete
                v-model="manufacturerId"
                :items="manufacturers"
                item-text="name"
                item-value="id"
                label="Ship To"
                outlined
              ></v-autocomplete>
              <v-radio-group v-model="isBatch" dense class="mt-3" hide-details>
                <v-radio
                  label="Batch fabric in purchase order"
                  :value="false"
                ></v-radio>
                <v-radio
                  label="Create separate purchase order"
                  :value="true"
                ></v-radio>
              </v-radio-group>
            </v-card-text>
          </v-col>
          <v-col md="6"
            ><v-card>
              <v-card-subtitle class="caps">Fabric</v-card-subtitle>
              <v-card-text>
                <v-autocomplete
                  v-model="fabricSourceId"
                  :items="fabricSources"
                  item-text="name"
                  item-value="id"
                  label="Supplier"
                  outlined
                ></v-autocomplete>
                <v-text-field label="Fabric #" outlined> </v-text-field>
                <v-text-field label="Description" outlined> </v-text-field>
                <v-text-field label="Length" outlined> </v-text-field
              ></v-card-text> </v-card
          ></v-col>
        </v-row>
        <form></form>
      </v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn color="primary" depressed @click="close()"
          >Add to Purchase Order</v-btn
        >
        <v-btn text @click="close()">Cancel</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
import { mapGetters } from "vuex";

export default {
  props: {
    title: {
      type: String,
      default: "Woah!",
    },
    message: {
      type: String,
      default: "—check it out!",
    },
  },
  data() {
    return {
      dialog: false,
      isBatch: false,
      isUseCustomGarmentNumber: false,
      customers: [],
      garments: [],
      manufacturers: [],
      fabricSources: [],
      customerId: null,
      garmentId: null,
      manufacturerId: null,
      fabricSourceId: null,
    };
  },
  computed: {
    ...mapGetters(["storeId"]),
  },
  watch: {
    customerId(v) {
      if (v) {
        this.getCustomerGarments();
      } else {
        this.garments = [];
      }
    },
  },
  methods: {
    open() {
      this.dialog = true;
      this.isBatch = false;
      this.isUseCustomGarmentNumber = false;
      this.customers = [];
      this.garments = [];
      this.manufacturers = [];
      this.fabricSources = [];
      this.customerId = null;
      this.garmentId = null;
      this.manufacturerId = null;
      this.fabricSourceId = null;
      this.getCustomers();
      this.getManufacturers();
      this.getSelectedFabricSources();
    },
    close() {
      this.dialog = false;
    },
    async getCustomers() {
      const vm = this;
      try {
        const resp = await vm.$http.get(`/customers?storeId=${vm.storeId}`);
        resp.data.forEach((element) => {
          element.name = element.firstName + " " + element.lastName;
          vm.customers.push(element);
        });
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async getCustomerGarments() {
      const vm = this;
      try {
        const resp = await vm.$http.get(
          `garment/wardrobeGarments/${vm.storeId}/${vm.customerId}`
        );
        vm.garments = resp.data.filter((el) => el.garmentNumber);
        vm.garments.forEach((el) => {
          el.garmentNumber = el.garmentNumber || "";
        });

        vm.garments.sort((a, b) => {
          if (a.created == null) {
            return 1;
          }
          if (b.created == null) {
            return -1;
          }
          return b.created.getTime() - a.created.getTime();
        });
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async getManufacturers() {
      const vm = this;
      try {
        const resp = await vm.$http.get(`/manufacturers?storeId=${vm.storeId}`);
        vm.manufacturers = resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async getSelectedFabricSources() {
      const vm = this;
      try {
        const resp = await vm.$http.get(`/fabric-sources/select/${vm.storeId}`);
        vm.fabricSources = resp.data.filter((el) => !el.isStockFabric);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
    },
  },
};
</script>
