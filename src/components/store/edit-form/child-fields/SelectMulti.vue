<template>
  <div>
    <template v-if="$vuetify.breakpoint.smAndUp && galleryView">
      <!--  && isGalleryEnabled -->
      <template v-for="(data, gi) in selectOptions">
        <v-card-subtitle
          v-if="data.header"
          :key="'header' + gi"
          class="caps pl-0 pt-8 pb-0"
        >
          {{ data.header.value }}

          <!-- manf code -->
          <div class="header-manf-code" v-if="showManuCode">
            {{ data.header.mfCode }}
          </div>
        </v-card-subtitle>
        <v-row class="mt-3 mb-7" :key="'row' + gi">
          <template v-for="(op, index) in data.options">
            <v-col
              v-if="isVisible(op)"
              :key="'option' + index"
              tabindex="-1"
              class="d-flex"
              :class="galleryColumns"
            >
              <v-card
                :input-value="active"
                @click="select(op)"
                @keydown.enter="handleEnter(op)"
                flat
                class="d-flex flex-column align-stretch w-100 gallery-card"
                :class="[
                  settings.indexOf(op.id) >= 0 ||
                  settings.indexOf(op.index) >= 0
                    ? 'gallery-selected'
                    : '',
                  $vuetify.breakpoint.smAndDown ? 'pt-1 px-1' : 'pt-2 px-2',
                  op.itemType === 'WRITE_IN'
                    ? 'justify-center write-in-background'
                    : '',
                ]"
                :ripple="false"
              >
                <!--  settings.indexOf(op.index) >= 0 ? 'gallery-selected' : '', -->
                <!-- checkmark -->

                <v-icon
                  v-if="
                    settings.indexOf(op.id) >= 0 ||
                    settings.indexOf(op.index) >= 0
                  "
                  size="24"
                  color="primary"
                  class="checkmark-active"
                >
                  mdi-checkbox-marked
                </v-icon>
                <v-icon
                  v-else
                  class="checkmark-empty"
                  size="24"
                  color="grey lighten-2"
                >
                  mdi-checkbox-blank-outline
                </v-icon>
                <v-icon class="checkmark-background" size="24" color="white">
                  mdi-checkbox-blank
                </v-icon>

                <!-- Gallery Image -->
                <gallery-image
                  v-if="op.itemType !== 'WRITE_IN'"
                  :image="op.image"
                  :gallerySize="gallerySize"
                />
                <v-card-text
                  class="gallery-text py-1 px-0 text-center d-flex justify-center flex-column"
                  :class="[
                    op.itemType === 'WRITE_IN' ? 'mt-n4' : '',
                    getGalleryTextStyle(op),
                  ]"
                >
                  <div class="black--text" style="font-size: 0.9rem">
                    {{ op.value }}
                  </div>
                  <ItemListChip
                    v-if="op.status === 'draftItem'"
                    name="Draft Item"
                    color="draft"
                    class="align-self-center"
                  />
                  <!-- manf code -->
                  <div class="manf-code" v-if="showManuCode">
                    {{ op.mfCode }}
                  </div>
                  <!-- Write In -->
                  <div
                    v-if="op.itemType === 'WRITE_IN'"
                    class="mt-2"
                    :class="
                      gallerySize === 'md'
                        ? 'px-4'
                        : gallerySize === 'lg'
                        ? 'px-10'
                        : ''
                    "
                  >
                    <write-in-option
                      :option="op"
                      :disabled="
                        settings.indexOf(op.id) === -1 ||
                        settings.indexOf(op.index) === -1
                      "
                      @content-changed="dataChanged = true"
                      @update-option="$emit('update-option')"
                    />
                  </div>
                  <!-- Description -->
                  <div
                    v-if="op.itemType === 'SELECT' && op.hasDescription"
                    v-html="op.description"
                    class="item-description gallery"
                  ></div>
                </v-card-text>
              </v-card>
            </v-col>
          </template>
        </v-row>
      </template>
    </template>
    <!-- Standard List -->
    <template v-else>
      <v-list
        flat
        class="pb-0 py-0 padded"
        :class="$vuetify.breakpoint.xsOnly ? 'mx-n7 mt-n3' : 'ml-n4 mr-n8 mt-6'"
      >
        <v-list-item-group v-model="settings" :multiple="true" class="options">
          <div v-for="(op, index) in item.options" :key="'opt' + index">
            <v-card-subtitle
              v-if="op.itemType === 'HEADER'"
              class="caps pl-8 pt-8 pb-2"
            >
              {{ op.value }}
              <ItemListChip
                v-if="op.status === 'draftItem'"
                name="Draft Item"
                color="draft"
                class="text-none no-letter-spacing"
              />
              <!-- manf code -->
              <div class="header-manf-code" v-if="showManuCode">
                {{ op.mfCode }}
              </div>
            </v-card-subtitle>
            <v-list-item
              v-else-if="isVisible(op)"
              :value="op.id"
              @keydown.enter="handleEnter(op)"
              tabindex="-1"
              class="pl-4 d-flex align-center"
              v-ripple="{ class: `primary--text`, center: true }"
            >
              <template v-slot:default="{ active }">
                <v-list-item-action
                  :class="{
                    'list-item-has-write-in': op.itemType === 'WRITE_IN',
                  }"
                >
                  <v-checkbox
                    :input-value="active"
                    color="primary"
                  ></v-checkbox>
                </v-list-item-action>
                <v-list-item-content>
                  <div class="d-flex align-center" style="gap: 16px">
                    <div>
                      <div>{{ op.value }}</div>
                      <div class="manf-code" v-if="op.showManuCode">
                        {{ op.mfCode }}
                      </div>
                    </div>
                    <ItemListChip
                      v-if="op.status === 'draftItem'"
                      name="Draft Item"
                      color="draft"
                    />
                    <div v-if="op.itemType === 'WRITE_IN'" class="ml-auto">
                      <write-in-option
                        :option="op"
                        :disabled="!active"
                        @content-changed="dataChanged = true"
                        @update-option="$emit('update-option')"
                      />
                    </div>
                  </div>
                  <!-- Description -->
                  <v-card-text
                    v-if="op.itemType === 'SELECT' && op.hasDescription"
                    v-html="op.description"
                    class="item-description"
                  ></v-card-text>
                </v-list-item-content>
              </template>
            </v-list-item>
          </div>
        </v-list-item-group>
      </v-list>
    </template>
    <!-- <div class="w-100 text-right">
      <v-btn depressed text v-if="showclear" @click="(settings = []), update()">
        <v-icon left>mdi-close</v-icon>
        Clear</v-btn
      >
    </div> -->
    <v-card
      v-ripple="{ center: true, class: 'black--text' }"
      class="align-center justify-center"
      :class="$vuetify.breakpoint.xsOnly ? 'd-none' : 'd-flex'"
      style="
        height: 54px;
        width: 100%;
        margin: 30px 3px 3px 3px;
        overflow: hidden;
        cursor: pointer;
      "
      max-width="200"
      @click="$emit('next')"
    >
      Next
      <v-icon class="ml-2">mdi-arrow-right-bottom</v-icon>
    </v-card>
  </div>
