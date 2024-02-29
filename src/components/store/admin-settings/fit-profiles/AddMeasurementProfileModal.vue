<template>
  <v-dialog
    v-model="dialog"
    persistent
    :activator="activator"
    max-width="700"
    @keydown.enter="selectFabricSource(true)"
  >
    <v-card>
      <v-card-title>Add Profile Name</v-card-title>
      <v-card-text class="pt-0">
        <v-form ref="form" autocomplete="off" v-model="valid" lazy-validation>
          <v-row class="px-3">
            <v-autocomplete
              class="mr-5"
              :items="fabricSources"
              item-text="name"
              item-value="id"
              label="Select Manufacturer"
              v-model="fabricSourceId"
              outlined
              @keydown.enter.prevent="handleEnter"
              ref="fabricSourceInput"
            />
            <v-autocomplete
              :items="fabricSources"
              item-text="name"
              item-value="id"
              label="Select Garment"
              v-model="fabricSourceId"
              outlined
              @keydown.enter.prevent="handleEnter"
              ref="fabricSourceInput"
            />
          </v-row>
          <v-row class="px-3">
            <v-text-field
              outlined
              label="Profile Name"
              hide-details
              class="mb-3"
            />
          </v-row>
        </v-form>
      </v-card-text>
      <v-card-actions class="pt-0">
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          depressed
          @click="selectFabricSource()"
          :loading="savingFabricSource"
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

export default {
  props: {
    activator: String,
    selectedStores: {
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
      unit: 0,
    };
  },
  computed: {
    ...mapGetters(["storeId"]),
  },
  methods: {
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
      this.unit = 0;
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
        const payload = {
          storeId: this.storeId,
          fabricSourceId: this.fabricSourceId,
          unit: this.unit,
        };
        try {
          this.savingFabricSource = true;
          const resp = await vm.$http.post(`/fabric-sources/select`, payload);
          if (resp.data == "failed") {
            const obj = {
              message: "Cannot select supplier",
              color: "error",
            };
            vm.$root.openSnackbar(obj);
            return;
          }
          const obj = {
            message: "Fabric supplier added",
            color: "success",
          };
          vm.$root.openSnackbar(obj);
          vm.resetForm();
          this.$emit("selected");
          vm.dialog = false;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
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
