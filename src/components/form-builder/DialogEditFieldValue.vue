<template>
  <v-dialog v-model="isOpen" persistent :activator="activator" max-width="400">
    <v-card>
      <!-- <v-card-title>Edit Item</v-card-title> -->
      <div class="d-flex justify-space-between align-center mb-4">
        <v-card-title style="white-space: nowrap">Edit Item</v-card-title>
        <v-card-text class="d-flex pb-0 pt-1 pr-6 justify-end">
          <v-select
            v-if="notTrimmingLibrary"
            v-model="option.status"
            class="item-status-select"
            :items="publishStatusItemsOptions"
            item-text="text"
            item-value="value"
            dense
            outlined
            style="max-width: 170px"
            hide-details
          >
            <template v-slot:item="data">
              <v-list-item-content>
                <v-list-item-title>
                  <div class="d-flex align-center">
                    <v-icon :color="data.item.color" size="8" class="mr-2">
                      mdi-circle
                    </v-icon>
                    {{ data.item.text }}
                  </div>
                </v-list-item-title>
              </v-list-item-content>
            </template>

            <template v-slot:selection="data">
              <v-list-item-content>
                <div class="d-flex align-center">
                  <v-icon :color="data.item.color" size="8" class="mr-2">
                    mdi-circle
                  </v-icon>
                  {{ data.item.text }}
                </div>
              </v-list-item-content>
            </template>
          </v-select>
        </v-card-text>
      </div>
      <v-card-text>
        <form autocomplete="off">
          <!-- Keep autofocus on this field -->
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

          <div v-if="gallery" class="d-flex align-center" style="height: 44px">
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
            <div v-if="option.image" class="ml-4">
              <v-btn small @click="triggerFileInput" class="mr-2">
                Update Image
              </v-btn>
              <v-btn small @click="removeImage">Remove Image</v-btn>
            </div>
            <div
              v-else-if="
                (isGalleryEnabled || !storeId) &&
                gallery &&
                option.itemType == 'SELECT' &&
                !option.image
              "
            >
              <v-btn @click="triggerFileInput" outlined color="primary">
                <v-icon left>mdi-image</v-icon>
                Upload Image
              </v-btn>
            </div>
            <v-file-input
              ref="fileInput"
              class="d-none"
              @keydown.enter.prevent
              v-model="option.image"
              @change="onFileChange"
            ></v-file-input>
          </div>

          <template v-if="option.itemType === 'SELECT'">
            <v-switch
              class="mt-6 pt-0"
              color="primary darken-1"
              dense
              inset
              hide-details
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
                      >
                        mdi-information-outline
                      </v-icon>
                    </template>
                    <span>
                      Add a description of the item to be displayed when making
                      a selection. Descriptions are not displayed on the
                      finished order form.
                    </span>
                  </v-tooltip>
                </div>
              </template>
            </v-switch>
            <v-slide-y-transition hide-on-leave>
              <tiptap-vuetify
                v-if="option.hasDescription"
                ref="tiptapDesc"
                v-model="option.description"
                @focus="focusTiptap"
                @blur="blurTiptap"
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
          ref="saveButton"
          color="primary"
          @click="saveOption"
          :class="$vuetify.breakpoint.xs ? 'px-4' : 'px-4'"
          :disabled="
            !option.value || (option.hasDescription && isDescriptionEmpty())
          "
          depressed
          tabindex="1"
        >
          Save
          <v-chip
            v-if="showEnterChip"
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
          tabindex="2"
        >
          Cancel
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
  import { mapGetters } from 'vuex';
  import * as _ from 'lodash';
  import {
    TiptapVuetify,
    Bold,
    ListItem,
    BulletList,
    OrderedList,
    History,
  } from 'tiptap-vuetify';

  export default {
    props: {
      activator: String,
      gallery: {
        type: Boolean,
        default: false,
      },
      notTrimmingLibrary: {
        type: Boolean,
        default: true,
      },
    },
    components: {
      TiptapVuetify,
    },
    data() {
      const defaultOption = Object.freeze({
        value: '',
        image: null,
        description: '',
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
        retainChip: false,
        isTiptapFocused: false,
        isInitialOpen: true,
        publishStatusItemsOptions: [
          { text: 'Published Item', value: 'publishedItem', color: 'success' },
          { text: 'Draft Item', value: 'draftItem', color: 'draft' },
        ],
      };
    },
    computed: {
      ...mapGetters({
        isGalleryEnabled: 'isGalleryEnabled',
        storeId: 'storeId',
      }),
      showEnterChip() {
        return this.isInputFieldFocused || this.retainChip;
      },
    },
    watch: {
      'option.hasDescription': function (newVal, oldVal) {
        if (newVal !== oldVal && this.isOpen && !this.isInitialOpen) {
          setTimeout(() => {
            const editorContent =
              this.$refs.tiptapDesc?.$el.querySelector('.ProseMirror');
            if (editorContent) {
              editorContent.focus();
              if (editorContent.textContent.length > 0) {
                const range = document.createRange();
                const sel = window.getSelection();
                range.selectNodeContents(editorContent);
                range.collapse(false);
                sel.removeAllRanges();
                sel.addRange(range);
              }
            }
          }, 500);
        }
      },
    },
    created() {
      window.addEventListener('keydown', this.saveKey);
    },
    beforeDestroy() {
      window.removeEventListener('keydown', this.saveKey);
    },
    methods: {
      saveKey(e) {
        if (this.isTiptapFocused) {
          return;
        }
        if (e.key === 'Enter' && this.option.value && this.isOpen) {
          e.preventDefault();
          this.saveOption();
        }
      },
      open(editOption) {
        if (!editOption.itemType) {
          editOption.itemType = 'SELECT';
        }
        this.option = { ...editOption }; // Creates a new reactive object
        this.oldValue = editOption.value;
        this.oldField = editOption;
        this.isInitialOpen = true;
        this.isOpen = true;

        this.$nextTick(() => {
          const inputElement =
            this.$refs.autoFocusField?.$el.querySelector('input');
          if (inputElement) {
            inputElement.focus();
          }
          if (!this.option.hasDescription) {
            this.moveCursorToEnd();
          }
          this.isInitialOpen = false;
        });
      },

      moveCursorToEnd() {
        this.$nextTick(() => {
          const inputElement =
            this.$refs.autoFocusField.$el.querySelector('input');
          if (inputElement) {
            inputElement.focus();
            inputElement.setSelectionRange(
              inputElement.value.length,
              inputElement.value.length
            );
          }
        });
      },
      focusTiptap() {
        this.isTiptapFocused = true;
        this.retainChip = false;
      },
      blurTiptap() {
        this.isTiptapFocused = false;
      },
      onFieldFocus() {
        this.isInputFieldFocused = true;
        this.retainChip = true;
      },
      onFieldBlur() {
        this.isInputFieldFocused = false;
        setTimeout(() => {
          if (!this.$refs.saveButton?.$el.contains(document.activeElement)) {
            this.retainChip = false;
          }
        }, 100);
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
              oldField.status = this.option.status;
              this.$emit('optionUpdated', this.option);
            };
            fr.readAsDataURL(this.option.image);
          } else {
            this.oldField.value = this.option.value;
            this.oldField.mfCode = this.option.mfCode;
            this.oldField.image = this.option.image;
            this.oldField.hasDescription = this.option.hasDescription;
            this.oldField.description = this.option.description;
            this.oldField.status = this.option.status;
            this.$emit('optionUpdated', this.option);
          }
          const obj = {
            message: 'Option updated',
            color: 'info',
          };
          this.$root.openSnackbar(obj);
          this.isOpen = false;
        } else {
          const obj = {
            message: 'Please provide a value',
            color: 'info',
          };
          this.$root.openSnackbar(obj);
        }
        this.oldValue = null;
      },
      isDescriptionEmpty() {
        if (!this.option.description) return true;

        const cleanDescription = this.option.description
          .replace(/<[^>]*>/g, '')
          .trim();

        return cleanDescription.length === 0;
      },
      onFileChange(file) {
        if (file) {
          const reader = new FileReader();
          reader.onload = (e) => {
            this.option.image_url = e.target.result;
          };
          reader.readAsDataURL(file);
        }
      },
      removeImage() {
        this.option.image = null;
        this.option.image_url = null;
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
  .publish-status-select {
    &::v-deep {
      .v-select__selections {
        input {
          display: none;
        }
        i.v-icon {
          margin-left: 4px;
        }
      }
    }
  }
  .item-status-select {
    &::v-deep {
      .v-select__selections {
        input {
          display: none;
        }
        i.v-icon {
          margin-left: 4px;
        }
      }
    }
  }
</style>
