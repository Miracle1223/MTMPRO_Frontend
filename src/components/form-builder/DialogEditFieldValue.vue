<template>
  <v-dialog v-model="isOpen" persistent :activator="activator" max-width="400">
    <v-card>
      <v-card-title>Edit Item</v-card-title>
      <v-card-text>
        <form autocomplete="off">
          <v-text-field
            ref="autoFocusField"
            @focus="onFieldFocus"
            @blur="onFieldBlur"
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
            @focus="onFieldFocus"
            @blur="onFieldBlur"
            label="Manufacturer Code"
            class="mb-7"
            hide-details
            dense
          ></v-text-field>

          <div class="d-flex align-center">
            <v-avatar
              v-if="option.image_url || option.image"
              style="border-radius: 6px; margin-left: 1px"
              size="44"
            >
              <v-img
                :src="option.image_url || option.image"
                max-width="100"
                max-height="100"
                contain
              ></v-img>
            </v-avatar>
            <!-- edit buttons -->
            <div v-if="option.image" class="ml-4">
              <v-btn small @click="triggerFileInput" class="mr-2"
                >Update Image</v-btn
              >
              <v-btn small @click="removeImage">Remove Image</v-btn>
            </div>

            <v-file-input
              ref="fileInput"
              v-show="
                (isGalleryEnabled || !storeId) &&
                gallery &&
                option.itemType == 'SELECT' &&
                !option.image
              "
              class="pt-0 mt-0 cursor-pointer"
              show-size
              @keydown.enter.prevent
              prepend-inner-icon="mdi-image"
              prepend-icon=""
              hint="File size limit 5mb"
              persistent-hint
              :placeholder="option.image ? 'Upload new Image' : 'Option Image'"
              v-model="option.image"
              @change="onFileChange"
            >
            </v-file-input>
          </div>

          <template v-if="option.itemType === 'SELECT'">
            <v-switch
              class="mt-7 pt-0"
              color="primary darken-1"
              dense
              inset
              hide-details
              tabindex="7"
              v-model="option.hasDescription"
            >
              <template v-slot:label>
                <div>
                  Add Description
                  <v-tooltip bottom max-width="250">
                    <template v-slot:activator="{ on }">
                      <v-icon
                        v-on="on"
                        class="ml-1"
                        size="15"
                        color="grey"
                        style="margin-top: -1px"
                        >mdi-information-outline</v-icon
                      >
                    </template>
                    <span
                      >Add a description of the item to be displayed when making
                      a selection. Descriptions are not displayed on the
                      finished order form.</span
                    >
                  </v-tooltip>
                </div>
              </template>
            </v-switch>
            <v-slide-y-transition hide-on-leave>
              <tiptap-vuetify
                v-if="option.hasDescription"
                ref="tiptapDesc"
                v-model="option.description"
                @focus="focusTiptap()"
                @blur="onFieldBlur"
                class="mt-6"
                :class="{ 'tiptap-focus': isTiptapFocused }"
                :extensions="extensions"
              />
            </v-slide-y-transition>
          </template>
        </form>
      </v-card-text>

      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          @click="saveOption"
          :class="$vuetify.breakpoint.xs ? 'px-4' : 'px-4'"
          :disabled="
            !option.value || (option.hasDescription && isDescriptionEmpty())
          "
          depressed
        >
          Save
          <v-chip
            v-if="$vuetify.breakpoint.mdAndUp && isInputFieldFocused"
            class="keyboard-hint ml-3"
            :class="
              !option.value ? 'grey--text text--lighten-1' : 'white--text'
            "
            x-small
            label
          >
            Enter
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
import {
  TiptapVuetify,
  Bold,
  ListItem,
  BulletList,
  OrderedList,
  History,
} from "tiptap-vuetify";

