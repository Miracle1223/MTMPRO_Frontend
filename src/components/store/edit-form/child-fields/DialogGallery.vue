<template>
  <v-dialog
    v-model="isOpen"
    persistent
    :activator="activator"
    fullscreen
    content-class="overflow"
  >
    <v-card v-if="field">
      <v-card-title
        class="d-flex flex-row justify-space-between"
        :class="
          $vuetify.breakpoint.smAndUp
            ? 'headline pb-0 px-2'
            : $vuetify.breakpoint.xs
            ? 'headline pt-4 pb-0 px-5'
            : ''
        "
      >
        <v-row>
          <v-col cols="12" class="col-sm-7">
            <div class="text-capitalize">
              {{ field.name }}
            </div>
          </v-col>
        </v-row>
        <v-row class="d-flex justify-end mr-1">
          <v-btn depressed dark color="primary" @click="cancel">Done</v-btn>
        </v-row>
      </v-card-title>
      <!-- <v-card-subtitle class="pt-4 pb-5 px-3 manf-code" v-if="showManuCode">
        {{ field.mfCode }}
      </v-card-subtitle> -->
      <v-card-text class="custom-scroll">
        <v-row>
          <v-col class="col-4">
            <v-row no-gutters>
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
                  flat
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
                  flat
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
          <v-col class="col-4 d-flex justify-center align-center">
            <v-card
              @click="mode = true"
              outlined
              :class="{ mode_select: mode === true }"
              style="width: 60px"
              class="text-center pa-1 hover-card-border mr-2"
            >
              <v-card-text class="pa-0">All</v-card-text>
            </v-card>
            <v-card
              @click="mode = false"
              :disabled="
                settings == null ||
                (Array.isArray(settings) && settings.length == 0)
              "
              outlined
              :class="{ mode_select: mode === false }"
              class="text-center pa-1 hover-card-border"
            >
              <v-card-text class="pa-0">Selected</v-card-text>
            </v-card>
          </v-col>
          <v-col class="col-4 d-flex justify-center align-center">
            <v-text-field
              :dense="$vuetify.breakpoint.xsOnly"
              v-on:keydown.enter.prevent
              outlined
              placeholder="Search Options"
              v-model="search"
              hide-details
              class="search-options d-flex"
              prepend-inner-icon="mdi-magnify"
            ></v-text-field>
          </v-col>
        </v-row>
        <template v-if="field.inputType == 'SINGLE_SELECT'">
          <template v-for="(data, gi) in selectOptions">
            <v-card-subtitle
              v-if="data.header"
              :key="'header' + gi"
              class="caps pl-8 pt-8 pb-2"
            >
              {{ data.header.value }}

              <!-- manf code -->
              <div class="header-manf-code" v-if="showManuCode">
                {{ data.header.mfCode }}
              </div>
            </v-card-subtitle>
            <v-row class="mt-3 mb-7" :key="'row' + gi">
              <v-col
                v-for="(op, index) in data.options"
                v-show="isVisible(op, op.index)"
                :key="'option' + index"
                tabindex="-1"
                :class="
                  gallerySize == 'xs'
                    ? 'col-md-3 col-sm-3'
                    : gallerySize == 'sm'
                    ? 'col-md-4 col-sm-4'
                    : gallerySize == 'md'
                    ? 'col-md-6 col-sm-6'
                    : gallerySize == 'lg'
                    ? 'col-md-12'
                    : ''
                "
              >
                <v-card
                  :input-value="active"
                  @click="selectSingle(op.index)"
                  flat
                  style="border: 1px solid transparent"
                  class="hover-card-border"
                  :class="
                    ({ 'gallery-selected': op.index === settings },
                    gallerySize == 'xs'
                      ? 'pa-2'
                      : gallerySize == 'sm' && $vuetify.breakpoint.smAndDown
                      ? 'pa-5'
                      : gallerySize == 'sm' && $vuetify.breakpoint.mdAndUp
                      ? 'pa-7'
                      : gallerySize == 'md'
                      ? 'pa-10'
                      : gallerySize == 'lg'
                      ? 'pa-12'
                      : '')
                  "
                  :ripple="false"
                >
                  <div
                    :class="
                      $vuetify.breakpoint.smAndDown ? 'pt-1 px-1' : 'pt-2 px-2'
                    "
                  >
                    <!-- checkmark -->
                    <v-slide-y-reverse-transition>
                      <div
                        v-if="op.index === settings"
                        style="
                          position: absolute;
                          top: 4px;
                          left: 4px;
                          z-index: 2;
                        "
                      >
                        <v-icon size="26" color="primary">
                          mdi-check-circle
                        </v-icon>
                        <v-icon
                          size="24"
                          color="white"
                          style="position: absolute; left: 1px; top 1px; margin-top: 2px; z-index: -1"
                        >
                          mdi-circle
                        </v-icon>
                      </div>
                    </v-slide-y-reverse-transition>
                    <!-- Adjust imge height based on sm md lg -->
                    <div
                      v-if="op.itemType !== 'WRITE_IN'"
                      style="
                        background-size: contain;
                        background-position: center;
                      "
                      :style="
                        (gallerySize == 'xs'
                          ? 'height:90px;'
                          : gallerySize == 'sm' && $vuetify.breakpoint.smAndDown
                          ? 'height:114px;'
                          : gallerySize == 'sm' && $vuetify.breakpoint.mdAndUp
                          ? 'height:120px;'
                          : gallerySize == 'md'
                          ? 'height: 220px;'
                          : gallerySize == 'lg'
                          ? 'height: 500px;'
                          : '') +
                        'background-image: url(' +
                        op.image +
                        ')'
                      "
                    ></div>
                    <v-card-text class="py-1 px-0 text-center">
                      <div>{{ op.value }}</div>
                      <!-- manf code -->
                      <div class="manf-code" v-if="showManuCode">
                        {{ op.mfCode }}
                      </div>
                      <div v-if="op.itemType === 'WRITE_IN'">
                        <write-in-option
                          :option="op"
                          :disabled="op.index !== settings"
                        />
                      </div>
                      <div
                        v-if="op.itemType === 'SELECT' && op.hasDescription"
                        v-html="op.description"
                      ></div>
                    </v-card-text>
                  </div>
                </v-card>
              </v-col>
            </v-row>
          </template>
        </template>
        <template v-else-if="field.inputType == 'MULTI_SELECT'">
          <template v-for="(data, gi) in selectOptions">
            <v-card-subtitle
              v-if="data.header"
              :key="'header' + gi"
              class="caps pl-8 pt-8 pb-2"
            >
              {{ data.header.value }}

              <!-- manf code -->
              <div class="header-manf-code" v-if="showManuCode">
                {{ data.header.mfCode }}
              </div>
            </v-card-subtitle>
            <v-row class="mt-3 mb-7" :key="'row' + gi">
              <v-col
                v-for="(op, index) in data.options"
                v-show="isVisible(op, op.index)"
                :key="index"
                tabindex="-1"
                :class="
                  gallerySize == 'xs'
                    ? 'col-md-3 col-sm-3'
                    : gallerySize == 'sm'
                    ? 'col-md-4 col-sm-4'
                    : gallerySize == 'md'
                    ? 'col-md-6 col-sm-6'
                    : gallerySize == 'lg'
                    ? 'col-md-12'
                    : ''
                "
              >
                <v-card
                  :input-value="active"
                  @click="selectMulti(op.index)"
                  flat
                  style="border: 1px solid transparent"
                  class="hover-card-border"
                  :class="{
                    'gallery-selected': settings.indexOf(op.index) >= 0,
                  }"
                  :ripple="false"
                >
                  <div
                    :class="
                      $vuetify.breakpoint.smAndDown ? 'pt-1 px-1' : 'pt-2 px-2'
                    "
                  >
                    <!-- checkmark -->
                    <div
                      style="
                        position: absolute;
                        top: 4px;
                        left: 4px;
                        z-index: 2;
                      "
                    >
                      <v-icon
                        v-if="settings.indexOf(op.index) >= 0"
                        size="26"
                        color="primary"
                        style="z-index: 1"
                      >
                        mdi-checkbox-marked
                      </v-icon>
                      <v-icon
                        size="24"
                        color="grey lighten-2"
                        style="position: absolute; left: 1px; top 1px; z-index: 0"
                      >
                        mdi-checkbox-blank-outline
                      </v-icon>
                      <v-icon
                        size="24"
                        color="white"
                        style="position: absolute; left: 1px; top 1px; z-index: -1"
                      >
                        mdi-checkbox-blank
                      </v-icon>
                    </div>
                    <!-- Adjust imge height based on sm md lg -->
                    <div
                      v-if="op.itemType !== 'WRITE_IN'"
                      style="
                        background-size: contain;
                        background-position: center;
                      "
                      :style="
                        (gallerySize == 'xs'
                          ? 'height:100px;'
                          : gallerySize == 'sm'
                          ? 'height:100px;'
                          : gallerySize == 'md'
                          ? 'height: 220px;'
                          : gallerySize == 'lg'
                          ? 'height: 400px;'
                          : '') +
                        'background-image: url(' +
                        op.image +
                        ')'
                      "
                    ></div>
                    <v-card-text class="py-1 px-0 text-center">
                      <div>{{ op.value }}</div>
                      <!-- manf code -->
                      <div class="manf-code" v-if="showManuCode">
                        {{ op.mfCode }}
                      </div>
                      <div v-if="op.itemType === 'WRITE_IN'">
                        <write-in-option
                          :option="op"
                          :disabled="settings.indexOf(op.index) === -1"
                        />
                      </div>
                      <div
                        v-if="op.itemType === 'SELECT' && op.hasDescription"
                        v-html="op.description"
                      ></div>
                    </v-card-text>
                  </div>
                </v-card>
              </v-col>
            </v-row>
          </template>
        </template>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
  import { getSelectOptionItems, isNotNullish } from '@/utils/utils';
  import WriteInOption from '@/components/store/edit-form/child-fields/WriteInOption.vue';

  export default {
    props: {
      activator: String,
      showManuCode: {
        type: Boolean,
        default: false,
      },
    },
    components: {
      WriteInOption,
    },
    data() {
      return {
        isOpen: false,
        isAll: true,
        field: null,
        gallerySize: 'xs',
        search: '',
        mode: true, // true for all, false for selected
        active: '',
        settings: null,
        selectOptions: [],
      };
    },
    watch: {
      settings() {
        this.update();
      },
    },
    methods: {
      update() {
        let updatedVal = this.field;
        updatedVal['selected'] = this.settings;
        this.$emit('update', updatedVal, true);
      },
      open(field) {
        this.selectOptions = getSelectOptionItems(field.options);
        this.field = field;
        this.mode = true;

        const arr = (field.extra || '').split(',');
        this.gallerySize = arr[1] || 'md';
        if (field.inputType == 'MULTI_SELECT') {
          this.settings = this.field.selected || [];
          if (this.settings.length) {
            this.mode = false;
            this.gallerySize = 'lg';
          }
        } else {
          this.settings = this.field.selected;
          if (isNotNullish(this.settings)) {
            this.mode = false;
            this.gallerySize = 'lg';
          }
        }

        this.isOpen = true;
      },
      cancel() {
        this.isOpen = false;
      },
      isVisible(opt, index) {
        if (!this.mode) {
          if (this.field.inputType == 'MULTI_SELECT') {
            if (this.settings.indexOf(index) == -1) {
              return false;
            }
          } else {
            if (this.settings != index) {
              return false;
            }
          }
        }
        const regex = new RegExp(this.search, 'i');
        const value = opt.value || '';
        const mfCode = opt.mfCode || '';
        return value.search(regex) >= 0 || mfCode.search(regex) >= 0;
      },
      selectSingle(index) {
        if (this.settings == index) {
          this.settings = undefined;
        } else {
          this.settings = index;
        }
      },
      selectMulti(index) {
        let pos = this.settings.indexOf(index);
        if (pos == -1) {
          this.settings.push(index);
        } else {
          this.settings.splice(pos, 1);
        }
      },
    },
  };
</script>
<style scoped lang="scss">
  .overflow {
    overflow: scroll;
  }
  .card_select {
    outline: 2px var(--v-primary-base) solid !important;
    outline-offset: -1px;
    border: 1px transparent solid !important;
    transition: none !important;
  }
  .mode_select {
    outline: 2px var(--v-primary-base) solid !important;
    outline-offset: -1px;
    border: 1px transparent solid !important;
    transition: none !important;
  }
</style>
