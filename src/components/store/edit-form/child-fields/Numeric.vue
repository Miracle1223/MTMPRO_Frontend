<template>
  <div :class="$vuetify.breakpoint.xsOnly ? 'pt-0' : 'pt-3'">
    <div
      :class="$vuetify.breakpoint.xsOnly ? 'mb-2' : 'mb-7'"
      :style="$vuetify.breakpoint.mdAndUp ? 'max-width:380px' : ''"
      style="position: relative"
    >
      <form autocomplete="off">
        <v-text-field
          ref="textField"
          autofocus
          spellcheck="false"
          v-on:keydown.enter.prevent
          v-model="numeric"
          v-on:keypress="isNumber($event)"
          solo
          flat
          hide-details
          class="input-border show-focus"
          :class="isIos ? 'v-input--is-focused' : ''"
          inputmode="decimal"
          pattern="[0-9]*"
          @blur="setFocus"
          virtualkeyboardpolicy="manual"
          :readonly="isIos || isApplying"
        />
        <!-- <v-btn
          style="position: absolute; right: 0; margin-top: -42px"
          text
          class="link-button"
          @click="handleApply"
          v-if="isLinkedField && !bTemplate"
          :disabled="!numeric"
          large
          :color="applied ? 'success' : ''"
        >
          <span v-if="applied">Applied</span>
          <span v-else>Apply Connection</span>
          <v-icon v-if="applied" size="24" right
            >mdi-checkbox-multiple-marked</v-icon
          >
          <v-icon v-else size="26" right>mdi-link-box-variant</v-icon>
        </v-btn> -->
        <!-- <v-btn
          icon
          depressed
          class="my-1"
          @click="handleClickMinus"
          tabindex="5"
          outlined
        >
          <v-icon>mdi-minus</v-icon>
        </v-btn>
        <v-btn
          icon
          depressed
          class="ml-2 my-1"
          @click="handleClickPlus"
          tabindex="6"
          outlined
        >
          <v-icon>mdi-plus</v-icon>
        </v-btn> -->
        <!-- <v-btn
          icon
          depressed
          class="ml-2 my-1"
          @click="focus"
          tabindex="6"
          outlined
        >
          Focus
        </v-btn> -->
      </form>
    </div>

    <div :class="$vuetify.breakpoint.xsOnly ? 'mx-n4' : ''">
      <Keypad
        ref="keypad"
        :measurementUnit="measurementUnit"
        @key-pressed="handleKeyPad"
      />
    </div>
    <v-fade-transition>
      <div
        v-if="isLinkedEnabled && isLinkedField && !bTemplate && numeric"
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
    <overwrite-modal
      ref="overwriteModal"
      @apply-to-empty="applyToEmpty"
      @overwrite="applyToLinked"
      :curVal="numeric"
      :items="fields"
    ></overwrite-modal>
  </div>
</template>

