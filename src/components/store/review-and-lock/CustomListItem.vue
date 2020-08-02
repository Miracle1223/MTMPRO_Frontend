<template>
  <div>
    <v-list-item
      class="d-block px-2"
      v-for="(item, index) in items"
      :key="index"
    >
      <div class="d-flex px-1" :class="{ 'red lighten-5': !item.selectedItem }">
        <v-list-item-content class="text-capitalize text-h6 grey--text">
          <v-list-item-title>{{ item.name }}</v-list-item-title>
        </v-list-item-content>

        <v-list-item-content class="text-capitalize grey--text">
          <v-list-item-title>
            <span v-if="item && item.inputType === 'DATE'">
              {{ item.selectedItem | filteredDate }}
            </span>
            <span v-else> {{ item.selectedItem | emptify }} </span>
          </v-list-item-title>
        </v-list-item-content>

        <v-list-item-action v-if="edit" @click="editItem(item)">
          <v-icon class="edit">mdi-pencil</v-icon>
        </v-list-item-action>
        <!-- <v-list-item-action v-else></v-list-item-action> -->
      </div>
      <v-divider></v-divider>
    </v-list-item>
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
    editItem(item) {
      this.$refs.editPopupReviewLock.open(item);
    },
    handleUpdate() {
      this.$emit("update");
    }
  }
};
</script>

<style lang="scss" scoped>
.edit:hover {
  cursor: pointer;
}
</style>
