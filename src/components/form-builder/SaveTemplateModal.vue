<template>
  <v-dialog v-model="dialog" persistent :activator="activator" max-width="400">
    <v-card>
      <v-card-title>Save As Template</v-card-title>
      <v-card-text class="pt-0">
        <v-form ref="form" autocomplete="off" v-model="valid" lazy-validation>
          <v-text-field
            @keydown.enter.prevent
            v-model="name"
            label="Template name"
            color="primary"
            hide-details
            tabindex="2"
            required
            outlined
            :rules="[rules.required]"
          ></v-text-field>
        </v-form>
      </v-card-text>
      <v-card-actions class="pt-0">
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          depressed
          @click="updateName()"
          :loading="updatingName"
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
import { formInputRules } from "@/utils/utils";

export default {
  props: {
    activator: String,
  },
  data() {
    return {
      dialog: false,
      valid: false,
      updatingName: false,
      name: "",
      rules: formInputRules,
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
      this.updatingName = false;
      this.name = "";
      this.$refs.form && this.$refs.form.reset();
    },
    async updateName() {
      const vm = this;
      try {
        if (!vm.$refs.form.validate()) {
          return;
        }
        this.updateName = true;
        const resp = await vm.$http.put(
          `/fabric-po/update-note/${this.fabricPOId}`,
          {
            note: this.note,
          }
        );
        if (resp.data == "failed") {
          const obj = {
            message: "Cannot update note.",
            color: "error",
          };
          vm.$root.openSnackbar(obj);
          return;
        }
        const obj = {
          message: "Note updated!",
          color: "success",
        };
        vm.updateName = false;
        vm.$root.openSnackbar(obj);
        vm.dialog = false;
        this.fabricPO.note = resp.data;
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
