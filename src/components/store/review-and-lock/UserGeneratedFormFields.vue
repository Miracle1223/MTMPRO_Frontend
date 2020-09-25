<template>
  <v-row class="d-block">
    <v-col>
      <!--Garment Type Heading-->
      <div class="pl-7 form-subheading">{{ garmentType }}</div>
      <v-list>
        <!--Fields-->
        <v-row>
          <v-col
            class="pa-0 d-inline-block"
            v-for="(cf, index) in splittedcf"
            :key="index"
          >
            <v-col
              class="py-0"
              :cols="childField.length >= 3 ? 12 : 6"
              v-for="(item, index) in cf"
              :key="index"
            >
              <!--Highlight Red-->
              <v-list-item
                class="d-block px-3 mx-4"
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
            </v-col>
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
import chunk from "chunk";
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
  computed: {
    splittedcf() {
      return chunk(this.childField, 3);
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
.edit:hover {
  cursor: pointer;
}
</style>
