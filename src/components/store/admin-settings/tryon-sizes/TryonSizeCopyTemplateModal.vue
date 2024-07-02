<template>
  <v-dialog
    v-model="isOpen"
    persistent
    :activator="activator"
    max-width="380"
    scrollable
    :fullscreen="$vuetify.breakpoint.xs"
  >
    <v-card flat>
      <v-card-title>Clone Try-On Size</v-card-title>
      <v-radio-group
        :value="sizeMode"
        dense
        hide-details
        class="pt-0 mt-2 mb-4 ml-4"
      >
        <v-radio
          value="size-length"
          label="Size and Length"
          color="primary"
          :disabled="sizeMode === 'custom'"
        >
        </v-radio>
        <v-radio
          value="custom"
          label="Custom"
          color="primary"
          :disabled="sizeMode === 'size-length'"
        >
        </v-radio>
      </v-radio-group>
      <v-card-text class="pt-0" v-if="sizeMode === 'size-length'">
        <div class="mb-3">Please enter the new size and length.</div>

        <div class="d-flex align-center">
          <v-text-field
            autofocus
            hide-details
            dense
            outlined
            v-on:keypress="isNumber($event)"
            inputmode="decimal"
            pattern="[0-9]*"
            placeholder="Size"
            v-model="size"
            style="max-width: 100px"
          ></v-text-field>
          <v-select
            outlined
            dense
            hide-details
            class="text-capitalize ml-4"
            placeholder="Length"
            :items="filteredLengths"
            v-model="length"
            required
            :menu-props="{ offsetY: true }"
            style="max-width: 180px"
          >
          </v-select>
        </div>
      </v-card-text>
      <v-card-text class="py-0" v-else>
        <div class="mb-3">Please enter the new custom size.</div>

        <div class="d-flex align-center">
          <v-text-field
            autofocus
            dense
            outlined
            placeholder="Custom"
            v-model="customSize"
            style="max-width: 400px"
            :rules="[() => isValidCustomSize || 'Already exists!']"
          ></v-text-field>
        </div>
      </v-card-text>
      <v-card-actions class="text-right">
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          depressed
          @click="copyTemplate"
          :disabled="!isValidSize || !isValidCustomSize"
        >
          Clone and Edit
        </v-btn>
        <v-btn @click="isOpen = false" class="ml-2" text>Cancel</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
import { mapGetters } from "vuex";

export default {
  components: {},
  props: {
    activator: String,
    templates: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      isOpen: false,
      isLoading: true,
      item: null,
      sizeMode: "size-length",
      customSize: "",
      size: "",
      length: null,
      lengths: ["X-Short", "Short", "Reg", "Long", "X-Long"],
    };
  },
  computed: {
    ...mapGetters(["storeId"]),
    isValidSize() {
      if (this.sizeMode === "size-length") {
        return this.size && this.length;
      }
      return !!this.customSize;
    },
    isValidCustomSize() {
      if (this.sizeMode === "size-length") return true;
      const garmentTypeId = this.item.garmentType.id;
      const manufacturerId = this.item.manufacturer.id;
      if (!garmentTypeId || !manufacturerId) return false;
      const templates = this.templates.filter(
        (item) =>
          item.garmentType.id === garmentTypeId &&
          item.manufacturer.id === manufacturerId
      );
      return (
        templates.findIndex((item) => item.size === this.customSize) === -1
      );
    },
    filteredLengths() {
      if (!this.item || !this.size) {
        return this.lengths.map((item) => {
          return {
            text: item,
            disabled: false,
          };
        });
      }
      const garmentTypeId = this.item.garmentType.id;
      const manufacturerId = this.item.manufacturer.id;
      return this.lengths.map((length) => {
        let disabled = false;
        if (
          this.templates.some(
            (template) =>
              template.size == this.size &&
              template.length == length &&
              template.garmentType.id == garmentTypeId &&
              template.manufacturer.id === manufacturerId
          )
        ) {
          disabled = true;
        }
        return {
          text: length,
          disabled,
        };
      });
    },
  },
  methods: {
    isNumber(evt) {
      if (this._isDestroyed) {
        return;
      }
      evt = evt ? evt : window.event;
      var charCode = evt.which ? evt.which : evt.keyCode;
      if (
        charCode > 31 &&
        (charCode < 48 || charCode > 57) &&
        charCode !== 46 &&
        charCode !== 45
      ) {
        evt.preventDefault();
      } else {
        return true;
      }
    },
    open(item) {
      this.isOpen = true;
      this.item = item;
      this.sizeMode = item.length ? "size-length" : "custom";
    },
    cancel() {
      this.isOpen = false;
      this.size = "";
      this.customSize = "";
      this.length = null;
    },
    async copyTemplate() {
      const vm = this;
      try {
        const payload = {
          size: "",
          length: "",
        };
        if (this.sizeMode === "size-length") {
          payload.size = vm.size;
          payload.length = vm.length;
        } else {
          payload.size = vm.customSize;
        }
        await vm.$http.post(`/tryon-size-template/copy/${vm.item.id}`, payload);
        vm.$emit("copied");
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
      vm.cancel();
    },
  },
};
</script>
