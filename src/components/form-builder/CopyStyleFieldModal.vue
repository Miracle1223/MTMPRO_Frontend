<template>
  <v-dialog v-model="dialog" persistent :activator="activator" max-width="400">
    <v-card>
      <v-card-title class="title">Copy Style Fields</v-card-title>
      <v-card-text class="pt-2">
        <!-- <v-list dense>
          <v-list-item selectable v-for="template in templates" :key="template.index"
          >
        {{ template.name }}
        </v-list-item>
        </v-list> -->
        <v-form ref="form" autocomplete="off">
          <!-- Source -->
          <v-select
            outlined
            class="text-capitalize mb-n2"
            placeholder="Source"
            item-text="name"
            item-value="content"
            :items="templates"
            v-model="curTemplate"
            required
            :menu-props="{ offsetY: true }"
          >
          </v-select>
          <!-- Store -->
          <v-autocomplete
            label="Account"
            :items="stores"
            item-text="showName"
            item-value="id"
            v-model="curStore"
            hide-details
            dense
            clearable
            tabindex="1"
            class="mb-4"
          >
            <template v-slot:no-data>
              <v-list-item>
                <v-list-item-title>No Stores</v-list-item-title>
              </v-list-item>
            </template>
          </v-autocomplete>
          <!-- Manufacturer -->
          <v-autocomplete
            label="Manufacturer"
            :items="stores"
            item-text="showName"
            item-value="id"
            v-model="curStore"
            hide-details
            dense
            clearable
            tabindex="1"
            class="mb-4"
          >
            <template v-slot:no-data>
              <v-list-item>
                <v-list-item-title>No Manufacturers</v-list-item-title>
              </v-list-item>
            </template>
          </v-autocomplete>
          <!-- Garment -->
          <v-autocomplete
            label="Garment"
            :items="stores"
            item-text="showName"
            item-value="id"
            v-model="curStore"
            hide-details
            dense
            clearable
            tabindex="1"
            class="mb-4"
          >
            <template v-slot:no-data>
              <v-list-item>
                <v-list-item-title>No Garments</v-list-item-title>
              </v-list-item>
            </template>
          </v-autocomplete>
        </v-form>
      </v-card-text>
      <v-card-actions class="pt-0">
        <v-spacer></v-spacer>
        <v-btn color="primary" depressed @click="selectTemplate()">
          Apply
        </v-btn>
        <v-btn
          depressed
          @click="
            resetForm();
            dialog = false;
          "
        >
          Cancel
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
import { mapGetters } from "vuex";
import _ from "lodash";

export default {
  props: {
    activator: String,
  },
  data() {
    return {
      dialog: false,
      templates: [],
      curTemplate: null,
      stores: [],
      curStore: null,
    };
  },
  computed: {
    ...mapGetters(["storeId"]),
  },
  methods: {
    open() {
      this.dialog = true;
      this.resetForm();
      this.fetchTemplates();
      this.$refs.form && this.$refs.form.reset();
    },
    resetForm() {
      this.templates = [];
      this.curTemplate = null;
    },
    async fetchTemplates() {
      const vm = this;
      try {
        const resp = await vm.$http.get(`/field/template/${vm.storeId}`);
        vm.templates = resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    selectTemplate() {
      this.$emit("load-template", this.curTemplate);
      this.dialog = false;
    },
  },
};
</script>
<style scoped lang="scss"></style>
