<template>
  <v-row class="d-block">
    <v-col>
      <!--Garment Type Heading-->
      <div class="pl-7 form-subheading">{{ garmentType }}</div>
      <v-list>
        <!--Fields-->
        <div class="container">
          <div class="col pl-0" v-for="(cf, key) in columns" :key="key">
            <div class="py-0" v-for="(item, index) in cf" :key="index">
              <!--Highlight Red-->
              <v-list-item
                class="d-block px-3"
                :class="{ highlighter: !item.selectedItem }"
              >
                <!--Fields-->
                <div class="d-flex">
                  <!--Field Name-->
                  <v-list-item-content
                    class="text-h6 grey--text text--darken-3"
                  >
                    <v-list-item-title>{{ item.name }}</v-list-item-title>
                  </v-list-item-content>

                  <!--Field Value-->
                  <v-list-item-content
                    class="form-value text-capitalize grey--text text--darken-3"
                  >
                    <v-list-item-title
                      v-html="item.selectedItem"
                    ></v-list-item-title>
                  </v-list-item-content>

                  <!--Edit Icon-->
                  <v-list-item-action v-if="edit" @click="editItem(item)">
                    <v-icon class="edit">mdi-pencil</v-icon>
                  </v-list-item-action>
                </div>

                <!--              <v-divider></v-divider>-->
              </v-list-item>
            </div>
          </div>
        </div>
      </v-list>
    </v-col>
    <edit-popup-review-lock ref="editPopupReviewLock" @updated="handleUpdate" />
  </v-row>
</template>

<script>
import EditPopupReviewLock from "./EditPopupReviewLock";
import chunk from "chunk";
import { filters } from "@/utils/utils";
export default {
  data: function() {
    return {
      cols: 2
    };
  },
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
  computed: {
    columns() {
      let columns = [];
      let mid = Math.ceil(this.childField.length / this.cols);
      for (let col = 0; col < this.cols; col++) {
        columns.push(this.childField.slice(col * mid, col * mid + mid));
      }
      return columns;
    }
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
.container {
  display: flex;
}
.col {
  flex-grow: 1;
  display: flex;
  flex-direction: column;
}
.edit:hover {
  cursor: pointer;
}
</style>
