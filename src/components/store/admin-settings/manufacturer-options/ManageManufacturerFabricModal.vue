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
      <v-card-text class="pt-0">
        <v-form ref="form" autocomplete="off" v-model="valid" lazy-validation>
          <v-autocomplete
            :items="fabricSources"
            item-text="name"
            item-value="id"
            label="Select fabric supplier"
            v-model="fabricSourceId"
            outlined
            @keydown.enter.prevent="handleEnter"
            ref="fabricSourceInput"
          >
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
    manuId: {
      type: Number,
      default: 0,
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
        };
        try {
          this.savingFabricSource = true;
          const resp = await vm.$http.post(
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
