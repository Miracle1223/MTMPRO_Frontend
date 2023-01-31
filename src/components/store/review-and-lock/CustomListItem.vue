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
        <span v-if="item && item.inputType === 'DATE'">
          {{ item.selectedItem | twoformatyear }}
        </span>
        <span v-else> {{ item | emptify }} </span>
      </v-list-item-content>
      <!-- <v-list-item-action
            v-if="item.selectedItem || item.name === 'priority'"
          >
            <v-icon class="copy-ico grey--text">mdi-content-copy</v-icon>
            @click.prevent="copyVal(item.selectedItem)"
          </v-list-item-action> -->
      <!-- <v-list-item-action v-if="edit" @click="editItem(item)">
            <v-icon class="edit">mdi-pencil</v-icon>
          </v-list-item-action> -->
    </v-list-item>
    <!-- <edit-popup-review-lock ref="editPopupReviewLock" @updated="handleUpdate" /> -->
  </div>
</template>

<script>
// import EditPopupReviewLock from "./EditPopupReviewLock";
import { filters } from "@/utils/utils";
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
    this.updateFabricInfo();
    this.$forceUpdate();
  },
  beforeUpdate() {
    this.updateFabricInfo();
  },
  computed: {
    hasSaleType() {
      return (
        this.garment.form.manufacturer.name == "Hickey Freeman" ||
        this.garment.form.manufacturer.name == "Hickey Freeman (Preloaded)"
      );
    },
    filteredItems() {
      if (!this.hasSaleType || this.isFabricFields) {
        return this.items;
      }
      const items = [...this.items];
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
  },
  methods: {
    updateFabricInfo() {
      if (this.garment) {
        if (this.isSecond) {
          this.items[0].selectedItem = this.garment.fabric_source2;
          this.items[1].selectedItem = this.garment.fabric_number2;
          this.items[2].selectedItem = this.garment.fabric_description2;
          this.items[3].selectedItem = this.garment.fabric_length2;
        } else {
          const fs = this.items.find((item) => item.name == "source");
          if (fs) {
            fs.selectedItem = this.garment.fabric_source;
          }
        }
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
