<template>
  <div>
    <v-card-title class="form-subheading">
      {{ garmentType }}
    </v-card-title>
    <v-list>
      <v-row no-gutters>
        <v-col
          class="col-12 col-md-6 col-sm-6"
          v-for="(cf, key) in columns"
          :key="key"
        >
          <v-card-text class="pt-0">
            <div v-for="(item, index) in cf" :key="index">
              <v-list-item
                class="d-block"
                :class="{ highlighter: !item.selectedItem }"
              >
                <!--Fields-->
                <div class="d-flex">
                  <!--Field Name-->
                  <v-list-item-content class="field-name">
                    <v-list-item-title>{{ item.name }}</v-list-item-title>
                  </v-list-item-content>

                  <!--Field Value-->
                  <v-list-item-content class="field-value">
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
          </v-card-text>
        </v-col>
      </v-row>
    </v-list>

    <edit-popup-review-lock ref="editPopupReviewLock" @updated="handleUpdate" />
  </div>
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
.col {
  flex-grow: 1;
  display: flex;
  flex-direction: column;
}
.edit:hover {
  cursor: pointer;
}
</style>
