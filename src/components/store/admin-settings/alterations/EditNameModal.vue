<template>
  <v-dialog v-model="dialog" persistent :activator="activator" max-width="400">
    <v-card>
      <v-card-title>{{ bEditing ? "Rename" : "Add" }} Field</v-card-title>
      <v-card-text class="pt-0">
        <v-form ref="form" autocomplete="off" v-model="valid" lazy-validation>
          <div>
            <v-text-field
              autofocus
              hide-details
              dense
              outlined
              required
              placeholder="Field Name"
              v-model="name"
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
          @click="updateName()"
          :disabled="!name"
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
      item: null,
      name: "",
      bEditing: false,
    };
  },
  computed: {
    ...mapGetters(["storeId"]),
  },
  methods: {
    open(item, bEditing) {
      this.bEditing = bEditing;
      this.dialog = true;
      if (item) {
        this.name = item.name;
      }
      this.item = item;
    },
    resetForm() {
      this.name = "";
      this.item = null;
      this.bEditing = false;
    },
    async updateName() {
      if (this.item) {
        this.item.name = this.name;
      } else {
        this.$emit("add-field", this.name);
      }
      this.dialog = false;
      this.resetForm();
    },
    handleEnter() {},
  },
};
</script>
<style scoped lang="scss"></style>
