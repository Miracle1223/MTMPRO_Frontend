<template>
  <v-dialog
    v-model="dialog"
    persistent
    :activator="activator"
    max-width="400"
    @keydown.enter="addSpecialShippingAddress(true)"
  >
    <v-card>
      <v-card-title>Add Special Shipping Address</v-card-title>
      <v-card-text class="pt-0">
        <v-form ref="form" autocomplete="off" v-model="valid" lazy-validation>
          <v-autocomplete
            :items="fabricSources"
            item-text="name"
            item-value="id"
            label="Select fabric supplier"
            v-model="fabricSourceId"
            outlined
            dense
            @keydown.enter.prevent="handleEnter"
            ref="fabricSourceInput"
          ></v-autocomplete>
          <v-autocomplete
            :items="manufacturers"
            item-text="name"
            item-value="id"
            label="Select manufacturer"
            v-model="manufacturerId"
            outlined
            dense
            @keydown.enter.prevent="handleEnter"
            ref="fabricSourceInput"
          ></v-autocomplete>
          <v-textarea
            outlined
            autofocus
            hide-details
            auto-grow
            v-model="shippingAddress"
            rows="8"
          ></v-textarea>
        </v-form>
      </v-card-text>
      <v-card-actions class="pt-0">
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          depressed
          @click="addSpecialShippingAddress()"
          :loading="savingFabricSource"
        >
          Save
        </v-btn>
        <v-btn
          text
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
  },
  data() {
    return {
      dialog: false,
      fabricSources: [],
      manufacturers: [],
      savingFabricSource: false,
      valid: false,
      fabricSourceId: null,
      manufacturerId: null,
      shippingAddress: "",
    };
  },
  computed: {
    ...mapGetters(["storeId"]),
  },
  methods: {
    open() {
      this.dialog = true;

      this.fetchSelectedFabricSourcesForUnit();
      this.getManufacturers();
    },
    async fetchSelectedFabricSourcesForUnit() {
      try {
        const resp = await this.$http.get(
          `/fabric-sources/select-for-unit/${this.storeId}`
        );
        resp.data.sort((fs1, fs2) => {
          if (fs1.name < fs2.name) {
            return -1;
          } else if (fs1.name > fs2.name) {
            return 1;
          }
          return 0;
        });
        this.fabricSources = resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
    },
    resetForm() {
      this.savingFabricSource = false;
      this.fabricSources = [];
      this.manufacturers = [];
      this.fabricSourceId = null;
      this.manufacturerId = null;
      this.shippingAddress = "";
    },
    async addSpecialShippingAddress(enterKey = false) {
      if (
        enterKey &&
        this.$refs.fabricSourceInput.$el.contains(window.document.activeElement)
      ) {
        return;
      }
      const vm = this;
      if (
        vm.$refs.form.validate() &&
        vm.fabricSourceId &&
        vm.manufacturerId &&
        vm.shippingAddress
      ) {
        const payload = {
          storeId: vm.storeId,
          fabricSourceId: vm.fabricSourceId,
          manufacturerId: vm.manufacturerId,
          shippingAddress: vm.shippingAddress,
        };
        try {
          vm.savingFabricSource = true;
          const resp = await vm.$http.post(
            `/fabric-sources/special-shipping`,
            payload
          );
          const obj = {
            message: "Shipping address updated",
            color: "success",
          };
          vm.$root.openSnackbar(obj);
          vm.resetForm();
          vm.$emit("added");
          vm.dialog = false;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: "error",
          };
          vm.$root.openSnackbar(obj);
        }

        vm.savingFabricSource = false;
      }
    },
    async getManufacturers() {
      const vm = this;
      try {
        const resp = await vm.$http.get(`/manufacturers?storeId=${vm.storeId}`);
        const respShows = await vm.$http.get(
          `/manufacturers/show/${vm.storeId}`
        );
        resp.data.forEach((manu) => {
          const manuShow = respShows.data.find(
            (show) => show.manu.id == manu.id
          );
          if (manuShow) {
            manu.active = manuShow.isShow;
          } else {
            manu.active = true;
          }
        });
        vm.manufacturers = resp.data;
        vm.manufacturers.forEach((el) => {
          if (el.displayName && el.displayName.length) {
            el.displayName.forEach((ele) => {
              if (ele.storeId === vm.storeId) {
                el["showName"] = ele.displayName ? ele.displayName : null;
              }
            });
          } else {
            el["showName"] = el.name;
          }
          if (!el.showName) {
            el.showName = el.name;
          }
        });
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    handleEnter() {},
  },
};
</script>
<style scoped lang="scss"></style>
