<template>
  <v-dialog v-model="dialog" persistent :activator="activator" max-width="400">
    <v-card>
      <v-card-title>Change Store</v-card-title>
      <v-card-text class="pt-0">
        <v-form ref="form" autocomplete="off" v-model="valid" lazy-validation>
          <div>
            <v-select
              class="mx-2 chosen-select"
              :items="locations"
              item-text="location"
              item-value="id"
              v-model="locationId"
              outlined
              dense
              hide-details
            ></v-select>
          </div>
        </v-form>
      </v-card-text>
      <v-card-actions class="pt-0">
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          depressed
          @click="assignLocation()"
          :loading="savingLocation"
        >
          Save
        </v-btn>
        <v-btn
          depressed
          @click="
            resetForm();
            dialog = false;
          "
        >
          Cancel
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
import { mapGetters } from "vuex";

export default {
  props: {
    activator: String,
    locations: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      dialog: false,
      valid: false,
      savingLocation: false,
      locationId: null,
      orderId: null,
    };
  },
  computed: {
    ...mapGetters(["storeId"]),
  },
  methods: {
    open(storeLocation, orderId) {
      this.dialog = true;
      this.orderId = orderId;
      this.resetForm();
      if (storeLocation) {
        this.locationId = storeLocation.id;
      }
    },
    resetForm() {
      this.savingLocation = false;
      this.locationId = null;
    },
    async assignLocation() {
      const vm = this;
      if (vm.locationId) {
        const payload = {
          locationId: vm.locationId,
        };
        try {
          vm.savingLocation = true;

          const resp = await vm.$http.put(
            `/orders/store-location/${vm.orderId}`,
            payload
          );

          const obj = {
            message: "Changed the store",
            color: "success",
          };
          vm.$root.openSnackbar(obj);
          vm.resetForm();
          vm.$emit("updated", resp.data);
          vm.dialog = false;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: "error",
          };
          vm.$root.openSnackbar(obj);
        }

        vm.savingLocation = false;
      }
    },
    handleEnter() {
      this.createLocation();
    },
  },
};
</script>
<style scoped lang="scss"></style>
