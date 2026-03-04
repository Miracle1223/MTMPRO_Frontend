<template>
  <v-dialog
    v-model="dialog"
    fullscreen
    hide-overlay
    transition="dialog-bottom-transition"
  >
    <v-card class="d-flex flex-column fill-height">
      <v-card-text class="flex-grow-1 overflow-auto">
        <v-container>
          <v-row>
            <v-col class="col-12 col-md-7">
              <v-row>
                <!-- Field Name -->
                <v-col class="col-12 col-md-7">
                  <form autocomplete="off">
                    <v-text-field
                      ref="firstField"
                      @keydown.enter.prevent
                      :autofocus="!field.name"
                      v-model="field.name"
                      :label="'Library Name*'"
                      color="primary"
                      hide-details
                      tabindex="2"
                      required
                      autoComplete="nope"
                      autoCorrect="off"
                    ></v-text-field>
                  </form>
                </v-col>
              </v-row>

              <v-row>
                <v-col class="col-12 col-md-12">
                  <div>
                    <v-card-title class="px-0">Manage Options</v-card-title>
                    <!-- Gallery Option -->
                    <v-row>
                      <v-col class="col-4">
                        <v-radio-group
                          dense
                          v-model="gallery"
                          class="mt-0"
                          hide-details
                        >
                          <v-radio
                            tabindex="9"
                            label="List"
                            :value="false"
                            class="mb-1"
                          ></v-radio>
                          <v-radio
                            tabindex="10"
                            :value="true"
                            :disabled="!isGalleryEnabled && storeId"
                            label="Image Gallery"
                          ></v-radio>
                        </v-radio-group>
                      </v-col>
                      <v-col class="col-8">
                        <v-row no-gutters v-if="gallery">
                          <v-col class="cols-md-2 px-1">
                            <v-card
                              @click="gallerySize = 'xs'"
                              outlined
                              :class="{ card_select: gallerySize === 'xs' }"
                              class="text-center pa-1 hover-card-border"
                            >
                              <v-icon size="24">mdi-view-comfy</v-icon>
                              <v-card-text class="pa-0">Small</v-card-text>
                            </v-card>
                          </v-col>
                          <v-col class="cols-md-2 px-1">
                            <v-card
                              @click="gallerySize = 'sm'"
                              outlined
                              :class="{ card_select: gallerySize === 'sm' }"
                              class="text-center pa-1 hover-card-border"
                            >
                              <v-icon size="24">mdi-view-module</v-icon>
                              <v-card-text class="pa-0">Medium</v-card-text>
                            </v-card>
                          </v-col>
                          <v-col class="cols-md-2 px-1">
                            <v-card
                              @click="gallerySize = 'md'"
                              text
                              outlined
                              :class="{ card_select: gallerySize === 'md' }"
                              class="text-center pa-1 hover-card-border"
                            >
                              <v-icon size="24">mdi-view-grid</v-icon>
                              <v-card-text class="pa-0">Large</v-card-text>
                            </v-card>
                          </v-col>
                          <v-col class="cols-md-2 px-1">
                            <v-card
                              @click="gallerySize = 'lg'"
                              text
                              outlined
                              :class="{ card_select: gallerySize === 'lg' }"
                              class="text-center pa-1 hover-card-border"
                            >
                              <v-icon size="24">mdi-rectangle</v-icon>
                              <v-card-text class="pa-0">Full</v-card-text>
                            </v-card>
                          </v-col>
                        </v-row>
                      </v-col>
                    </v-row>
                  </div>
                </v-col>
              </v-row>
              <!-- Add Option -->
              <v-row>
                <v-col class="col-12 col-md-12">
                  <v-slide-y-reverse-transition hide-on-leave>
                    <div v-if="showOptionTypes">
                      <v-card-title class="px-0">Add New Item</v-card-title>
                      <v-list class="padded mx-0">
                        <v-list-item
                          v-for="item in itemTypes"
                          :key="item.id"
                          style="min-height: 60px; height: 60px"
                          selectable
                          @click="selectOptionType(item)"
                        >
                          <v-list-item-icon>
                            <v-icon size="22">{{ item.icon }}</v-icon>
                          </v-list-item-icon>
                          <div class="d-flex flex-column align-start">
                            <v-list-item-content class="pa-0 align-self-start">
                              <v-list-item-title>
                                {{ item.text }}
                              </v-list-item-title>
                            </v-list-item-content>
                            <v-card-text class="pa-0">
                              <div class="caption">{{ item.caption }}</div>
                            </v-card-text>
                          </div>
                        </v-list-item>
                      </v-list>
                    </div>
                  </v-slide-y-reverse-transition>
                </v-col>
              </v-row>

              <template v-if="!showOptionTypes">
                <v-card-title class="px-0">Add Items</v-card-title>
                <div @keydown.enter="addOption">
                  <v-row>
                    <!-- Option Type -->
                    <v-col class="col-12 col-md-12">
                      <v-select
                        v-model="option.itemType"
                        @change="handleChangeItemType"
                        :items="itemTypes"
                        label="Item Type"
                        hide-details
                        item-value="value"
                        item-text="text"
                        :prepend-inner-icon="
                          option.itemType == 'HEADER'
                            ? 'mdi-text-shadow'
                            : option.itemType == 'WRITE_IN'
                            ? 'mdi-form-textbox'
                            : option.itemType == 'SELECT'
                            ? 'mdi-checkbox-marked-outline'
                            : ''
                        "
                        ref="optionType"
                        class="left-align-label"
                        tabindex="1"
                      >
                        <template v-slot:item="{ props, on, item }">
                          <v-list-item
                            v-bind="props"
                            v-on="on"
                            style="min-height: 56px; height: 56px"
                          >
                            <v-list-item-icon>
                              <v-icon size="22">{{ item.icon }}</v-icon>
                            </v-list-item-icon>
                            <div class="d-flex flex-column align-start">
                              <v-list-item-content
                                class="pa-0 align-self-start"
                              >
                                <v-list-item-title>
                                  {{ item.text }}
                                </v-list-item-title>
                              </v-list-item-content>
                              <v-card-text class="pa-0">
                                <div class="caption">
                                  {{ item.caption }}
                                </div>
                              </v-card-text>
                            </div>
                          </v-list-item>
                        </template>
                      </v-select>
                    </v-col>
                    <!-- Position -->
                    <v-col class="col-12 col-md-12">
                      <v-radio-group v-model="addItemBottom" dense class="mt-0">
                        <v-radio
                          color="primary"
                          label="Add to top of list"
                          :value="false"
                          class="mb-1"
                          tabindex="2"
                        ></v-radio>
                        <v-radio
                          color="primary"
                          label="Add to bottom of list"
                          :value="true"
                          tabindex="3"
                        ></v-radio>
                      </v-radio-group>
                    </v-col>

                    <!-- Option Name -->
                    <v-col class="col-12 col-md-7">
                      <form autocomplete="off">
                        <v-text-field
                          @keydown.enter.prevent
                          :label="
                            option.itemType == 'HEADER'
                              ? 'Header Text'
                              : option.itemType == 'WRITE_IN'
                              ? 'Write-In Label'
                              : 'Option Name'
                          "
                          v-model="option.name"
                          hide-details
                          ref="optionName"
                          autoComplete="nope"
                          autoCorrect="off"
                          class="pt-0"
                          @focus="onFieldFocus"
                          @blur="onFieldBlur"
                          tabindex="4"
                        ></v-text-field>
                      </form>
                    </v-col>
                    <!-- mfCode for Options-->
                    <v-col class="col-12 col-md-5">
                      <form autocomplete="off">
                        <v-tooltip slot="append" bottom max-width="200">
                          <template v-slot:activator="{ on }">
                            <v-text-field
                              @keydown.enter.prevent
                              label="Manufacturer Code"
                              v-model="option.mfCode"
                              hide-details
                              autoComplete="nope"
                              autoCorrect="off"
                              class="pt-0"
                              @focus="onFieldFocus"
                              @blur="onFieldBlur"
                              tabindex="5"
                            >
                              <v-icon
                                v-on="on"
                                slot="append"
                                size="15"
                                color="grey lighten-1"
                                style="margin-top: 4px"
                              >
                                mdi-information-outline
                              </v-icon>
                            </v-text-field>
                          </template>
                          <span>
                            Additional code or information that is displayed
                            next to the selected option on the order form
                          </span>
                        </v-tooltip>
                      </form>
                    </v-col>
                    <v-col
                      class="col-12 col-md-12 mt-2"
                      v-if="
                        gallery &&
                        (isGalleryEnabled || !storeId) &&
                        option.itemType == 'SELECT'
                      "
                      style="height: 70px"
                    >
                      <!-- Add Option Image -->
                      <div
                        v-if="option.image_url || option.image"
                        class="d-flex align-center"
                      >
                        <v-avatar style="border-radius: 6px" size="44">
                          <v-img
                            :src="option.image_url || option.image"
                            max-width="100"
                            max-height="100"
                            contain
                          ></v-img>
                        </v-avatar>
                        <!-- edit buttons -->
                        <div v-if="option.image" class="ml-4">
                          <v-btn
                            small
                            @click="triggerFileInput"
                            class="mr-2"
                            tabindex="6"
                          >
                            Update Image
                          </v-btn>
                          <v-btn small @click="removeImage" tabindex="7">
                            Remove Image
                          </v-btn>
                        </div>
                      </div>
                      <div v-else class="d-flex flex-row align-center">
                        <v-btn
                          @click="triggerFileInput"
                          outlined
                          color="primary"
                          tabindex="6"
                        >
                          <v-icon left>mdi-image</v-icon>
                          Upload Image
                        </v-btn>

                        <div
                          class="d-flex align-start justify-end flex-row ml-12"
                        >
                          <v-icon
                            class="mr-1"
                            style="margin-top: 3px"
                            size="15"
                            color="grey lighten-1"
                          >
                            mdi-information-outline
                          </v-icon>
                          <div class="caption">
                            Upload an image (max 5MB) to automatically fill the
                            Option Name with the image file name.
                          </div>
                        </div>
                      </div>
                      <!-- file input hidden -->
                      <v-file-input
                        ref="fileInput"
                        v-show="
                          (isGalleryEnabled || !storeId) &&
                          gallery &&
                          option.itemType == 'SELECT' &&
                          !option.image
                        "
                        class="d-none"
                        show-size
                        @keydown.enter.prevent
                        prepend-inner-icon="mdi-image"
                        prepend-icon=""
                        hint="File size limit 5mb"
                        persistent-hint
                        placeholder="Option Image"
                        v-model="option.image"
                        @change="handleFileUpload"
                      ></v-file-input>
                    </v-col>
                    <v-col
                      class="col-12 col-md-12"
                      v-if="option.itemType == 'SELECT'"
                    >
                      <v-switch
                        class="ma-0"
                        color="primary"
                        dense
                        inset
                        hide-details
                        v-model="option.hasDescription"
                        tabindex="8"
                      >
                        <template v-slot:label>
                          <div>
                            Add description
                            <v-tooltip bottom max-width="250">
                              <template v-slot:activator="{ on }">
                                <v-icon
                                  v-on="on"
                                  class="ml-1"
                                  size="15"
                                  color="grey lighten-1"
                                  style="margin-top: -1px"
                                >
                                  mdi-information-outline
                                </v-icon>
                              </template>
                              <span>
                                Add a description of the item to be displayed
                                when making a selection. Descriptions are not
                                displayed on the finished order form.
                              </span>
                            </v-tooltip>
                          </div>
                        </template>
                      </v-switch>
                      <v-slide-y-transition hide-on-leave>
                        <tiptap-vuetify
                          v-show="option.hasDescription"
                          :key="option.hasDescription"
                          ref="tiptapDesc"
                          v-model="option.description"
                          @focus="isTiptapFocused = true"
                          @blur="isTiptapFocused = false"
                          class="mt-6"
                          :class="{ 'tiptap-focus': isTiptapFocused }"
                          :extensions="extensions"
                          tabindex="9"
                        />
                      </v-slide-y-transition>
                    </v-col>
                  </v-row>

                  <!-- Add Option Button -->
                  <v-btn
                    class="mt-8"
                    elevation="0"
                    primary
                    color="primary"
                    :disabled="
                      !option.name ||
                      !option.itemType ||
                      (option.hasDescription && isDescriptionEmpty)
                    "
                    @click="addOption"
                    tabindex="10"
                  >
                    Add Item
                    <v-chip
                      v-if="$vuetify.breakpoint.mdAndUp && isInputFieldFocused"
                      class="keyboard-hint ml-2"
                      :class="
                        !option.name
                          ? 'grey--text text--lighten-1'
                          : 'white--text'
                      "
                      x-small
                      label
                    >
                      Enter
                    </v-chip>
                  </v-btn>
                </div>
              </template>
            </v-col>
            <!-- Column for items -->
            <v-col
              class="py-0"
              v-if="field.options.length !== 0 || addItemMode"
            >
              <v-card-text
                class="custom-scroll scrollable pt-6"
                style="max-height: calc(100vh - 63px)"
              >
                <v-card height="fit-content">
                  <v-card-title>Items</v-card-title>
                  <v-list
                    class="mh-100 oh-auto pt-0 pb-0"
                    style="overflow: visible"
                    :class="{ 'drag-cursor': drag }"
                  >
                    <v-list-item
                      v-if="field.options.length === 0"
                      disabled
                      class="option"
                    >
                      <v-list-item-content>
                        <v-list-item-title>
                          <span v-text="'Please add an item at left'"></span>
                        </v-list-item-title>
                      </v-list-item-content>
                    </v-list-item>
                    <draggable
                      :list="field.options"
                      animation="200"
                      :options="{ animation: 200, scroll: true }"
                      @start="drag = true"
                      @end="drag = false"
                      handle=".handle"
                      force-fallback="true"
                    >
                      <transition-group name="field" tag="div">
                        <template v-for="(opt, i) in field.options">
                          <v-list-item
                            :key="i"
                            class="d-flex align-center field form-item pr-2"
                          >
                            <v-list-item-icon
                              :class="{
                                'hover-toggle': !isIos && !isMobile,
                                hide: drag,
                              }"
                              @mousedown="dragItem = true"
                              @mouseup="dragItem = false"
                              @mouseleave="dragItem = false"
                            >
                              <v-icon
                                class="handle move"
                                size="22"
                                color="grey"
                              >
                                mdi-drag-vertical
                              </v-icon>
                            </v-list-item-icon>
                            <!-- Option Image -->
                            <div
                              v-if="
                                $vuetify.breakpoint.smAndUp &&
                                gallery &&
                                (isGalleryEnabled || !storeId) &&
                                opt.itemType !== 'HEADER' &&
                                opt.itemType !== 'WRITE_IN'
                              "
                              class="align-self-center"
                            >
                              <v-avatar
                                class="image-thumb mr-2"
                                :class="{ background: !opt.image }"
                                size="44"
                              >
                                <template v-if="opt.image || opt.image_url">
                                  <img
                                    :src="
                                      typeof opt.image === 'string'
                                        ? opt.image
                                        : opt.image_url
                                    "
                                    class="item-img"
                                  />
                                </template>
                                <template v-else>
                                  <v-icon color="rgba(0,0,0,.1)" size="28">
                                    mdi-image-off-outline
                                  </v-icon>
                                </template>
                              </v-avatar>
                            </div>

                            <!-- Option Name -->
                            <v-list-item-content>
                              <v-list-item-title>
                                <div
                                  :class="{
                                    'font-weight-bold':
                                      opt.itemType === 'HEADER',
                                  }"
                                  class="d-flex align-center"
                                >
                                  <div
                                    :class="{
                                      'item-name-wrapper':
                                        opt.itemType === 'SELECT',
                                    }"
                                  >
                                    <div class="item-name">{{ opt.value }}</div>
                                    <div
                                      v-if="opt.mfCode"
                                      class="caption"
                                      style="
                                        margin-top: 1px;
                                        margin-bottom: -3px;
                                      "
                                    >
                                      {{ opt.mfCode }}
                                    </div>
                                  </div>
                                  <v-chip
                                    v-if="opt.itemType === 'WRITE_IN'"
                                    small
                                    class="ml-2"
                                    color="grey"
                                    outlined
                                  >
                                    Write-In
                                  </v-chip>
                                  <v-menu
                                    v-if="
                                      opt.itemType === 'SELECT' &&
                                      opt.hasDescription
                                    "
                                    max-width="380px"
                                    right
                                    bottom
                                    open-on-hover
                                    offset-y
                                  >
                                    <template v-slot:activator="{ on }">
                                      <v-btn
                                        small
                                        plain
                                        v-on="on"
                                        v-if="
                                          opt.itemType === 'SELECT' &&
                                          opt.hasDescription
                                        "
                                        class="ml-1 cursor-default desc-button"
                                      >
                                        <v-icon left size="15">mdi-text</v-icon>
                                        Description
                                      </v-btn>
                                    </template>
                                    <v-card>
                                      <v-card-text class="notes-text explainer">
                                        <span v-html="opt.description"></span>
                                      </v-card-text>
                                    </v-card>
                                  </v-menu>
                                </div>
                              </v-list-item-title>
                            </v-list-item-content>
                            <v-list-item-icon
                              class="field-buttons justify-end"
                              :class="{
                                'hover-toggle': !isIos && !isMobile,
                                hide: drag || dragItem,
                              }"
                              v-if="$vuetify.breakpoint.smAndUp"
                            >
                              <v-btn
                                class="mr-2"
                                @click="editOption(opt)"
                                small
                              >
                                <v-icon left size="14">mdi-pencil</v-icon>
                                Edit
                              </v-btn>
                              <v-btn
                                icon
                                small
                                @click="removeOption(i)"
                                color="error"
                              >
                                <v-icon size="15" color="error">
                                  mdi-trash-can-outline
                                </v-icon>
                              </v-btn>
                            </v-list-item-icon>
                          </v-list-item>
                        </template>
                      </transition-group>
                    </draggable>
                    <!-- </v-list-item-group> -->
                  </v-list>
                </v-card>
              </v-card-text>
            </v-col>
          </v-row>
        </v-container>
      </v-card-text>
      <v-card-actions class="px-4 justify-start pl-8">
        <v-btn
          color="primary"
          @click="addLibrary()"
          :disabled="!field.name || field.options.length === 0 || loading"
          :loading="loading"
        >
          Save Library
        </v-btn>
        <v-btn text color="grey" @click="cancel">Cancel</v-btn>
      </v-card-actions>
    </v-card>
    <edit-option-modal
      activator="#edit-option-button"
      @optionUpdated="optionUpdated"
      :gallery="gallery"
      :not-trimming-library="isTrimmingLibrary"
      ref="optionModal"
    ></edit-option-modal>
  </v-dialog>
