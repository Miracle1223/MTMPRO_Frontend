<template>
  <v-dialog v-model="dialog" persistent :activator="activator" max-width="350">
    <v-card>
      <v-card-title class="title">Change Shipping Location</v-card-title>
      <v-card-text class="pt-0">
        <v-form ref="form" autocomplete="off" v-model="valid" lazy-validation>
          <v-list dense class="pt-0">
            <v-list-item-group v-model="location" color="primary">
              <v-list-item
                selectable
                v-for="(item, i) in locations"
                :key="i"
                class="pl-0"
              >
                <v-list-item-icon class="pl-2 mr-2">
                  <v-checkbox
                    :input-value="i == location"
                    class="my-0 py-0"
                    hide-details
                    color="primary"
                  ></v-checkbox>
                </v-list-item-icon>
                <v-list-item-content class="py-0">
                  <v-list-item-title v-text="item.location"></v-list-item-title>
                </v-list-item-content>
              </v-list-item>
            </v-list-item-group>
          </v-list>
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
import { isNotNullish } from "@/utils/utils";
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
      location: null,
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
        const index = this.locations.findIndex(
          (location) => location.id == storeLocation.id
        );
        if (index != -1) {
          this.location = index;
        } else {
          this.location = undefined;
        }
      }
    },
    resetForm() {
      this.savingLocation = false;
      this.locationId = null;
    },
    async assignLocation() {
      const vm = this;
      if (isNotNullish(vm.location)) {
        const payload = {
          locationId: vm.locations[vm.location].id,
        };
        try {
          vm.savingLocation = true;

          const resp = await vm.$http.put(
            `/orders/store-location/${vm.orderId}`,
            payload
          );

          const obj = {
            message: "Shipping location updated",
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
<style scoped lang="scss">
.v-list-item::v-deep {
  border-radius: 3px;
  &::before {
    border-radius: 3px !important;
  }
  &.v-item--active {
    background: $highlight-background-color !important;
    outline: thin solid var(--v-primary-base);

    &::before {
      background: transparent !important;
      opacity: 0 !important;
      border-radius: 3px !important;
    }
  }
}
</style>
