<template>
  <div>
    <template v-if="$vuetify.breakpoint.smAndUp && galleryView">
      <!-- && (isGalleryEnabled || $auth.isGlobalAdmin) -->
      <div v-for="(data, gi) in selectOptions" :key="gi" class="items-list">
        <v-card-subtitle
          v-if="data.header"
          class="caps pl-0 pt-8 pb-0 list-header"
        >
          {{ data.header.value }}

          <!-- manf code -->
          <div class="header-manf-code" v-if="showManuCode">
            {{ data.header.mfCode }}
          </div>
        </v-card-subtitle>
        <v-row class="mt-3 mb-7">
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
                @click="select(op, $event)"
                @keydown.enter="handleEnter(op)"
                flat
                style="border: 1px solid transparent"
                class="d-flex flex-column align-stretch w-100 gallery-card"
                :class="[
                  op.id === settings ? 'gallery-selected' : '',
                  $vuetify.breakpoint.smAndDown ? 'pt-1 px-1' : 'pt-2 px-2',
                  op.itemType === 'WRITE_IN'
                    ? 'justify-center write-in-background'
                    : '',
                ]"
                :ripple="false"
              >
                <!-- op.index === settings ? 'gallery-selected' : '', -->
                <!-- checkmark -->
                <v-fade-transition>
                  <div
                    v-if="op.id === settings"
                    style="position: absolute; top: 4px; left: 4px; z-index: 2"
                  >
                    <div class="d-flex align-center justify-center">
                      <v-icon
                        class="d-flex"
                        size="23"
                        color="primary"
                        style="left: 5px; margin-top: 5px; z-index: 2"
                      >
                        mdi-check-circle
                      </v-icon>
                      <v-icon
                        size="23"
                        color="white"
                        style="
                          position: absolute;
                          left: 6px;
                          margin-top: 6px;
                          z-index: 1;
                        "
                      >
                        mdi-circle
                      </v-icon>
                    </div>
                  </div>
                </v-fade-transition>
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
                      :disabled="op.id !== settings"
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
                  <!-- link button -->
                  <div
                    v-if="isLinkedOption(op) && isLinkedEnabled && !bTemplate"
                  >
                    <v-btn
                      :block="
                        $vuetify.breakpoint.smOnly &&
                        (gallerySize === 'xs' ||
                          gallerySize === 'sm' ||
                          gallerySize === 'md')
                      "
                      depressed
                      class="my-1 link-button list"
                      @click="handleApply"
                      :disabled="!isLinkedOptionSelected(op)"
                      :color="applied ? 'success' : ''"
                    >
                      <span v-if="applied">Connection Applied</span>
                      <span v-else>Apply Connection</span>
                      <v-icon v-if="applied" size="17" right>
                        mdi-checkbox-multiple-marked
                      </v-icon>
                      <v-icon
                        v-else-if="!$vuetify.breakpoint.smOnly"
                        size="17"
                        right
                      >
                        mdi-link-box-variant
                      </v-icon>
                    </v-btn>
                  </div>
                </v-card-text>
              </v-card>
            </v-col>
          </template>
        </v-row>
      </div>
    </template>
    <!-- Standard List -->
    <template v-else>
      <v-list
        flat
        class="py-0 padded"
        :class="$vuetify.breakpoint.xsOnly ? 'mx-n7 mt-n3' : 'ml-n5 mr-n4 mt-6'"
      >
        <v-list-item-group v-model="settings" :multiple="false" class="options">
          <div
            v-for="(op, index) in item.options"
            :key="'opt' + index"
            class="item-list"
          >
            <v-card-subtitle
              v-if="op.itemType === 'HEADER'"
              class="caps pb-2 list-header"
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
              @click="select(op, $event)"
              @keydown.enter="handleEnter(op)"
              :value="op.id"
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
                    style="z-index: 2; position: relative"
                  ></v-checkbox>
                </v-list-item-action>
                <v-list-item-content>
                  <div class="d-flex align-center" style="gap: 16px">
                    <div>
                      <div>{{ op.value }}</div>
                      <div class="manf-code" v-if="showManuCode && op.mfCode">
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
                <!-- <v-list-item-content
                  class="d-flex align-center"
                  v-if="isLinkedOption(op) && !bTemplate"
                >
                  <v-list-item-action>
                    <v-btn
                      text
                      class="link-button list"
                      @click.stop="handleApply"
                      v-if="isLinkedOption(op) && isLinkedEnabled"
                      :disabled="!isLinkedOptionSelected(op)"
                      large
                      :color="applied ? 'success' : ''"
                    >
                      <span v-if="applied">Applied</span>
                      <span v-else>Apply Connection</span>
                      <v-icon v-if="applied" size="24" right
                        >mdi-checkbox-multiple-marked</v-icon
                      >
                      <v-icon v-else size="26" right>mdi-link-box-variant</v-icon>
                    </v-btn>
                  </v-list-item-action>
                </v-list-item-content> -->
              </template>
            </v-list-item>
          </div>
        </v-list-item-group>
      </v-list>
    </template>
    <v-fade-transition>
      <div
        v-if="hasLinkedOption && isLinkedEnabled && !bTemplate"
        class="connected-measurement-wrapper"
        :class="$vuetify.breakpoint.smAndUp ? 'smAndUp' : 'xs'"
      >
        <connected-measurements-child-field-info
          :fields="fields"
          :linkedItem="linkedItem"
          @overwrite="handleShowOverwriteModal"
        />
      </div>
    </v-fade-transition>
    <!-- 
    <div class="w-100 text-right">
      <v-btn
        depressed
        text
        v-if="showclear"
        @click="(settings = null), update()"
        class="mr-12"
      >
        <v-icon left>mdi-close</v-icon>
        Clear
      </v-btn>
    </div> -->
    <overwrite-modal
      ref="overwriteModal"
      @apply-to-empty="applyToEmpty"
      @overwrite="applyToLinked"
      :curVal="optionName"
      :items="fields"
      :linkedItem="linkedItem"
    ></overwrite-modal>
  </div>
