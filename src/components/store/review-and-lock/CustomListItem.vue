<template>
  <div>
    <!--Highlight Red-->
    <v-list-item
      v-for="(item, index) in filteredItems"
      :key="index"
      :class="{ highlighter: !item.selectedItem && item.name !== 'priority' }"
    >
      <!-- v-on="
          item.selectedItem ? { click: () => copyVal(item.selectedItem) } : {}
        " -->
      <!--Field Name-->
      <v-list-item-content class="field-name">
        <template v-if="isFabricFields">
          <span style="text-transform: capitalize">{{
            item.name | updateFabricName
          }}</span>
        </template>
        <template v-else>
          <span
            :style="item.name == 'priority' ? 'text-transform: capitalize' : ''"
          >
            {{ item.name | updateName }}</span
          >
        </template>
      </v-list-item-content>

      <!--Field Value-->
      <v-list-item-content class="field-value">
        <span v-if="item.selectedItem && item.inputType === 'DATE'">
          {{ item.selectedItem | twoformatyear }}
        </span>
        <span
          v-else-if="item.name === 'priority' && item.selectedItem === 'Rush'"
        >
          <v-chip
            x-small
            label
            color="error"
            dark
            class="px-2"
            style="letter-spacing: 0.05rem; height: 20px !important"
            >RUSH</v-chip
          >
        </span>
        <span
          v-else-if="
            item.name === 'source' &&
            item.selectedItem &&
            garment.hasManufacturerFabrics &&
            ((garment.isStockFabric && !isSecond) ||
              (garment.isStockFabric2 && isSecond)) &&
            garment.hasOwnFabric == 2
          "
        >
          <div>
            <v-chip
              x-small
              label
              color="grey darken-1"
              dark
              class="px-2"
              style="
                letter-spacing: 0.05rem;
                height: 20px !important;
                margin-bottom: 4px;
              "
              >Manufacturer Order</v-chip
            >
          </div>
          <div>{{ item | emptify }}</div>
        </span>
        <span v-else>{{ item | emptify }}</span>
      </v-list-item-content>
    </v-list-item>
    <!-- <edit-popup-review-lock ref="editPopupReviewLock" @updated="handleUpdate" /> -->
  </div>
</template>

