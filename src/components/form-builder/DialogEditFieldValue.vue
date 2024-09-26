<template>
  <v-dialog v-model="isOpen" persistent :activator="activator" max-width="350">
    <v-card>
      <!-- <v-card-title >Edit Option</v-card-title> -->
      <v-card-text class="py-7">
        <form autocomplete="off">
          <v-text-field
            onfocus="this.value = this.value;"
            autofocus
            v-model="option.value"
            required
            :label="
              option.itemType == 'HEADER'
                ? 'Header Text'
                : option.itemType == 'WRITE_IN'
                ? 'Write-In Label'
                : 'Option Name'
            "
            hide-details
            class="mb-7"
            dense
          ></v-text-field>
          <v-text-field
            v-model="option.mfCode"
            label="Manufacturer Code"
            class="mb-7"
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
            v-model="option.image"
            v-if="
              (isGalleryEnabled || !storeId) &&
              gallery &&
              option.itemType == 'SELECT'
            "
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
import { mapGetters } from "vuex";
import * as _ from "lodash";

export default {
  props: {
    activator: String,
    gallery: {
      type: Boolean,
      default: false,
    },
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
      oldField: null,
    };
  },
  computed: {
    ...mapGetters({
      isGalleryEnabled: "isGalleryEnabled",
      storeId: "storeId",
    }),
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
      this.option = _.clone(editOption);
      this.oldValue = editOption.value;
      this.oldField = editOption;
      this.isOpen = true;
    },
    resetForm() {
      this.isOpen = false;
      this.option.value = this.oldValue;
      this.oldField = null;
    },
    saveOption() {
      if (this.option && this.option.value) {
        // this.$emit("optionUpdated", this.option);
        if (this.option.image && this.option.image != this.oldField.image) {
          let oldField = this.oldField;
          const fr = new FileReader();
          fr.onload = () => {
            oldField.value = this.option.value;
            oldField.mfCode = this.option.mfCode;
            oldField.image = this.option.image;
            // @ts-ignore
            oldField.image_url = fr.result;
            this.$emit("optionUpdated", this.option);
          };
          fr.readAsDataURL(this.option.image);
        } else {
          this.oldField.value = this.option.value;
          this.oldField.mfCode = this.option.mfCode;
          this.oldField.image = this.option.image;
          this.$emit("optionUpdated", this.option);
        }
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
