<template>
  <v-dialog v-model="dialog" persistent :activator="activator" max-width="350">
    <v-card>
      <v-card-title>Add Section</v-card-title>
      <v-card-text class="pt-0">
        <v-form ref="form" autocomplete="off" v-model="valid" lazy-validation>
          <div>
            <v-text-field
              autofocus
              hide-details
              placeholder="Section Name"
              v-model="name"
              @keydown.enter.prevent="handleEnter"
              class="pt-0 mt-0"
            ></v-text-field>
          </div>
        </v-form>
      </v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          depressed
          :disabled="!name"
          @click="createSection()"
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
    formId: Number,
  },
  data() {
    return {
      dialog: false,
      valid: false,
      savingName: false,
      name: "",
    };
  },
  computed: {
    ...mapGetters(["storeId"]),
  },
  methods: {
    open() {
      this.dialog = true;
      this.resetForm();
    },
    resetForm() {
      this.savingName = false;
      this.name = "";
    },
    async createSection() {
      const vm = this;
      const payload = {
        name: vm.name,
      };
      try {
        vm.savingName = true;
        const resp = await vm.$http.post(
          `/forms/measurement-toggle/${vm.formId}`,
          payload
        );
        if (resp.data == "failed") {
          const obj = {
            message: "Cannot create section",
            color: "error",
          };
          vm.$root.openSnackbar(obj);
          return;
        }
        const obj = {
          message: "Section created!",
          color: "success",
        };
        vm.$root.openSnackbar(obj);
        vm.resetForm();
        vm.$emit("update-section", resp.data);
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
    handleEnter() {
      // this.createTag();
    },
  },
};
</script>
<style scoped lang="scss"></style>
