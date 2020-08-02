<template>
  <v-row no-gutters class="px-5 pt-6 d-block">
    <v-col>
      <v-list>
        <v-list-item class="px-2">
          <v-list-item-content>
            <v-list-item-title class="text-h5 text-uppercase">
              {{ garmentType }}
            </v-list-item-title>
          </v-list-item-content>
        </v-list-item>
        <v-row no-gutters>
          <v-col
            cols="6"
            class="px-2"
            v-for="(item, index) in childField"
            :key="index"
          >
            <v-list-item
              class="d-block px-1"
              :class="{ 'red lighten-5': !item.selectedItem }"
            >
              <div class="d-flex">
                <v-list-item-content class="text-h6 grey--text">
                  <v-list-item-title>{{ item.name }}</v-list-item-title>
                </v-list-item-content>

                <v-list-item-content class="text-capitalize grey--text">
                  <!-- <v-list-item-title>{{item | isSelectedItem}}</v-list-item-title> -->
                  <v-list-item-title>{{ item.selectedItem }}</v-list-item-title>
                </v-list-item-content>

                <v-list-item-action v-if="edit" @click="editItem(item)">
                  <v-icon class="edit">mdi-pencil</v-icon>
                </v-list-item-action>
              </div>
              <v-divider></v-divider>
            </v-list-item>
          </v-col>
        </v-row>
      </v-list>
    </v-col>
    <!-- <v-col>
      <v-list-item-content class="text-h6 px-3">
        <v-list-item-title>
          Notes
          <v-icon>mdi-pencil</v-icon>
        </v-list-item-title>
      </v-list-item-content>
      <v-list-item-content class="pl-3 pt-0">
        <p>
          Lorem ipsum dolor sit amet consectetur adipisicing elit.
          Temporibus hic corporis quidem suscipit, ut provident,
          totam nulla culpa, nemo sunt harum cumque aperiam perspiciatis
          eos asperiores. Explicabo rem libero dolore!
        </p>
      </v-list-item-content>
    </v-col>-->
    <edit-popup-review-lock ref="editPopupReviewLock" @updated="handleUpdate" />
  </v-row>
</template>

<script>
import EditPopupReviewLock from "./EditPopupReviewLock";
import { filters } from "@/utils/utils";
export default {
  name: "",
  props: {
    childField: {
      type: Array,
      default: () => []
    },
    garmentType: {
      type: String,
      default: ""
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
