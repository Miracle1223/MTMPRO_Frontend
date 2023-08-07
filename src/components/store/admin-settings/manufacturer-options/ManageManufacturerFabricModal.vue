<template>
  <v-dialog
    v-model="dialog"
    persistent
    :activator="activator"
    max-width="400"
    @keydown.enter="selectFabricSource(true)"
  >
    <v-card>
      <v-card-title>Add Fabric Supplier</v-card-title>
      <v-card-text class="py-2">
        <v-form ref="form" autocomplete="off" v-model="valid" lazy-validation>
          <v-autocomplete
            :items="sortedArray"
            item-text="name"
            item-value="id"
            label="Select fabric supplier"
            v-model="fabricSourceId"
            outlined
            @keydown.enter.prevent="handleEnter"
            :search-input.sync="searchInput"
            prepend-inner-icon="mdi-magnify"
            :hide-no-data="!searchInput"
            append-icon=""
            ref="fabricSourceInput"
            :rules="[
              () =>
                !fabricSourceAlreadyExisting ||
                'This manufacturer already has all forms loaded',
            ]"
          >
            <template v-slot:no-data>
              <v-list dense class="py-0">
                <v-list-item>
                  <v-list-item-content>
                    <v-list-item-title
                      style="display: flex; align-items: center; gap: 16px"
                    >
                      <span>Fabric source not found</span>
                      <span class="float-right">
                        <a
                          href="#"
                          @click="
                            openSupportSite('https://support.mtmpro.com/26')
                          "
                          >Request to add a fabric source</a
                        >
                        <v-icon size="16" color="grey" class="ml-1"
                          >mdi-open-in-new</v-icon
                        >
                      </span>
                    </v-list-item-title>
                  </v-list-item-content>
                </v-list-item>
              </v-list>
            </template>
          </v-autocomplete>
        </v-form>
      </v-card-text>
      <v-card-actions class="pt-0">
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          depressed
          @click="selectFabricSource()"
          :loading="savingFabricSource"
          :disabled="hasError || fabricSourceAlreadyExisting"
        >
          Save
        </v-btn>
        <v-btn
          text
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
import { openSupportSite } from "@/utils/supportSite.js";

export default {
  props: {
    activator: String,
    manuId: {
      type: Number,
      default: 0,
    },
    existingFabrics: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      dialog: false,
      fabricSources: null,
      savingFabricSource: false,
      valid: false,
      fabricSourceId: 0,
      searchInput: "",
    };
  },
  computed: {
    ...mapGetters(["storeId"]),
    hasError() {
      return !this.fabricSourceId;
    },
    sortedArray() {
      function compare(a, b) {
        if (a.name < b.name) return -1;
        if (a.name > b.name) return 1;
        return 0;
      }
      let searchResult = [];
      if (this.searchInput) {
        searchResult = this.fabricSources.filter((f) =>
          f.name.toLowerCase().includes(this.searchInput.toLowerCase())
        );
      }
      return searchResult.slice(0, 4).sort(compare);
    },
    fabricSourceAlreadyExisting() {
      return (
        this.fabricSourceId &&
        this.existingFabrics.some(
          (el) => el.fabricSource.id == this.fabricSourceId
        )
      );
    },
  },
  methods: {
    openSupportSite,
    open() {
      this.dialog = true;

      this.fetchFabricSources();
    },
    async fetchFabricSources() {
      try {
        const resp = await this.$http.get(
          `/fabric-sources/store/${this.storeId}`
        );
        resp.data.sort((fs1, fs2) => {
          if (fs1.name < fs2.name) {
            return -1;
          } else if (fs1.name > fs2.name) {
            return 1;
          }
          return 0;
        });
        this.fabricSources = resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
    },
    resetForm() {
      this.savingFabricSource = false;
      this.fabricSources = [];
      this.fabricSourceId = 0;
      this.searchInput = "";
    },
    async selectFabricSource(enterKey = false) {
      if (
        enterKey &&
        this.$refs.fabricSourceInput.$el.contains(window.document.activeElement)
      ) {
        return;
      }
      const vm = this;
      if (vm.$refs.form.validate() && this.fabricSourceId) {
        try {
          vm.savingFabricSource = true;
          await vm.$http.post(
            `/manufacturers/fabrics/${vm.storeId}/${vm.manuId}/${vm.fabricSourceId}`
          );
          const obj = {
            message: "Fabric supplier added",
            color: "success",
          };
          vm.$root.openSnackbar(obj);
          vm.resetForm();
          vm.$emit("updated");
          vm.dialog = false;
        } catch (error) {
          const obj = {
            message: "Already existing fabric source",
            color: "error",
          };
          vm.$root.openSnackbar(obj);
        }

        vm.savingFabricSource = false;
      }
    },
    handleEnter() {},
  },
};
</script>
<style scoped lang="scss"></style>
