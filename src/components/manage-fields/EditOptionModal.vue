<template>
  <v-dialog v-model="isOpen" persistent :activator="activator" max-width="500">
    <v-card>
      <v-card-title>Edit Option</v-card-title>
      <v-card-text class="pt-0">
        <!-- <v-form ref="form" autocomplete="off"> -->
        <v-row>
          <v-col cols="12" class="py-0">
            <v-text-field
              @keyup.enter="saveOption()"
              onfocus="this.value = this.value;"
              autofocus
              v-model="option.value"
              required
            ></v-text-field>
          </v-col>
        </v-row>
        <!-- </v-form> -->
      </v-card-text>
      <ModalButtons @cancel="resetForm" @save="saveOption" :saveText="'Save'" />
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
import ModalButtons from "@/components/utility/ModalButtons.vue";
export default {
  components: {
    ModalButtons
  },
  props: {
    activator: String
  },
  data() {
    const defaultOption = Object.freeze({
      value: ""
    });
    return {
      isOpen: false,
      option: Object.assign({}, defaultOption),
      snackbar: false,
      snackbarColor: null,
      timeout: 4000,
      oldValue: null
    };
  },
  methods: {
    open(editOption) {
      this.option = editOption;
      this.oldValue = editOption.value;
      this.isOpen = true;
    },
    resetForm() {
      this.isOpen = false;
      this.option.value = this.oldValue;
      //   this.$refs.form.reset();
    },
    saveOption() {
      if (this.option && this.option.value) {
        this.$emit("optionUpdated", this.option);
        const obj = {
          message: "Option updated",
          color: "info"
        };
        this.$root.openSnackbar(obj);
        this.isOpen = false;
      } else {
        const obj = {
          message: "Please provide a value",
          color: "info"
        };
        this.$root.openSnackbar(obj);
      }
      this.oldValue = null;
    }
  }
};
</script>
<style scoped lang="scss"></style>
