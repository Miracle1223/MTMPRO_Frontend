<template>
  <v-dialog
    v-model="dialog"
    persistent
    :activator="activator"
    max-width="600"
    @keydown.enter="addSpecialShippingAddress(true)"
  >
    <v-card>
      <v-stepper
        class="pb-5"
        v-model="formStep"
        vertical
        style="box-shadow: none"
      >
        <v-stepper-step dark step="1" :complete="formStep > 1">
          Fabric Supplier
          <v-fade-transition>
            <v-card-text class="pa-0 mt-1 step-subtitle" v-if="formStep > 1">{{
              fabricSourceId
            }}</v-card-text>
          </v-fade-transition>
        </v-stepper-step>
        <v-stepper-content step="1">
          <v-card-text class="pa-0"
            >Which fabric supplier will be shipping to this destination?
            <div class="mt-4">
              <v-autocomplete
                :items="fabricSources"
                item-text="name"
                item-value="id"
                placeholder="Select fabric supplier"
                v-model="fabricSourceId"
                outlined
                @keydown.enter.prevent="handleEnter"
                ref="fabricSourceInput"
              ></v-autocomplete></div
          ></v-card-text>

          <div class="mb-5">
            <v-btn
              color="primary"
              elevation="0"
              @click="formStep = 2"
              class="mr-2"
            >
              Next
            </v-btn>
            <v-btn text> Cancel </v-btn>
          </div>
        </v-stepper-content>
        <v-stepper-step step="2">
          Manufacturer
          <v-fade-transition>
            <v-card-text class="pa-0 mt-1 step-subtitle" v-if="formStep > 2">{{
              manufacturerId
            }}</v-card-text>
          </v-fade-transition>
        </v-stepper-step>
        <v-stepper-content step="2">
          <v-card-text class="pa-0">
            Which manufacturer will be receiving the fabric?
          </v-card-text>
          <div class="mt-4">
            <v-autocomplete
              :items="manufacturers"
              item-text="name"
              item-value="id"
              placeholder="Manufacturer"
              v-model="manufacturerId"
              outlined
              @keydown.enter.prevent="handleEnter"
              ref="fabricSourceInput"
            ></v-autocomplete>
          </div>
          <div class="pb-3">
            <v-btn text color="primary" class="mr-2" @click="formStep = 1">
              Previous
            </v-btn>
            <v-btn
              elevation="0"
              color="primary"
              class="mr-2"
              @click="formStep = 3"
            >
              Next
            </v-btn>
            <!-- <v-btn text @click="formStep = 1"> Back </v-btn> -->
          </div>
        </v-stepper-content>
        <v-stepper-step step="3">
          <span>Shipping Address</span>
        </v-stepper-step>
        <v-stepper-content step="3">
          <v-card-text class="pa-0">
            Enter the complete shipping address for {{ fabricSourceId }} to ship
            fabrics to {{ manufacturerId }}. Include line breaks using the Enter
            key.
          </v-card-text>
          <div class="mt-4">
            <v-textarea
              outlined
              autofocus
              hide-details
              auto-grow
              rows="8"
              v-model="shippingAddress"
            ></v-textarea>
          </div>
          <div class="mt-4 pb-3">
            <v-btn text color="primary" class="mr-2" @click="formStep = 2">
              Previous
            </v-btn>
            <v-btn
              depressed
              color="primary"
              class="mr-2"
              @click="updateShippingAddress()"
              :loading="updatingAddress"
              :disabled="!shippingAddress"
            >
              Save Address
            </v-btn>
            <!-- <v-btn text @click="formStep = 1"> Back </v-btn> -->
          </div>
        </v-stepper-content>
      </v-stepper>
      <v-card-title>Add Special Shipping Address</v-card-title>
      <v-card-text class="pt-0">
        <v-form ref="form" autocomplete="off" v-model="valid" lazy-validation>
        </v-form>
      </v-card-text>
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
      formStep: 1,
      steps: 3,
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
