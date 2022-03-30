<template>
  <v-dialog v-model="dialog" persistent :activator="activator" max-width="800">
    <v-card>
      <v-card-title class="headline">Select Fabric Source</v-card-title>
      <v-card-text>
        <v-form ref="form" autocomplete="off" v-model="valid" lazy-validation>
          <v-select
            :items="fabricSources"
            item-text="name"
            item-value="id"
            label="Select fabric source"
            v-model="fabricSourceId"
            outlined
            dense
          >
          </v-select>
        </v-form>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn
            depressed
            @click="
              resetForm();
              dialog = false;
            "
          >
            Cancel
          </v-btn>
          <v-btn
            color="primary"
            @click="selectFabricSource()"
            :loading="savingFabricSource"
          >
            Save
          </v-btn>
        </v-card-actions>
      </v-card-text>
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
      this.fabricSources = [];
      this.$refs.form.reset();
    },
    async selectFabricSource() {
      const vm = this;
      if (vm.$refs.form.validate() && this.fabricSourceId) {
        const payload = {
          storeId: this.storeId,
          fabricSourceId: this.fabricSourceId,
        };
        try {
          const resp = await vm.$http.post(`/fabric-sources/select`, payload);
          if (resp.data == "failed") {
            const obj = {
              message: "Cannot select fabric source",
              color: "error",
            };
            vm.$root.openSnackbar(obj);
            return;
          }
          const obj = {
            message: "Fabric source selected!",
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
  },
};
</script>
<style scoped lang="scss"></style>