</template>

<script>
  import draggable from 'vuedraggable';
  import { mapGetters } from 'vuex';
  import {
    TiptapVuetify,
    Bold,
    ListItem,
    BulletList,
    OrderedList,
    History,
  } from 'tiptap-vuetify';
  import EditOptionModal from '@/components/form-builder/DialogEditFieldValue.vue';
  import _ from 'lodash';

  export default {
    name: 'TrimmingLibraryModal',
    components: {
      draggable,
      TiptapVuetify,
      EditOptionModal,
    },
    data() {
      return {
        isIos: false,
        isMobile: false,
        itemTypes: [
          {
            text: 'Selectable Option',
            icon: 'mdi-checkbox-marked-outline',
            caption: 'Standard option to be selected when filling in the form',
            value: 'SELECT',
          },
          {
            text: 'Header',
            icon: 'mdi-text-shadow',
            caption: 'A custom text header to break up the options',
            value: 'HEADER',
          },
          {
            text: 'Write-In Option',
            icon: 'mdi-form-textbox',
            caption:
              'An option that opens a text box to fill in a custom value',
            value: 'WRITE_IN',
          },
        ],
        option: {
          itemType: '',
          writeInContent: '',
          name: '',
          mfCode: '',
          image: null,
          hasDescription: false,
          description: '',
        },
        showOptionTypes: false,
        dialog: false,
        field: { name: '', options: [] },
        gallery: false,
        gallerySize: 'md',
        addItemMode: true,
        addItemBottom: true,
        isTiptapFocused: false,
        drag: false,
        extensions: [Bold, ListItem, BulletList, OrderedList, History],
        isInputFieldFocused: false,
        dragItem: false,
        loading: false,
        editing: false,
        isTrimmingLibrary: false,
        internalIsMaster: this.isMaster, // dynamic copy of prop
      };
    },
    props: {
      manu: {
        type: Object,
        default: () => {},
      },
      // parent component may indicate that the new library should be
      // master/global level (no manufacturer or store association).
      isMaster: {
        type: Boolean,
        default: false,
      },
    },
    computed: {
      ...mapGetters({
        storeId: 'storeId',
        isGalleryEnabled: 'isGalleryEnabled',
        // isLogicField: "isLogicField",
      }),
      isDescriptionEmpty() {
        if (!this.option.description) return true;

        const cleanDescription = this.option.description
          .replace(/<[^>]*>/g, '')
          .trim();

        return cleanDescription.length === 0;
      },
    },
    methods: {
      open(item = null) {
        // restore base prop value each time
        this.internalIsMaster = this.isMaster;

        if (item && item.id) {
          this.editing = true;
          this.field = _.cloneDeep(item);
          // determine master status from the existing record if possible
          this.internalIsMaster =
            !this.field.manufacturerId && !this.field.storeId;

          const hasGalleryOption = item.options?.some(
            (opt) => opt.image && opt.image.trim() !== ''
          );
          this.gallery = !!hasGalleryOption;
          const validSizes = ['xs', 'sm', 'md', 'lg'];
          const extra = item.extra?.trim();
          this.gallerySize = extra
            ? validSizes.find((size) =>
                extra
                  .split(',')
                  .map((s) => s.trim())
                  .includes(size)
              ) || 'md'
            : 'md';
        }
        this.dialog = true;
        this.showOptionTypes = true;
      },
      toggleAddItemMode(state) {
        this.addItemMode = state;
        this.addItemBottom = state;

        if (!state) {
          // Reset option fields only when state is false
          this.option.itemType = '';
          this.option.writeInContent = '';
          this.option.name = '';
          this.option.mfCode = '';
          this.option.image = null;
          this.option.hasDescription = false;
          this.option.description = '';
        }
      },
      addToOptionList(newField) {
        if (this.addItemBottom) {
          this.field.options.push(newField);
        } else {
          this.field.options.unshift(newField);
        }

        this.option.writeInContent = '';
        this.option.name = '';
        this.option.mfCode = '';
        this.option.image = null;
        this.option.image_url = null;
        this.option.hasDescription = false;
        this.option.description = '';
        this.$refs.optionName.focus();
      },
      selectOptionType(item) {
        this.showOptionTypes = false;

        // Assign the selected item's value, name, and icon to the option object
        this.option.itemType = item.value;
        this.option.name = item.name || null;
        this.option.icon = item.icon || null; // Add the icon
        this.option.hasDescription = false;
        this.option.description = '';
        this.option.status = 'publishedItem';

        this.$nextTick(() => {
          if (this.$refs.optionName) {
            this.$refs.optionName.focus();
          }
        });
      },
      handleChangeItemType(val) {
        if (this.option.itemType === 'WRITE_IN') {
          this.option.name = 'Other Custom Option';
        } else {
          this.option.name = '';
        }
        this.$nextTick(() => {
          this.$refs.optionType.blur();
          this.$refs.optionName.focus();
        });
        this.option.itemType = val;
      },
      addOption(event) {
        if (this.isTiptapFocused) {
          event.preventDefault(); // Prevent the Enter key from adding an item
          return;
        }
        if (this.option.name === '' || !this.option.itemType) {
          return;
        }
        let newField = {
          itemType: this.option.itemType,
          writeInContent: this.option.writeInContent,
          value: this.option.name,
          mfCode: this.option.mfCode,
          image: this.option.image,
          image_url: '',
          hasDescription: this.option.hasDescription,
          description: this.option.description,
          status: this.option.status,
        };
        if (newField.image) {
          const fr = new FileReader();
          fr.onload = () => {
            // @ts-ignore
            newField.image_url = fr.result;
            this.addToOptionList(newField);
          };
          fr.readAsDataURL(newField.image);
        } else {
          this.addToOptionList(newField);
        }
      },
      onFieldFocus() {
        this.isInputFieldFocused = true;
      },
      onFieldBlur() {
        this.isInputFieldFocused = false;
        this.isTiptapFocused = false;
      },
      triggerFileInput() {
        const fileInput =
          this.$refs.fileInput.$el.querySelector('input[type="file"]');
        if (fileInput) {
          fileInput.click();
        }
      },
      removeImage() {
        this.option.image = null;
        this.option.image_url = null; // Clear the preview
      },
      handleFileUpload() {
        const imageFile = this.option.image;

        // Auto-fill name if not already set
        if (imageFile && !this.option.name) {
          this.option.name = imageFile.name.split('.')[0]; // Set option name to the file name without extension
        }

        // Ensure we're working with a valid file
        if (imageFile) {
          const reader = new FileReader();

          // When the file is successfully read, set the image_url
          reader.onload = (e) => {
            this.$set(this.option, 'image_url', e.target.result); // Set the base64 string for preview
          };

          // Read the file as a data URL (base64 string)
          reader.readAsDataURL(imageFile);
        } else {
          // Clear the image_url if no file is selected
          this.option.image_url = null;
        }
      },
      async handleImgUpload(imagetobeuploaded) {
        const vm = this;
        const options = {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        };
        try {
          const formData = new FormData();
          formData.append('image', imagetobeuploaded);
          const resp = await vm.$http.post(
            '/garment/upload-image',
            formData,
            options
          );
          if (resp.status >= 200 && resp.status < 400 && resp.data.imgUrl) {
            const obj = {
              message: 'Image has been uploaded',
              color: 'info',
            };
            vm.$root.openSnackbar(obj);
            return resp.data;
          } else {
            const obj = {
              message: 'Error uploading image',
              color: 'error',
            };
            vm.$root.openSnackbar(obj);
            return false;
          }
        } catch (error) {
          const obj = {
            message:
              'Error: Image exceeds the maximum file size of 5 megabytes',
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async addLibrary() {
        const vm = this;
        const options = {
          headers: {
            'Content-Type': 'application/json',
          },
        };
        vm.loading = true;
        this.field;
        this.field.extra = this.gallerySize;
        try {
          for (const opt of vm.field.options) {
            if (opt.image instanceof File) {
              const resp = await vm.handleImgUpload(opt.image);
              if (resp.imgUrl) {
                opt.image = resp.imgUrl;
                opt.image_url = '';
              }
            }
          }
        } catch (err) {
          console.error(err.message);
        }

        this.field.options = this.field.options.map((o, i) => {
          o.displayOrder = i;
          return o;
        });
        // always attach manufacturer when provided; store only when on admin-settings
        // explicitly set manufacturerId/storeId to avoid stale values from
        // previous modal uses. If `manu` is not provided we want an explicit
        // null so the backend will create a global/admin library.
        // set IDs according to master flag first, then calculate payload
        if (vm.internalIsMaster) {
          vm.field.manufacturerId = null;
          vm.field.storeId = null;
        } else {
          vm.field.manufacturerId = vm.manu && vm.manu.id ? vm.manu.id : null;
          vm.field.storeId =
            vm.$route.name === 'admin-settings' ? vm.storeId : null;
        }

        // create a payload object so we can strip nulls and log
        const payload = { ...vm.field, isMaster: vm.internalIsMaster };
        if (payload.manufacturerId == null) delete payload.manufacturerId;
        if (payload.storeId == null) delete payload.storeId;

        console.debug('submitting trimming library', payload);
        try {
          if (vm.field.id) {
            const resp = await vm.$http.put(
              `/trimming-library/${vm.field.id}`,
              payload,
              options
            );
            const data = resp.data;
            this.$emit('libraryUpdated', data);
            const obj = {
              message: 'Library updated',
              color: 'info',
            };
            vm.$root.openSnackbar(obj);
          } else {
            const resp = await vm.$http.post(
              '/trimming-library/create',
              payload,
              options
            );
            const data = resp.data;
            this.$emit('libraryCreated', data);
            const obj = {
              message: 'Library created',
              color: 'info',
            };
            vm.$root.openSnackbar(obj);
          }
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        } finally {
          vm.loading = false;
          this.resetModal();
          this.dialog = false;
        }
      },
      cancel() {
        this.dialog = false;
        this.resetModal();
      },
      resetModal() {
        this.field = {
          name: '',
          options: [],
          manufacturerId: null,
          storeId: null,
        };
        this.option = {
          itemType: '',
          writeInContent: '',
          name: '',
          mfCode: '',
          image: null,
          hasDescription: false,
          description: '',
        };
        this.editing = false;
        this.gallery = false;
        // ensure internal flag resets to initial prop value
        this.internalIsMaster = this.isMaster;
      },
      editOption(param) {
        this.$refs.optionModal.open(param);
      },
      optionUpdated(option) {
        this.$forceUpdate();
      },
      removeOption(i) {
        this.field.options.splice(i, 1);
      },
    },
  };
</script>
<style lang="scss" scoped src="../../../../scss/formbuilder.scss"></style>
<style lang="scss" scoped>
  .desc-button::v-deep,
  .desc-button::v-deep * {
    transition: color 0.2s ease; //keeps desc btn from jumping on drag
  }

  .item-name {
    text-wrap: nowrap;
    text-overflow: ellipsis;
    overflow: hidden;
  }

  .left-align-label::v-deep {
    .v-input__prepend-outer,
    .v-input__control {
      display: flex;
      align-items: center; // Align icon and label vertically
    }

    .v-select__selections {
      flex-grow: 1;
      // margin-left: 10px; // Adjust space between the icon and label
    }

    .v-select__selection--comma {
      padding-left: 0 !important; // Ensure padding for the text
    }

    .v-label {
      left: -27px !important;
    }
  }

  .item-img {
    object-fit: contain;
  }

  .plus-minus-icon {
    margin: 3px -14px 0 -1px;
  }

  .caption {
    margin-top: 1px;
    margin-bottom: -3px;
    white-space: normal;
  }

  .v-list-item {
    &.sortable-ghost .image-thumb {
      visibility: hidden;
    }

    .image-thumb {
      border-radius: 4px !important;
    }
  }

  .v-list-item:not(.sortable-ghost):not(.sortable-drag):not(.sortable-chosen) {
    background: none !important;

    .v-list {
      background: none !important;
    }
  }

  .field-type::v-deep {
    .v-select__selection--comma {
      padding-bottom: 4px !important;
    }
  }

  nav::v-deep {
    will-change: auto;

    .v-navigation-drawer__append {
      z-index: 1 !important;
    }
  }

  .card_select {
    outline: 2px var(--v-primary-base) solid !important;
    outline-offset: -1px;
    border: 1px transparent solid !important;
    transition: none !important;
  }

  .v-card--link:focus:before {
    opacity: 0;
  }

  //transitions

  .fade-up1-enter-active,
  .fade-up1-leave-active,
  .fade-up2-enter-active,
  .fade-up2-leave-active {
    transition: all 0.7s ease;
  }

  .fade-up1-enter-active {
    transition-delay: 0s;
    width: 100%;
  }

  .fade-up2-enter-active {
    transition-delay: 0.3s;
    width: 100%;
  }

  .fade-up1-enter,
  .fade-up2-enter {
    opacity: 0;
    margin-top: 30px;
  }

  .fade-up1-enter-to,
  .fade-up2-enter-to {
    opacity: 1;
    margin-top: 0;
  }

  .fade-up1-leave-to,
  .fade-up2-leave-to {
    opacity: 0;
    margin-top: 20px;
  }

  .form-item::v-deep {
    .hover-toggle {
      visibility: hidden;
    }

    &:hover .hover-toggle {
      visibility: visible;
    }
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