</template>

<script>
  import mixin from '@/utils/mixin';
  import { mapGetters } from 'vuex';
  import { getSelectOptionItems } from '@/utils/utils';
  import WriteInOption from '@/components/store/edit-form/child-fields/WriteInOption.vue';
  import GalleryImage from './components/GalleryImage.vue';
  import ItemListChip from '@/components/form-builder/ItemListChip.vue';

  export default {
    name: 'EditDesignMultipleSelectField',
    components: {
      WriteInOption,
      GalleryImage,
      ItemListChip,
    },
    mixins: [mixin],
    props: {
      item: {
        type: Object,
        default: () => {},
      },
      showclear: {
        type: Boolean,
        default: true,
      },
      showManuCode: {
        type: Boolean,
        default: false,
      },
      search: {
        type: String,
        default: '',
      },
    },
    data() {
      return {
        galleryView: true,
        gallerySize: 'sm',
        settings: [],
        initialVal: null,
        active: '',
        selectOptions: [],
        dataChanged: false,
      };
    },
    mounted() {
      this._isSettingDefault = true;
      this.setDefault();
      this._isSettingDefault = false;
    },
    watch: {
      settings() {
        if (this._isSettingDefault) return;
        this.update();
      },
    },
    computed: {
      ...mapGetters({
        isGalleryEnabled: 'isGalleryEnabled',
      }),
      galleryColumns() {
        switch (this.gallerySize) {
          case 'xs':
            return 'col-md-3 col-sm-3';
          case 'sm':
            return 'col-md-4 col-sm-4';
          case 'md':
            return 'col-md-6 col-sm-6';
          case 'lg':
            return 'col-md-12';
          default:
            return '';
        }
      },
    },
    methods: {
      getGalleryTextStyle(op) {
        if (op.itemType !== 'WRITE_IN') return '';
        let baseClass = 'mt-n4';
        switch (this.gallerySize) {
          case 'xs':
            return `${baseClass} writeInXs`;
          case 'sm':
            return this.$vuetify.breakpoint.smAndDown
              ? `${baseClass} writeInSmBreakpoint-sm`
              : `${baseClass} writeInSm`;
          case 'md':
            return `${baseClass} writeInMd`;
          case 'lg':
            return `${baseClass} writeInLg`;
          default:
            return baseClass;
        }
      },
      handleEnter(op) {
        if (!this.settings.includes(op.id)) {
          this.settings.push(op.id);
        }
      },
      update() {
        let updatedVal = this.item;
        updatedVal['selected'] = this.settings;
        this.$emit('update', updatedVal);
      },
      setDefault() {
        this.parseExtraField(this.item);
        if (Object.keys(this.item).length) {
          if (
            this.item.selected === undefined ||
            this.item.selected === null ||
            this.item.selected == ''
          ) {
            this.item.selected = [];
          }
          let selectedOption = this.item.selected
            .map((selection) => {
              if (
                typeof selection === 'number' &&
                this.item.options[selection]
              ) {
                return this.item.options[selection].id; // Return the id from the index
              } else if (
                typeof selection === 'string' ||
                typeof selection === 'number'
              ) {
                const matchingOption = this.item.options.find(
                  (option) => option.id === selection
                );
                if (matchingOption) {
                  return matchingOption.id; // Return the matching id
                }
              }
              return null;
            })
            .filter((id) => id != null);

          this.settings = this.item.selected ? selectedOption : [];
          // this.initialVal = this.item.selected ? this.item.selected : [-1];
          const typeOfSelectedVal = typeof this.item.selected;
          if (typeOfSelectedVal !== 'object') {
            this.initialVal = [-1];
          } else {
            this.initialVal = this.item.selected ? selectedOption : [-1];
          }
          this.$forceUpdate();
        }
        if (this.galleryView) {
          this.selectOptions = getSelectOptionItems(this.item.options);
        }
      },
      parseExtraField(field) {
        const arr = (field.extra || '').split(',');
        this.galleryView = arr[0] == 'gallery';
        this.gallerySize = arr[1] || 'md';
        // this.hint = arr[2] == "display";
      },
      select(op) {
        let pos = this.settings.indexOf(op.id);
        if (pos == -1) {
          this.settings.push(op.id);
        } else {
          this.settings.splice(pos, 1);
        }
      },
      setValue(value) {
        this.settings = value;
      },
      isVisible(opt) {
        const regex = new RegExp(this.search, 'i');
        const value = opt.value || '';
        const mfCode = opt.mfCode || '';
        return value.search(regex) >= 0 || mfCode.search(regex) >= 0;
      },
    },
  };
</script>

<style lang="scss" scoped src="../../../../scss/editform.scss"></style>
<style lang="scss" scoped>
  .checkmark-empty,
  .checkmark-background {
    position: absolute;
    top: 4px;
    left: 4px;
  }

  .checkmark-empty {
    z-index: 1;
  }

  .checkmark-background {
    z-index: 0;
  }

  .checkmark-active {
    position: absolute;
    top: 4px;
    left: 4px;
    z-index: 2;
  }

  .link-button.list::v-deep .v-btn__content {
    margin-top: -2px !important;
  }

  .v-input--checkbox::v-deep .mdi-checkbox-marked::before {
    font-size: 24px;
  }

  .v-input--checkbox::v-deep .mdi-checkbox-blank-outline::before {
    font-size: 24px;
  }

  .no-letter-spacing {
    letter-spacing: normal !important;
  }
</style>