</template>

<script>
  import { globalErrorShow } from '@/utils/utils';
  import OverwriteModal from '@/components/store/edit-form/child-fields/OverwriteConnectedMeasurementsModal.vue';
  import mixin from '@/utils/mixin';
  import { mapActions, mapGetters } from 'vuex';
  import { getApplyQueue } from '@/utils/connectedMeasurementsMixin';
  import { getSelectOptionItems, isNullish } from '@/utils/utils';
  import ConnectedMeasurementsChildFieldInfo from '@/components/store/edit-form/child-fields/ConnectedMeasurementsChildFieldInfo.vue';
  import WriteInOption from '@/components/store/edit-form/child-fields/WriteInOption.vue';
  import GalleryImage from './components/GalleryImage.vue';
  import ItemListChip from '@/components/form-builder/ItemListChip.vue';

  export default {
    name: 'EditDesignSelectField',
    components: {
      ConnectedMeasurementsChildFieldInfo,
      OverwriteModal,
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
      linked: {
        type: Array,
        default: () => [],
      },
      garmentId: {
        type: Number,
        default: 0,
      },
      bAutoLink: {
        type: Boolean,
        default: false,
      },
      bAutoNext: {
        type: Boolean,
        default: true,
      },
      bTemplate: {
        type: Boolean,
        default: false,
      },
      previewMode: {
        type: Boolean,
        default: false,
      },
      trimmingLibraries: {
        type: Array,
        default: () => [],
      },
    },
    data() {
      return {
        galleryView: true,
        gallerySize: 'sm',
        settings: null,
        initialVal: null,
        hint: true,
        active: '',
        curLinkedField: null,
        applied: false,
        applying: false,
        fields: [],
        timer: null,
        progress: 0,
        startTimer: false,
        linkedItem: null,
        selectOptions: [],
        dataChanged: false,
      };
    },
    mounted() {
      if (!this.bTemplate && !this.previewMode) {
        this.setLinkedItem();
      }
      //TIMER
      this.timer = setInterval(() => {
        if (!this.bAutoNext) {
          return;
        }
        if (this.startTimer) {
          this.progress += 15; //2.5
        }
        if (this.progress > 100) {
          this.$emit('next');
        }
      }, 50); //3.8actual timer
      this.item.options.sort((a, b) => {
        return a.displayOrder - b.displayOrder;
      });

      // expand trimming libraries
      if (
        Array.isArray(this.trimmingLibraries) &&
        this.trimmingLibraries.length
      ) {
        this.item.options = this.expandTrimmingLibraries(
          this.item.options,
          this.trimmingLibraries
        );
      }

      this._isSettingDefault = true;
      this.setDefault();
      this._isSettingDefault = false;
      if (this.galleryView) {
        this.selectOptions = getSelectOptionItems(this.item.options);
      }
    },
    beforeDestroy() {
      clearInterval(this.timer);
      if (typeof this.settings !== 'number') {
        return;
      }

      const op = this.item.options.find(
        (option) => option.id === this.settings
      );
      if (
        op &&
        this.bAutoLink &&
        !this.applied &&
        this.isLinkedOption(op) &&
        this.initialVal !== this.settings
      ) {
        this.applyToEmpty(true);
      }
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
        isLinkedEnabled: 'isLinkedEnabled',
        ongoingCustomer: 'ongoingCustomer',
        storeId: 'storeId',
        isApplying: 'isApplying',
      }),
      optionName() {
        if (typeof this.settings === 'number' && this.settings > -1) {
          const option = this.item.options.find(
            (option) => option.id === this.settings
          );
          return option ? option.value : '';
        }
        return '';
      },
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
      hasLinkedOption() {
        if (typeof this.settings !== 'number' || this.settings === -1) {
          return false;
        }
        if (!this.curLinkedField || !this.curLinkedField.fieldOption) {
          return false;
        }
        const op = this.item.options.find(
          (option) => option.id === this.settings
        );
        return this.curLinkedField.fieldOption.id === op.id;
      },
    },
    methods: {
      ...mapActions(['setIsApplying']),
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
        this.settings = op.id;
      },
      update() {
        let updatedVal = this.item;
        updatedVal['selected'] = this.settings;
        this.$emit('update', updatedVal);
      },
      setValue(value) {
        this.settings = value;
      },
      async handleApply() {
        const vm = this;
        try {
          await vm.checkLinkedFields();
          if (vm.fields.length) {
            vm.handleShowOverwriteModal();
          } else {
            vm.applyToLinked();
          }
        } catch (error) {
          const obj = {
            message: `${error.message}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      setDefault() {
        this.parseExtraField(this.item);
        this.getDefaultField();
        if (Object.keys(this.item).length) {
          const selectedOptionExists =
            this.item.selected != null &&
            this.item.selected !== undefined &&
            this.item.selected !== '' &&
            this.item.selected !== -1 &&
            (this.item.options.some(
              (option) => option.id == this.item.selected
            ) ||
              (typeof this.item.selected === 'number' &&
                this.item.selected >= 0 &&
                this.item.options.length > this.item.selected));
          if (!selectedOptionExists) {
            this.settings = '';
          } else {
            this.settings = this.getIdFromItem(this.item);
          }
          const typeOfSelectedVal = typeof this.item.selected;
          if (typeOfSelectedVal !== 'number') {
            // this.initialVal = this.item.selected ? this.item.selected : -1;
            this.initialVal = -1;
          } else {
            this.initialVal = selectedOptionExists
              ? this.getIdFromItem(this.item)
              : -1;
          }
          this.$forceUpdate();
        }
      },
      getDefaultField() {
        this.linked.some((data) => {
          this.curLinkedField = data.fields.find(
            (f) => f.field.id === this.item.id
          );
          return this.curLinkedField;
        });
      },
      expandTrimmingLibraries(options, libraries) {
        const expanded = [];

        const sortedInputOptions = [...options].sort(
          (a, b) => a.displayOrder - b.displayOrder
        );

        for (const opt of sortedInputOptions) {
          if (opt.itemType === 'TRIMMING_LIBRARY') {
            const library = libraries.find((l) => l.id === opt.appendLibraryId);
            if (!library || !Array.isArray(library.options)) continue;

            const sortedLibOptions = [...library.options].sort(
              (a, b) => a.displayOrder - b.displayOrder
            );

            for (const libOpt of sortedLibOptions) {
              expanded.push({
                ...libOpt,
              });
            }
            continue;
          }
          expanded.push(opt);
        }

        return expanded.map((item, index) => ({
          ...item,
          displayOrder: index,
        }));
      },

      isLinkedOption(op) {
        if (!this.curLinkedField || !this.curLinkedField.fieldOption) {
          return;
        }
        return this.curLinkedField.fieldOption.id === op.id;
      },
      isLinkedOptionSelected(op) {
        if (isNullish(this.settings) || !this.item.options[this.settings]) {
          return false;
        }
        return (
          this.item.options.find((option) => option.id === this.settings).id ===
          op.id
        );
      },
      parseExtraField(field) {
        const arr = (field.extra || '').split(',');
        this.galleryView = arr[0] === 'gallery';
        this.gallerySize = arr[1] || 'md';
        // this.hint = arr[2] == "display";
      },
      select(op, event) {
        if (event instanceof KeyboardEvent) {
          return;
        }
        if (this.settings === op.index || this.settings === op.id) {
          this.settings = undefined;
          this.startTimer = false;
          this.progress = 0;
        } else {
          if (
            this.bAutoNext &&
            (this.item.options.find((option) => option.id === op.id)
              .itemType !== 'WRITE_IN' ||
              (op.index != null &&
                op.index != undefined &&
                this.item.options.length > op.index &&
                this.item.options[op.index].itemType !== 'WRITE_IN'))
            // this.item.options[index].itemType !== 'WRITE_IN'
          ) {
            this.startTimer = true;
          }
          this.settings = op.id;
          this.progress = 0;
        }
      },
      isVisible(opt) {
        const regex = new RegExp(this.search, 'i');
        const value = opt.value || '';
        const mfCode = opt.mfCode || '';
        return value.search(regex) >= 0 || mfCode.search(regex) >= 0;
      },
      setLinkedItem() {
        let linkedField = null;
        let linked = this.linked.find((data) => {
          linkedField = data.fields.find((f) => f.field.id === this.item.id);
          return linkedField;
        });
        if (!linked || !linkedField) {
          return;
        }
        this.linkedItem = linked;
      },
      async checkLinkedFields() {
        const vm = this;

        try {
          let linkedField = null;
          let linked = vm.linked.find((data) => {
            linkedField = data.fields.find((f) => f.field.id === vm.item.id);
            return linkedField;
          });
          if (!linked || !linkedField) {
            return;
          }
          vm.linkedItem = linked;
          const payload = {
            linkedId: linked.id,
            linkedFieldId: linkedField.id,
            garmentId: vm.garmentId,
            storeId: vm.storeId,
            value: vm.numeric,
            gtfsId: vm.item.gtfsId,
            customerId: vm.ongoingCustomer.id,
          };
          const resp = await vm.$http.post('/linked-measurement/check-fields', {
            payload,
          });
          resp.data.forEach((item) => {
            const manu = item.field.parentManufacturer;
            if (manu) {
              if (manu.displayName && manu.displayName.length) {
                manu.displayName.forEach((ele) => {
                  if (ele.storeId === this.storeId) {
                    item['showName'] = ele.displayName ? ele.displayName : null;
                  }
                });
              } else {
                item['showName'] = manu.name;
              }
              if (!item.showName) {
                item.showName = manu.name;
              }
            } else {
              item['showName'] = 'Master Form';
            }
            item.garmentType = item.field.parentGarmentType
              ? item.field.parentGarmentType.name
              : 'NA';
            item.selected = false;
            item.fieldName = item.field.name;
            item.profileName =
              item.mastermeasurement.length &&
              item.mastermeasurement[0].customerProfile &&
              item.mastermeasurement[0].customerProfile.name;
          });
          vm.fields = resp.data;
        } catch (error) {
          globalErrorShow(vm, error);
        }
      },
      handleShowOverwriteModal() {
        const isEmpty = (v) => {
          return !v || v === '#';
        };

        this.fields.forEach((el) => {
          if (isEmpty(el.value)) {
            el.selected = true;
          } else {
            el.seelcted = false;
          }
          el.selected = !el.value;
        });
        this.fields.sort((a, b) => {
          if (isEmpty(a.value) !== isEmpty(b.value)) {
            if (isEmpty(a.value)) {
              return -1;
            }
            return 1;
          }
          if (a.showName > b.showName) {
            return 1;
          } else if (a.showName < b.showName) {
            return -1;
          }
          if (a.garmentType > b.garmentType) {
            return 1;
          } else if (a.garmentType < b.garmentType) {
            return -1;
          }
          if (!a.profileName && b.profileName) {
            return -1;
          } else if (a.profileName && !b.profileName) {
            return 1;
          }
          if (a.profileName > b.profileName) {
            return 1;
          } else if (a.profileName < b.profileName) {
            return -1;
          }
          return 0;
        });
        this.checkLinkedFields();
        this.$refs.overwriteModal.open(this.linkedItem);
      },
      async applyToLinked() {
        const vm = this;
        if (!vm.isLinkedEnabled || vm.applying) {
          return;
        }
        vm.applying = true;

        try {
          let linkedField = null;
          let linked = vm.linked.find((data) => {
            linkedField = data.fields.find((f) => f.field.id === vm.item.id);
            return linkedField;
          });
          if (!linked || !linkedField) {
            vm.applying = false;
            return;
          }
          const payload = {
            linkedId: linked.id,
            linkedFieldId: linkedField.id,
            garmentId: vm.garmentId,
            storeId: vm.storeId,
            customerId: vm.ongoingCustomer.id,
          };
          const { data } = await vm.$http.post('/linked-measurement/apply', {
            payload,
          });
          vm.$emit('linked-applied', { list: data, item: vm.item });
          const obj = {
            message: 'Connected measurement applied',
            color: 'success',
          };
          vm.$root.openSnackbar(obj);
          vm.applied = true;
          vm.checkLinkedFields();
          vm.$root.$emit('cm-applied', { customerId: vm.ongoingCustomer.id });
          vm.$refs.overwriteModal && vm.$refs.overwriteModal.cancel();
        } catch (error) {
          globalErrorShow(vm, error);
        }
        vm.applying = false;
      },
      applyToEmpty(bAutoLink = false) {
        const vm = this;
        if (vm.applying) {
          return;
        }
        vm.applying = true;

        return getApplyQueue().enqueue(async () => {
          try {
            let linkedField = null;
            let linked = vm.linked.find((data) => {
              linkedField = data.fields.find((f) => f.field.id == vm.item.id);
              return linkedField;
            });
            if (!linked || !linkedField) {
              vm.applying = false;
              return;
            }
            const payload = {
              linkedId: linked.id,
              linkedFieldId: linkedField.id,
              garmentId: vm.garmentId,
              storeId: vm.storeId,
              customerId: vm.ongoingCustomer.id,
              bAutoLink,
            };
            const { data } = await vm.$http.post(
              '/linked-measurement/apply-to-empty-v2',
              {
                payload,
              }
            );
            vm.$emit('linked-applied', { list: data, item: vm.item });
            if (vm.fields.some((item) => !item.value)) {
              const obj = {
                message: 'Connected measurement applied',
                color: 'success',
              };
              vm.$root.openSnackbar(obj);
            }
            vm.applied = true;
            vm.checkLinkedFields();
            vm.$root.$emit('cm-applied', { customerId: vm.ongoingCustomer.id });
            vm.$refs.overwriteModal && vm.$refs.overwriteModal.cancel();
          } catch (error) {
            globalErrorShow(vm, error);
          }
          vm.applying = false;
        });
      },
      getIdFromItem(item) {
        if (
          item.selected !== 0 &&
          (item.selected === null ||
            item.selected === undefined ||
            item.selected == '' ||
            item.selected == -1)
        ) {
          return -1;
        }
        if (item.options.length > item.selected) {
          return item.options[item.selected].id;
        } else {
          return item.selected;
        }
      },
    },
  };
</script>

<style lang="scss" scoped src="../../../../scss/editform.scss"></style>
<style lang="scss" scoped>
  .progress-check {
    position: absolute;
    // left: 30px;
  }

  .link-button.list::v-deep .v-btn__content {
    margin-top: -2px !important;
  }

  .v-input--checkbox::v-deep .mdi-checkbox-marked::before {
    content: '\F0133';
    font-size: 24px;
  }

  .v-input--checkbox::v-deep .mdi-checkbox-blank-outline::before {
    content: '\F0766';
    font-size: 24px;
  }

  .v-progress-circular::v-deep {
    &.custom--text {
      color: rgba(215, 215, 209, 0.7) !important;
      caret-color: rgba(215, 215, 209, 0.7) !important;
    }

    .v-progress-circular__overlay {
      transition: none;
    }

    .v-progress-circular__underlay {
      stroke: rgba(158, 158, 158, 0); //.04 default opacity
    }
  }

  .no-letter-spacing {
    letter-spacing: normal !important;
  }
</style>
