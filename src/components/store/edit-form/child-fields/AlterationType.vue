<template>
  <div :class="$vuetify.breakpoint.xsOnly ? 'pt-0' : 'pt-3'">
    <div :class="$vuetify.breakpoint.xsOnly ? 'mb-2' : 'mb-7'">
      <form autocomplete="off">
        <div class="d-flex flex-row mb-10" style="max-width: 448px">
          <div class="d-flex flex-column px-2" style="width: 300px">
            <div class="d-flex">
              <div class="d-flex flex-column" style="width: 100px">
                <v-btn
                  large
                  depressed
                  :color="curIndex == 0 ? 'grey darken-3' : ''"
                  block
                  :dark="curIndex == 0"
                  class="mb-3"
                  @mousedown="handleClick(0)"
                >
                  {{ altItems[0] }}
                </v-btn>
                <v-btn
                  large
                  depressed
                  block
                  :color="curIndex == 1 ? 'grey darken-3' : ''"
                  :dark="curIndex == 1"
                  @mousedown="handleClick(1)"
                >
                  {{ altItems[1] }}
                </v-btn>
              </div>
              <div class="mt-4 ml-4">
                <v-text-field
                  autofocus
                  ref="textField2"
                  :class="[
                    $vuetify.breakpoint.xsOnly
                      ? 'grey--text text--darken-1'
                      : '',
                    isIos ? 'v-input--is-focused' : '',
                  ]"
                  spellcheck="false"
                  v-on:keydown.enter.prevent
                  v-model="numeric"
                  v-on:keypress="isNumber($event)"
                  solo
                  flat
                  hide-details
                  class="input-border show-focus"
                  inputmode="decimal"
                  pattern="[0-9]*"
                  @focus="curInput = $refs.textField2"
                  style="max-width: 120px"
                  :readonly="isIos || isApplying"
                  clearable
                  @blur="setFocus"
                  @click:clear="resetField"
                  virtualkeyboardpolicy="manual"
                />
              </div>
            </div>
          </div>
        </div>

        <!-- <v-btn
          style="position: absolute; right: 12px; margin-top: -46px"
          text
          class="link-button"
          @click="checkLinked"
          v-if="isLinkedField && !bTemplate"
          :disabled="!curValue"
          large
          :color="applied ? 'success' : ''"
        >
          <span v-if="applied">Applied</span>
          <span v-else>Apply Connection</span>
          <v-icon v-if="applied" size="18" right
            >mdi-checkbox-multiple-marked-outline</v-icon
          >
          <v-icon v-else size="19" right>mdi-diversify</v-icon>
        </v-btn> -->
      </form>
    </div>

    <div :class="$vuetify.breakpoint.xsOnly ? 'mt-4 mx-n4' : ''">
      <Keypad
        ref="keypad"
        :measurementUnit="measurementUnit"
        @key-pressed="handleKeyPad"
      />
    </div>
    <v-spacer></v-spacer>
    <!-- <div class="w-100 text-right pt-5">
      <v-btn
        depressed
        text
        v-if="showclear"
        @click="(numeric = null), update()"
      >
        <v-icon left>mdi-close</v-icon>
        Clear</v-btn
      >
    </div> -->
    <overwrite-modal
      ref="overwriteModal"
      @apply-to-empty="applyToEmpty"
      @overwrite="applyToLinked"
      :items="fields"
    ></overwrite-modal>
  </div>
</template>

