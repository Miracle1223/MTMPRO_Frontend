<template>
  <v-dialog v-model="dialog" persistent :activator="activator" max-width="400">
    <v-card>
      <v-card-title>{{ item ? "Update" : "Add" }} Fabric Supplier</v-card-title>
      <v-card-text class="pt-0">
        <v-form ref="form" autocomplete="off" v-model="valid" lazy-validation>
          <div>
            <v-text-field
              autofocus
              hide-details
              dense
              outlined
              placeholder="Fabric Supplier Name"
              v-model="name"
              @keyup="lowercase"
              @keydown.enter.prevent="handleEnter"
            ></v-text-field>
          </div>
        </v-form>
      </v-card-text>
      <v-card-actions class="pt-0">
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          depressed
          @click="item ? updateFabricSource() : addFabricSource()"
          :loading="savingName"
        >
          Save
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
      valid: false,
      savingName: false,
      name: "",
      item: null,
    };
  },
  computed: {
    ...mapGetters(["storeId"]),
  },
  methods: {
    open(item) {
      this.dialog = true;
      this.resetForm();
      this.item = item;
      this.name = this.item.name;
    },
    resetForm() {
      this.item = null;
      this.savingName = false;
      this.name = "";
    },
    async addFabricSource() {
      const vm = this;
      if (!vm.name) {
        return;
      }
      try {
        vm.savingName = true;
        await vm.$http.post(
          `/manufacturers/fabrics/${vm.storeId}/${vm.manuId}`,
          { name: vm.name }
        );
        const obj = {
          message: "Fabric source created!",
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

      vm.savingName = false;
    },
    async updateFabricSource() {
      const vm = this;
      if (!vm.name || !vm.item) {
        return;
      }
      try {
        vm.savingName = true;
        await vm.$http.put(`/manufacturers/fabrics/${vm.item.id}`, {
          name: vm.name,
        });
        const obj = {
          message: "Fabric source updated!",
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

      vm.savingName = false;
    },
    lowercase() {
      this.name = this.name.toLowerCase();
    },
    handleEnter() {
      this.addFabricSource();
    },
  },
};
</script>
<style scoped lang="scss"></style>
