<template>
  <v-dialog v-model="isOpen" persistent :activator="activator" max-width="350">
    <v-card>
      <!-- <v-card-title class="title">Edit Option</v-card-title> -->
      <v-card-text class="py-7">
        <form autocomplete="off">
          <v-text-field
            onfocus="this.value = this.value;"
            autofocus
            v-model="option.value"
            required
            label="Option Name*"
            hide-details
            class="mb-7"
            dense
          ></v-text-field>
          <v-text-field
            v-model="option.mfCode"
            label="Manufacturer Code"
            hide-details
            dense
          ></v-text-field>
          <v-file-input
            class="pt-0 mt-0"
            show-size
            @keydown.enter.prevent
            prepend-inner-icon="mdi-image"
            prepend-icon=""
            hint="File size limit 5mb"
            persistent-hint
            placeholder="Option Image"
          ></v-file-input>
        </form>
      </v-card-text>

      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          @click="saveOption()"
          :class="$vuetify.breakpoint.xs ? 'px-4' : 'px-4'"
          :disabled="!option.value"
          depressed
        >
          Save
          <v-chip
            v-if="$vuetify.breakpoint.mdAndUp"
            class="keyboard-hint ml-3"
            :class="
              !option.value ? 'grey--text text--lighten-1' : 'white--text'
            "
            x-small
            label
            >Enter
          </v-chip>
        </v-btn>
        <v-btn
          text
          @click="resetForm"
          :class="$vuetify.breakpoint.xs ? 'px-4' : 'px-4'"
        >
          Cancel
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
export default {
  props: {
    activator: String,
  },
  data() {
    const defaultOption = Object.freeze({
      value: "",
    });
    return {
      isOpen: false,
      option: Object.assign({}, defaultOption),
      snackbar: false,
      snackbarColor: null,
      timeout: 4000,
      oldValue: null,
    };
  },
  created() {
    window.addEventListener("keydown", this.saveKey);
  },
  beforeDestroy() {
    window.removeEventListener("keydown", this.saveKey);
  },
  methods: {
    saveKey(e) {
      if (e.key === "Enter" && this.option.value && this.isOpen) {
        e.preventDefault();
        this.saveOption();
      } else return;
    },
    open(editOption) {
      this.option = editOption;
      this.oldValue = editOption.value;
      this.isOpen = true;
    },
    resetForm() {
      this.isOpen = false;
      this.option.value = this.oldValue;
    },
    saveOption() {
      if (this.option && this.option.value) {
        this.$emit("optionUpdated", this.option);
        const obj = {
          message: "Option updated",
          color: "info",
        };
        this.$root.openSnackbar(obj);
        this.isOpen = false;
      } else {
        const obj = {
          message: "Please provide a value",
          color: "info",
        };
        this.$root.openSnackbar(obj);
      }
      this.oldValue = null;
    },
  },
};
</script>
<style scoped lang="scss"></style>