<script>
  import { globalErrorShow } from '@/utils/utils';
  import OverwriteModal from '@/components/store/edit-form/child-fields/OverwriteConnectedMeasurementsModal.vue';
  import { mapGetters } from 'vuex';
  import mixin from '@/utils/mixin';
  import { fractions, getValues } from '@/utils/utils';
  import Keypad from '@/components/store/Keypad.vue';

  export default {
    name: 'EditDesignAlterationField',
    components: {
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
      bTemplate: {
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
        curInput: null,
        curIndex: -1,
        altItems: ['', ''],
      };
    },
    mounted() {
      this.setDefault();
    },
    beforeDestroy() {
      if (
        this.bAutoLink &&
        this.initialVal != this.curValue &&
        !this.applied &&
        this.curValue
      ) {
        this.applyToEmpty(true);
      }
    },
    watch: {
      curValue() {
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
          return data.fields.some((f) => f.field.id == this.item.id);
        });
      },
      curValue() {
        let v1 = this.altItems[this.curIndex] || '';
        let v2 = this.numeric || '';
        return `${v1}#${v2}`;
      },
    },
    methods: {
      setFocus(e) {
        if (this.$el.contains(e.relatedTarget)) {
          this.$refs.textField2.$refs.input.focus();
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
        updatedVal['selected'] = this.curValue;
        this.$emit('update', updatedVal);
      },
      setDefault() {
        this.parseExtraField(this.item);
        if (Object.keys(this.item).length) {
          let [n1, n2] = getValues(this.item.selected);
          if (n1 == this.altItems[0]) {
            this.curIndex = 0;
          } else if (n1 == this.altItems[1]) {
            this.curIndex = 1;
          } else {
            this.curIndex = -1;
          }
          this.numeric = n2;
          this.initialVal = this.item.selected ? this.item.selected : '';
        }
      },
      parseExtraField(field) {
        const arr = (field.extra || '').split(',');
        if (field.hint) {
          arr[3] = 'display';
        }
        this.altType = arr[4] || 'Take In / Let Out';
        const items = this.altType.split(' / ');
        items[0] = items[0] || '';
        items[1] = items[1] || '';
        this.altItems = items;
      },
      async checkLinked() {
        const vm = this;
        if (vm.applying) {
          return;
        }

        try {
          let linkedField = null;
          let linked = vm.linked.find((data) => {
            linkedField = data.fields.find((f) => f.field.id == vm.item.id);
            return linkedField;
          });
          if (!linked || !linkedField) {
            return;
          }
          const payload = {
            linkedId: linked.id,
            linkedFieldId: linkedField.id,
            garmentId: vm.garmentId,
            storeId: vm.storeId,
            value: vm.curValue,
            gtfsId: vm.item.gtfsId,
            customerId: vm.ongoingCustomer.id,
          };
          const resp = await vm.$http.post('/linked-measurement/check', {
            payload,
          });
          resp.data.forEach((item) => {
            const manu = item.field.parentManufacturer;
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
            item.garmentType = item.field.parentGarmentType.name;
            item.fieldName = item.field.name;
          });
          vm.fields = resp.data;

          if (vm.fields.length) {
            vm.$refs.overwriteModal.open();
          } else {
            vm.applyToLinked();
          }
        } catch (error) {
          globalErrorShow(vm, error);
        }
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
            value: vm.curValue,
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
          vm.$root.$emit('cm-applied', { customerId: vm.ongoingCustomer.id });
          vm.$refs.overwriteModal && vm.$refs.overwriteModal.cancel();
        } catch (error) {
          globalErrorShow(vm, error);
        }
        vm.applying = false;
      },
      async applyToEmpty(bAutoLink = false) {
        const vm = this;
        if (vm.applying) {
          return;
        }
        vm.applying = true;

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
            value: vm.curValue,
            customerId: vm.ongoingCustomer.id,
            bAutoLink,
          };
          const { data } = await vm.$http.post(
            '/linked-measurement/apply-to-empty-v2',
            {
              payload,
            }
          );
          if (vm._isDestroyed) {
            vm.$listeners['linked-applied']({ list: data, item: vm.item });
          } else {
            vm.$emit('linked-applied', { list: data, item: vm.item });
          }
          const obj = {
            message: 'Connected measurement applied',
            color: 'success',
          };
          vm.$root.openSnackbar(obj);
          vm.applied = true;
          vm.$root.$emit('cm-applied', { customerId: vm.ongoingCustomer.id });
          vm.$refs.overwriteModal && vm.$refs.overwriteModal.cancel();
        } catch (error) {
          console.error(error);
          globalErrorShow(vm, error);
        }
        vm.applying = false;
      },
      handleKeyPad(key) {
        let numeric = this.numeric;
        if (key == 'enter') {
          if (this.next()) {
            this.$emit('next');
          }
          return;
        } else if (key == -1) {
          if (numeric) {
            numeric = numeric.slice(0, numeric.length - 1);
          }
        } else if (typeof key == 'string') {
          if (numeric) {
            numeric += key;
          } else {
            numeric = key;
          }
        } else if (typeof key == 'number') {
          numeric = this.changeFloat(numeric, key);
        }

        this.numeric = numeric;
      },
      next() {
        if (this.curInput == this.$refs.textField2) {
          return true;
        }
        return false;
      },
      prev() {
        if (this.curInput == this.$refs.textField2) {
          return true;
        }
        return false;
      },
      changeFloat(numeric, key) {
        if (numeric) {
          let pos = `${numeric}`.indexOf('.');
          if (pos != -1) {
            numeric = `${numeric}`.slice(0, pos) + `${fractions[key]}`.slice(1);
          } else {
            numeric += `${fractions[key]}`.slice(1);
          }
        } else {
          numeric = fractions[key];
        }
        return numeric;
      },
      handleClick(index) {
        if (this.curIndex == index) {
          if (!this.numeric) {
            this.curIndex = -1;
          }
        } else {
          this.curIndex = index;
        }
      },
      resetField() {
        this.curIndex = -1;
        this.numeric = null;
      },
    },
  };
</script>

<style lang="scss" scoped src="../../../../scss/editform.scss"></style>
<style lang="css"></style>