<script>
// import EditPopupReviewLock from "./EditPopupReviewLock";
import { mapGetters } from "vuex";
import { filters, trimZero } from "@/utils/filters";
export default {
  name: "",
  props: {
    items: {
      type: Array,
      default: () => [],
    },
    edit: {
      type: Boolean,
      default: true,
    },
    garmentId: {
      type: Number,
      default: 0,
    },
    garment: {
      type: Object,
      default: null,
    },
    isSecond: {
      type: Boolean,
      default: false,
    },
    isFabricFields: {
      type: Boolean,
      default: false,
    },
    fabric: {
      type: Object,
      default: () => {},
    },
    fabric2: {
      type: Object,
      default: () => {},
    },
  },
  components: {
    // EditPopupReviewLock
  },
  filters,
  data() {
    return {
      fabricSourceName: "",
    };
  },
  mounted() {
    if (this.isFabricFields) {
      this.updateFabricInfo();
      this.$forceUpdate();
    }
  },
  beforeUpdate() {
    this.updateFabricInfo();
  },
  computed: {
    ...mapGetters(["isPOEnabled"]),
    hasSaleType() {
      return (
        this.garment.form.manufacturer.name == "Hickey Freeman" ||
        this.garment.form.manufacturer.name == "Hickey Freeman (Preloaded)"
      );
    },
    filteredItems() {
      if (this.isFabricFields) {
        let items = [...this.items];
        // in case of manufacturer supplier only
        // if (this.garment.option == 1) {
        //   const sourceField = items.find(
        //     (el) =>
        //       el.type === "BOOKEND_DESIGN_TOP" &&
        //       el.name == "source" &&
        //       el.header.includes("fabric")
        //   );
        //   if (sourceField) {
        //     sourceField.selectedItem = "Manufacturer";
        //   }
        // }
        if (
          !this.garment.hasCMTFabrics &&
          (!this.garment.hasManufacturerFabrics ||
            this.garment.hasOwnFabric == 1)
        ) {
          items = items.filter((el) => {
            return !(
              el.type === "BOOKEND_DESIGN_TOP" &&
              el.name == "source" &&
              el.header.includes("fabric")
            );
          });
        } else if (this.garment.hasManufacturerFabrics) {
          if (this.garment.hasOwnFabric == 1) {
            const sourceField = items.find(
              (el) =>
                el.type === "BOOKEND_DESIGN_TOP" &&
                el.name == "source" &&
                el.header.includes("fabric")
            );
            if (
              sourceField &&
              ((this.garment.isStockFabric && this.garment.fabric_source_id) ||
                (this.garment.isStockFabric2 && this.garment.fabric_source_id2))
            ) {
              sourceField.selectedItem = "Manufacturer";
            }
          }
        }
        if (!this.hasCollectionField) {
          items = items.filter((el) => {
            return !(
              el.type === "BOOKEND_DESIGN_TOP" &&
              el.name == "collection" &&
              el.header.includes("fabric")
            );
          });
        }
        if (!this.hasDescriptionField) {
          items = items.filter((el) => {
            return !(
              el.type === "BOOKEND_DESIGN_TOP" &&
              el.name == "description" &&
              el.header.includes("fabric")
            );
          });
        }
        if (!this.hasCompositionField) {
          items = items.filter((el) => {
            return !(
              el.type === "BOOKEND_DESIGN_TOP" &&
              el.name == "composition" &&
              el.header.includes("fabric")
            );
          });
        }
        if (!this.hasLengthField) {
          items = items.filter((el) => {
            return !(
              el.type === "BOOKEND_DESIGN_TOP" &&
              el.name == "fabric length" &&
              el.header.includes("fabric")
            );
          });
        }
        return items;
      }
      if (!this.hasSaleType) {
        return this.items;
      }
      let items = [...this.items];
      items.push({
        name: "Order Type",
        selectedItem: this.garment.orderType,
      });
      items.push({
        name: "Sale Type",
        selectedItem: this.garment.saleType,
      });
      return items;
    },
    hasCollectionField() {
      const fabricFieldOption = this.garment.fabricFieldOption;
      if (!fabricFieldOption) {
        return false;
      }
      return fabricFieldOption && fabricFieldOption.fabCollection;
    },
    hasDescriptionField() {
      const fabricFieldOption = this.garment.fabricFieldOption;
      if (!fabricFieldOption) {
        return true;
      }
      return fabricFieldOption && fabricFieldOption.fabDesc;
    },
    hasCompositionField() {
      const fabricFieldOption = this.garment.fabricFieldOption;
      if (!fabricFieldOption) {
        return false;
      }
      return fabricFieldOption && fabricFieldOption.fabComposition;
    },
    hasLengthField() {
      const fabricFieldOption = this.garment.fabricFieldOption;
      if (!fabricFieldOption) {
        return true;
      }
      return fabricFieldOption && fabricFieldOption.fabLength;
    },
  },
  methods: {
    updateFabricInfo() {
      if (this.garment) {
        if (this.isSecond) {
          this.items[0].selectedItem = this.garment.fabric_source2;
          this.items[1].selectedItem = this.garment.fabric_collection2;
          this.items[2].selectedItem = this.garment.fabric_number2;
          this.items[3].selectedItem = this.garment.fabric_description2;
          this.items[4].selectedItem = this.garment.fabric_composition2;
          this.items[5].selectedItem = this.garment.fabric_length2;
        } else {
          const fs = this.items.find((item) => item.name == "source");
          if (fs) {
            fs.selectedItem = this.garment.fabric_source;
          }
        }
      }
      const item = this.items.find((el) => el.name === "fabric length");
      const selectedItem = item ? item.selectedItem : "";
      if (
        selectedItem &&
        (selectedItem[selectedItem.length - 1] === "y" ||
          selectedItem[selectedItem.length - 1] === "m")
      ) {
        return;
      }
      if (this.isPOEnabled && this.isFabricFields && item) {
        if (
          !this.isSecond &&
          this.fabric &&
          !this.fabric.isStockFabric &&
          this.fabric.fabric_unit != this.fabric.fabric_target_unit
        ) {
          if (!this.fabric.fabric_unit) {
            item.selectedItem = item.selectedItem * 0.9144;
          } else {
            item.selectedItem = item.selectedItem * 1.09361;
          }
        }
        if (
          this.isSecond &&
          this.fabric2 &&
          !this.fabric2.isStockFabric &&
          this.fabric2.fabric_unit != this.fabric2.fabric_target_unit
        ) {
          if (!this.fabric2.fabric_unit) {
            item.selectedItem = item.selectedItem * 0.9144;
          } else {
            item.selectedItem = item.selectedItem * 1.09361;
          }
        }
        item.selectedItem = +item.selectedItem;
        if (isNaN(item.selectedItem)) {
          item.selectedItem = 0;
        }
        const unit = this.isSecond
          ? this.fabric2.fabric_unit
          : this.fabric.fabric_unit;
        const targetUnit = this.isSecond
          ? this.fabric2.fabric_target_unit
          : this.fabric.fabric_target_unit;
        const isStockFabric = this.isSecond
          ? this.fabric2.isStockFabric
          : this.fabric.isStockFabric;
        if (isStockFabric) {
          if (unit) {
            item.selectedItem = `${trimZero(item.selectedItem.toFixed(1))} m`;
          } else {
            item.selectedItem = `${trimZero(item.selectedItem.toFixed(3))} y`;
          }
        } else {
          if (targetUnit) {
            item.selectedItem = `${trimZero(item.selectedItem.toFixed(1))} m`;
          } else {
            item.selectedItem = `${trimZero(item.selectedItem.toFixed(3))} y`;
          }
        }
      } else if (item) {
        item.selectedItem = trimZero(item.selectedItem || "");
      }
    },
    selectText(element) {
      var range;
      if (document.selection) {
        range = document.body.createTextRange();
        range.moveToElementText(element);
        range.select();
      } else if (window.getSelection) {
        range = document.createRange();
        range.selectNode(element);
        window.getSelection().removeAllRanges();
        window.getSelection().addRange(range);
      }
    },
    copyVal(val) {
      const tempInput = document.createElement("input");
      tempInput.value = val;
      document.body.appendChild(tempInput);
      this.selectText(tempInput);
      try {
        const status = document.execCommand("copy");
        if (status) {
          const obj = {
            message: "Copied",
          };
          this.$root.openSnackbar(obj);
        }
      } catch (err) {
        const obj = {
          message: "Unable to Copy",
        };
        this.$root.openSnackbar(obj);
      }
      document.body.removeChild(tempInput);
    },
    // editItem(item) {
    //   this.$refs.editPopupReviewLock.open(item);
    // },
    // handleUpdate() {
    //   this.$emit("update");
    // }
  },
};
</script>
<style lang="scss" scoped src="../../../scss/pdfgen.scss"></style>
<style lang="scss" scoped>
.edit:hover {
  cursor: pointer;
}
</style>
