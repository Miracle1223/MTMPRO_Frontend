<template>
  <v-dialog v-model="isOpen" persistent :activator="activator" max-width="350">
    <v-card>
      <!-- <v-card-title class="title">Edit Option</v-card-title> -->
      <v-card-text class="py-7">
        <v-row>
          <v-col cols="12" class="py-0">
            <form autocomplete="off">
              <v-text-field
                @keydown.enter.prevent
                @keyup.enter="saveOption()"
                onfocus="this.value = this.value;"
                autofocus
                v-model="option.value"
                required
                label="Option Name*"
                hide-details=""
              ></v-text-field>
              <v-text-field
                v-model="option.mfCode"
                label="Manufacturer Code"
                hide-details=""
              ></v-text-field>
            </form>
          </v-col>
        </v-row>
      </v-card-text>
      <ModalButtons @cancel="resetForm" @save="saveOption" :saveText="'Save'" />
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
import ModalButtons from "@/components/utility/ModalButtons.vue";
export default {
  components: {
    ModalButtons,
  },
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
  methods: {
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