<script>
  import OverwriteModal from '@/components/store/edit-form/child-fields/OverwriteConnectedMeasurementsModal.vue';
  import { mapActions, mapGetters } from 'vuex';
  import mixin from '@/utils/mixin';
  import { formatFabricLengthForAttrs, fractions } from '@/utils/utils';
  import Keypad from '@/components/store/Keypad.vue';
  import ConnectedMeasurementsChildFieldInfo from '@/components/store/edit-form/child-fields/ConnectedMeasurementsChildFieldInfo.vue';

  export default {
    name: 'EditDesignSelectNumeric',
    components: {
      ConnectedMeasurementsChildFieldInfo,
      OverwriteModal,
      Keypad,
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
      isMobile: {
        type: Boolean,
        default: false,
      },
      isIos: {
        type: Boolean,
        default: false,
      },
      bTemplate: {
        type: Boolean,
        default: false,
      },
      previewMode: {
        type: Boolean,
        default: false,
      },
      measurementUnit: {
        type: Number,
        default: 0,
      },
    },
    data() {
      return {
        numeric: null,
        initialVal: null,
        delta: 0.25,
        applied: false,
        applying: false,
        fields: [],
        linkedItem: null,
      };
    },
    mounted() {
      this.setDefault();
      if (!this.bTemplate && !this.previewMode) {
        this.setLinkedItem();
      }
    },
    beforeDestroy() {
      if (
        this.bAutoLink &&
        this.initialVal != this.numeric &&
        !this.applied &&
        this.numeric
      ) {
        this.applyToEmpty(true);
      }
    },
    watch: {
      numeric() {
        this.update();
      },
    },
    computed: {
      ...mapGetters([
        'storeId',
        'ongoingCustomer',
        'isLinkedEnabled',
        'isApplying',
      ]),
      isLinkedField() {
        return this.linked.some((data) => {
          return data.fields.some((f) => f.field.id === this.item.id);
        });
      },
    },
    methods: {
      ...mapActions(['setIsApplying']),
      setFocus(e) {
        if (this.$el.contains(e.relatedTarget)) {
          this.$refs.textField.$refs.input.focus();
        }
      },
      isNumber(evt) {
        if (this._isDestroyed) {
          return;
        }
        evt = evt ? evt : window.event;
        var charCode = evt.which ? evt.which : evt.keyCode;
        if (
          charCode > 31 &&
          (charCode < 48 || charCode > 57) &&
          charCode !== 46 &&
          charCode !== 45
        ) {
          evt.preventDefault();
        } else {
          return true;
        }
      },
      update() {
        let updatedVal = this.item;
        updatedVal['selected'] = this.numeric;
        this.$emit('update', updatedVal);
      },
      setDefault() {
        if (Object.keys(this.item).length) {
          this.numeric = this.item.selected;
          this.initialVal = this.item.selected ? this.item.selected : -1;
        }
      },
      // async handleApply() {
      //   const vm = this;
      //   try {
      //     await vm.checkLinkedFields();
      //     if (vm.fields.length) {
      //       vm.handleShowOverwriteModal();
      //     } else {
      //       vm.applyToLinked();
      //     }
      //   } catch (error) {
      //     const obj = {
      //       message: `${error.message}`,
      //       color: "error",
      //     };
      //     vm.$root.openSnackbar(obj);
      //   }
      // },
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
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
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
      async applyToLinked(ids = []) {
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
          vm.linkedItem = linked;
          const payload = {
            linkedId: linked.id,
            linkedFieldId: linkedField.id,
            garmentId: vm.garmentId,
            storeId: vm.storeId,
            value: vm.numeric,
            customerId: vm.ongoingCustomer.id,
            gtfsIds: ids,
          };
          const resp = await vm.$http.post('/linked-measurement/apply', {
            payload,
          });
          vm.$emit('linked-applied', { list: resp.data, item: vm.item });
          const obj = {
            message: 'Connected measurement applied',
            color: 'success',
          };
          vm.$root.openSnackbar(obj);
          vm.applied = true;
          vm.checkLinkedFields();
          vm.$refs.overwriteModal && vm.$refs.overwriteModal.cancel();
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
        vm.applying = false;
      },
      async applyToEmpty(bAutoLink = false) {
        const vm = this;
        if (vm.applying) {
          return;
        }
        vm.applying = true;
        vm.setIsApplying(true);

        try {
          let linkedField = null;
          let linked = vm.linked.find((data) => {
            linkedField = data.fields.find((f) => f.field.id === vm.item.id);
            return linkedField;
          });
          if (!linked || !linkedField) {
            vm.applying = false;
            vm.setIsApplying(false);
            return;
          }
          vm.linkedItem = linked;
          const payload = {
            linkedId: linked.id,
            linkedFieldId: linkedField.id,
            garmentId: vm.garmentId,
            storeId: vm.storeId,
            value: vm.numeric,
            customerId: vm.ongoingCustomer.id,
            bAutoLink,
          };
          const resp = await vm.$http.post(
            '/linked-measurement/apply-to-empty',
            {
              payload,
            }
          );
          if (vm._isDestroyed) {
            vm.$listeners['linked-applied']({ list: resp.data, item: vm.item });
          } else {
            vm.$emit('linked-applied', { list: resp.data, item: vm.item });
          }
          if (vm.fields.some((item) => !item.value)) {
            const obj = {
              message: 'Connected measurement applied',
              color: 'success',
            };
            vm.$root.openSnackbar(obj);
          }
          vm.applied = true;
          vm.$refs.overwriteModal && vm.$refs.overwriteModal.cancel();
        } catch (error) {
          console.error(error);
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
        vm.applying = false;
        vm.setIsApplying(false);
      },
      handleKeyPad(key) {
        if (key === 'enter') {
          this.$emit('next');
        } else if (key === -1) {
          if (this.numeric) {
            this.numeric = this.numeric.slice(0, this.numeric.length - 1);
          }
        } else if (typeof key == 'string') {
          if (this.numeric) {
            this.numeric += key;
          } else {
            this.numeric = key;
          }
        } else if (typeof key == 'number') {
          this.changeFloat(key);
        }
      },
      changeFloat(key) {
        if (this.numeric) {
          let pos = `${this.numeric}`.indexOf('.');
          if (pos !== -1) {
            this.numeric =
              `${this.numeric}`.slice(0, pos) + `${fractions[key]}`.slice(1);
          } else {
            this.numeric += `${fractions[key]}`.slice(1);
          }
        } else {
          this.numeric = fractions[key];
        }
      },
    },
  };
</script>

<style lang="scss" scoped src="../../../../scss/editform.scss"></style>
<style lang="css"></style>
