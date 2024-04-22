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
      <!-- <template v-if="itemsforTemplate.length !== 0"> -->
      <!-- <v-btn
        style="position: absolute; z-index: 1; top: 12px; right: 12px"
        class="d-flex"
        icon
        small
        @click="cancel()"
      >
        <v-icon>mdi-close</v-icon>
      </v-btn> -->
      <v-card-title>Clone Try-On Size</v-card-title>
      <v-card-text class="pt-0 mb-5">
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
      <v-card-actions class="text-right">
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          depressed
          @click="copyTemplate"
          :disabled="!size || !length"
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
    itemsforTemplate: {
      type: Array,
      default: () => [],
    },
    templates: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      search: "",
      formStep: 1,
      steps: 3,
      templateName: "",
      isOpen: false,
      isLoading: true,
      allowSpaces: [],
      disableBtn: false,
      item: null,
      selectedManfGarment: {},
      size: "",
      length: null,
      lengths: ["X-Short", "Short", "Reg", "Long", "X-Long"],
    };
  },
  computed: {
    ...mapGetters(["storeId"]),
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
  watch: {
    allowSpaces(val) {
      if (val && val.length) {
        this.disableBtn = false;
      } else {
        this.disableBtn = true;
      }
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
      this.itemsforTemplate.forEach((el) => {
        if (el.action) {
          el.action = false;
        }
      });
    },
    cancel() {
      this.isOpen = false;
      this.allowSpaces = [];
      this.disableBtn = false;
      this.formStep = 1;
      this.templateName = "";
      this.size = "";
      this.length = null;
    },
    async copyTemplate() {
      const vm = this;
      try {
        await vm.$http.post(`/tryon-size-template/copy/${vm.item.id}`, {
          size: vm.size,
          length: vm.length,
        });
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
    selectItem(val) {
      this.selectedManfGarment.manufacturer = val.manufacturer.name;
      this.selectedManfGarment.garment = val.garmentName;
      this.itemsforTemplate.forEach((el) => {
        if (el.id === val.id && el.manufacturer.id === val.manufacturer.id) {
          el.action = true;
        } else {
          el.action = false;
        }
      });
      this.allowSpaces = [];
      this.allowSpaces.push(val);
      this.$forceUpdate();
    },
  },
};
</script>

<style scoped lang="scss">
.v-input.v-input--radio-group {
  margin-top: 0;
  padding-top: 0;
}
.v-stepper::v-deep {
  .v-stepper__step--active {
    padding-bottom: 12px;
  }
  .v-stepper__content {
    padding-top: 0;
  }
}
.v-data-table::v-deep {
  td:last-of-type,
  th:last-of-type {
    width: 30px;
  }

  thead th span,
  thead th i {
    visibility: visible;
    position: absolute;
    background: blue;
  }
  .v-data-table__wrapper {
    min-height: 200px;
  }
  .v-data-footer {
    justify-content: right;
    padding-top: 3px;

    .v-data-footer__select {
      display: none; //hides optional number of rows to display
    }
  }
  tr {
    cursor: pointer;
    i {
      font-size: 18px;
    }
  }
}
// }
</style>
