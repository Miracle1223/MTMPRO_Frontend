<template>
  <v-dialog v-model="dialog" persistent :activator="activator" max-width="400">
    <v-card>
      <v-card-title>Garment Number</v-card-title>
      <v-card-text class="pt-0">
        <v-form ref="form" autocomplete="off">
          <div>
            <v-text-field
              autofocus
              hide-details
              dense
              outlined
              placeholder="Garment Number"
              v-model="garmentNumber"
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
          @click="updateGarmentNumber()"
          :loading="savingTag"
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
    selectedStores: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      dialog: false,
      garmentNumber: false,
      savingTag: false,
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
      this.savingTag = false;
      this.garmentNumber = "";
    },
    async updateGarmentNumber() {
      alert();
      // const vm = this;
      // if (this.tag_name) {
      //   const payload = {
      //     tag_name: this.tag_name,
      //   };
      //   try {
      //     this.savingTag = true;
      //     const resp = await vm.$http.post(
      //       `/stores/tags/${this.storeId}`,
      //       payload
      //     );
      //     if (resp.data == "failed") {
      //       const obj = {
      //         message: "Cannot create tag",
      //         color: "error",
      //       };
      //       vm.$root.openSnackbar(obj);
      //       return;
      //     }
      //     const obj = {
      //       message: "Tag created!",
      //       color: "success",
      //     };
      //     vm.$root.openSnackbar(obj);
      //     vm.resetForm();
      //     this.$emit("updated");
      //     vm.dialog = false;
      //   } catch (error) {
      //     const obj = {
      //       message: `${error.response.statusText}`,
      //       color: "error",
      //     };
      //     vm.$root.openSnackbar(obj);
      //   }

      //   vm.savingTag = false;
      // }
    },
    handleEnter() {
      this.updateGarmentNumber();
    },
  },
};
</script>
<style scoped lang="scss"></style>
