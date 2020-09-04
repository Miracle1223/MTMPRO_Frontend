<template>
  <div>
    <v-row>
      <v-col class="py-0">
        <!--Highlight Red-->
        <v-list-item
          class="d-block px-3 mx-4"
          v-for="(item, index) in items"
          :key="index"
          :class="{ highlighter: !item.selectedItem }"
        >
          <div class="d-flex">
            <!--Field Name-->
            <v-list-item-content
              class="text-capitalize text-h6 grey--text text--darken-3"
            >
              <v-list-item-title>{{ item.name }}</v-list-item-title>
            </v-list-item-content>

            <!--Field Value-->
            <v-list-item-content
              class="form-value text-capitalize grey--text text--darken-3"
            >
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
        </v-list-item>
      </v-col>
    </v-row>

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
<style lang="scss" scoped src="../../../scss/formreview.scss"></style>
<style lang="scss" scoped>
.edit:hover {
  cursor: pointer;
}
</style>