export default {
  props: {
    activator: String,
    gallery: {
      type: Boolean,
      default: false,
    },
  },
  components: {
    TiptapVuetify,
  },
  data() {
    const defaultOption = Object.freeze({
      value: "",
      image: null,
    });
    return {
      isOpen: false,
      option: Object.assign({}, defaultOption),
      snackbar: false,
      snackbarColor: null,
      timeout: 4000,
      oldValue: null,
      oldField: null,
      extensions: [Bold, ListItem, BulletList, OrderedList, History],
      isInputFieldFocused: false,
      isTiptapFocused: false,
      hasToggledDescription: false,
    };
  },
  watch: {
    "option.hasDescription": function (newVal) {
      if (newVal && this.isOpen && !this.hasToggledDescription) {
        // Only focus tiptap if the toggle was manually clicked after the dialog is opened
        setTimeout(() => {
          const editorContent =
            this.$refs.tiptapDesc?.$el.querySelector(".ProseMirror");
          if (editorContent) {
            editorContent.focus(); // Programmatically focus the Tiptap content-editable area

            // Optionally move the cursor to the end of the text in ProseMirror
            if (editorContent.textContent.length > 0) {
              const range = document.createRange();
              const sel = window.getSelection();
              range.selectNodeContents(editorContent);
              range.collapse(false); // Move cursor to the end of the content
              sel.removeAllRanges();
              sel.addRange(range);
            }
          }
        }, 500); // Set the delay to ensure the component is fully rendered
      }
    },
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
      if (this.isTiptapFocused) {
        return;
      }
      if (e.key === "Enter" && this.option.value && this.isOpen) {
        e.preventDefault();
        this.saveOption();
      }
    },
    open(editOption) {
      if (!editOption.itemType) {
        editOption.itemType = "SELECT";
      }
      if (this.option.hasDescription) {
        this.hasToggledDescription = true;
      }
      this.option = _.clone(editOption);
      this.oldValue = editOption.value;
      this.oldField = editOption;
      this.isOpen = true;

      // Ensure focus on the first input after the dialog is rendered
      this.$nextTick(() => {
        if (!this.option.hasDescription) {
          this.moveCursorToEnd();
        }
      });
    },
    moveCursorToEnd() {
      this.$nextTick(() => {
        const inputElement =
          this.$refs.autoFocusField.$el.querySelector("input");
        if (inputElement) {
          inputElement.focus();
          inputElement.setSelectionRange(
            inputElement.value.length,
            inputElement.value.length
          ); // Move cursor to the end
        }
      });
    },
    focusProseMirror() {
      this.$nextTick(() => {
        const editorContent =
          this.$refs.tiptapDesc?.$el.querySelector(".ProseMirror");
        if (editorContent) {
          editorContent.focus();
        }
      });
    },
    resetForm() {
      this.isOpen = false;
      this.option.value = this.oldValue;
      this.oldField = null;
    },
    saveOption() {
      if (this.option && this.option.value) {
        if (this.option.image && this.option.image != this.oldField.image) {
          let oldField = this.oldField;
          const fr = new FileReader();
          fr.onload = () => {
            oldField.value = this.option.value;
            oldField.mfCode = this.option.mfCode;
            oldField.image = this.option.image;
            oldField.hasDescription = this.option.hasDescription;
            oldField.description = this.option.description;
            oldField.image_url = fr.result;
            this.$emit("optionUpdated", this.option);
          };
          fr.readAsDataURL(this.option.image);
        } else {
          this.oldField.value = this.option.value;
          this.oldField.mfCode = this.option.mfCode;
          this.oldField.image = this.option.image;
          this.oldField.hasDescription = this.option.hasDescription;
          this.oldField.description = this.option.description;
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
    isDescriptionEmpty() {
      const cleanDescription = this.option.description
        .replace(/<[^>]*>/g, "")
        .trim();
      return cleanDescription.length === 0;
    },
    focusTiptap() {
      this.isTiptapFocused = true;
    },
    onFieldFocus() {
      this.isInputFieldFocused = true;
    },
    onFieldBlur() {
      this.isInputFieldFocused = false;
      this.isTiptapFocused = false;
    },
    onFileChange(file) {
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
          this.option.image_url = e.target.result; // Set the base64 URL
        };
        reader.readAsDataURL(file); // Convert the file to a base64 URL
      }
    },
    removeImage() {
      this.option.image = null;
      this.option.image_url = null; // Clear the preview
    },
    triggerFileInput() {
      const fileInput =
        this.$refs.fileInput.$el.querySelector('input[type="file"]');
      if (fileInput) {
        fileInput.click();
      }
    },
  },
};
</script>

<style scoped lang="scss">
::v-deep .proseMirror {
  min-height: 80px;
}
</style>
