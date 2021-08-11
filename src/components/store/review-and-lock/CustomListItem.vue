<template>
  <div>
    <v-list class="w-100">
      <!--Highlight Red-->
      <v-list-item
        class="d-block"
        v-for="(item, index) in items"
        :key="index"
        :class="{ highlighter: !item.selectedItem && item.name !== 'priority' }"
        v-on="
          item.selectedItem ? { click: () => copyVal(item.selectedItem) } : {}
        "
      >
        <div class="d-flex">
          <!--Field Name-->
          <v-list-item-content class="field-name">
            <v-list-item-title>{{ item.name | updateName }}</v-list-item-title>
          </v-list-item-content>

          <!--Field Value-->
          <v-list-item-content class="field-value">
            <v-list-item-title>
              <span v-if="item && item.inputType === 'DATE'">
                {{ item.selectedItem | twoformatyear }}
              </span>
              <span v-else> {{ item | emptify }} </span>
            </v-list-item-title>
          </v-list-item-content>
          <v-list-item-action
            v-if="item.selectedItem || item.name === 'priority'"
          >
            <v-icon class="copy-ico grey--text">mdi-content-copy</v-icon>
            <!-- @click.prevent="copyVal(item.selectedItem)" -->
          </v-list-item-action>
          <!-- <v-list-item-action v-if="edit" @click="editItem(item)">
            <v-icon class="edit">mdi-pencil</v-icon>
          </v-list-item-action> -->
        </div>
      </v-list-item>
    </v-list>
    <edit-popup-review-lock ref="editPopupReviewLock" @updated="handleUpdate" />
  </div>
</template>

<script>
import EditPopupReviewLock from "./EditPopupReviewLock";
import { filters } from "@/utils/utils";
export default {
  name: "",
  props: {
    items: {
      type: Array,
      default: () => []
    },
    edit: {
      type: Boolean,
      default: true
    }
  },
  components: {
    EditPopupReviewLock
  },
  filters,
  methods: {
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
            message: "Copied"
          };
          this.$root.openSnackbar(obj);
        }
      } catch (err) {
        const obj = {
          message: "Unable to Copy"
        };
        this.$root.openSnackbar(obj);
      }
      document.body.removeChild(tempInput);
    },
    editItem(item) {
      this.$refs.editPopupReviewLock.open(item);
    },
    handleUpdate() {
      this.$emit("update");
    }
  }
};
</script>
<style lang="scss" scoped src="../../../scss/formreview.scss"></style>
<style lang="scss" scoped>
.edit:hover {
  cursor: pointer;
}
</style>
