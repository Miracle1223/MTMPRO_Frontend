<template>
  <v-dialog v-model="dialog" persistent :activator="activator" max-width="400">
    <v-card>
      <v-card-title>Name Filter</v-card-title>
      <v-card-text class="pt-0">
        <v-form ref="form" autocomplete="off" v-model="valid" lazy-validation>
          <div>
            <v-text-field
              autofocus
              hide-details
              placeholder="Name"
              v-model="name"
              required
            ></v-text-field>
          </div>
        </v-form>
      </v-card-text>
      <v-card-actions class="pt-0">
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          depressed
          :loading="addingFilter"
          :disabled="!name"
          @click="addFilter()"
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
  },
  data() {
    return {
      dialog: false,
      valid: false,
      addingFilter: false,
      name: "",
    };
  },
  computed: {
    ...mapGetters(["storeId"]),
  },
  methods: {
    open() {
      this.resetForm();
      this.dialog = true;
    },
    resetForm() {
      this.addingFilter = false;
      this.name = "";
    },
    async addFilter() {
      const vm = this;
      try {
        vm.addingFilter = true;
        const resp = await vm.$http.post(
          `/garment/add-filter/${vm.fabricPOId}`,
          {
            name: this.name,
          }
        );
        if (resp.data == "failed") {
          const obj = {
            message: "Cannot update name.",
            color: "error",
          };
          vm.$root.openSnackbar(obj);
          return;
        }
        const obj = {
          message: "name updated!",
          color: "success",
        };
        vm.addingFilter = false;
        vm.$root.openSnackbar(obj);
        vm.dialog = false;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
  },
};
</script>
<style scoped lang="scss"></style>
