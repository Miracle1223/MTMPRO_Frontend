<template>
  <div :class="$vuetify.breakpoint.xsOnly ? 'pt-5' : 'pt-3'">
    <div :class="$vuetify.breakpoint.xsOnly ? 'mb-2' : 'mb-7'">
      <form autocomplete="off">
        <div class="d-flex flex-row mb-10" style="max-width: 448px">
          <div
            class="d-flex flex-column"
            style="width: 130px"
            :style="
              $vuetify.breakpoint.xsOnly ? 'height: 110px' : 'height: 170px'
            "
          >
            <v-card-subtitle class="caps pa-0">Try-on</v-card-subtitle>
            <v-text-field
              class="mt-9"
              :readonly="!bTemplate || isIos || isApplying"
              :disabled="!bTemplate"
              ref="textField1"
              :autofocus="$vuetify.breakpoint.smAndUp"
              :class="[
                $vuetify.breakpoint.xsOnly ? 'grey--text text--darken-1' : '',
                bTemplate ? 'input-border show-focus' : '',
                isIos ? 'v-input--is-focused' : '',
              ]"
              :style="!bTemplate ? 'opacity: .54' : ''"
              spellcheck="false"
              v-on:keydown.enter.prevent
              v-model="numeric1"
              v-on:keypress="isNumber($event)"
              @keydown.backspace.prevent="handleBackspaceKeyboard(1)"
              solo
              flat
              hide-details
              inputmode="decimal"
              pattern="[0-9]*"
              style="flex-grow: 0; width: 70px"
              @focus="curInput = $refs.textField1"
              virtualkeyboardpolicy="manual"
            />
          </div>
          <div :class="$vuetify.breakpoint.xsOnly ? 'mx-2' : 'mx-5'">
            <v-divider vertical></v-divider>
          </div>
          <div class="d-flex flex-column px-2" style="width: 366px">
            <v-card-subtitle class="caps pa-0 pb-5">Adjustment</v-card-subtitle>
            <div class="d-flex" :style="bTemplate ? 'opacity: .5' : ''">
              <div
                class="d-flex flex-column"
                style="width: 110px"
                :class="{ 'btn-outline ': selectedAdjustmentToggle == -1 }"
              >
                <!-- Increase -->
                <v-btn
                  block
                  large
                  :dark="selectedAdjustmentToggle == 1"
                  :color="selectedAdjustmentToggle == 1 ? 'grey darken-3' : ''"
                  :disabled="bTemplate"
                  @mousedown="handleIncrease"
                  class="mb-1 justify-start pl-2"
                >
                  <v-icon size="22" class="mr-1">mdi-plus</v-icon>
                  <span v-if="$vuetify.breakpoint.mdAndUp">Increase</span>
                </v-btn>
                <!-- Equals -->
                <v-btn
                  block
                  large
                  :dark="selectedAdjustmentToggle == 2"
                  :color="selectedAdjustmentToggle == 2 ? 'grey darken-3' : ''"
                  :class="selectedAdjustmentToggle == 2 ? 'white--text' : ''"
                  class="mb-1 justify-start pl-2"
                  :disabled="bTemplate"
                  @mousedown="handleNoChange"
                >
                  <v-icon size="22" class="mr-1">mdi-equal</v-icon>
                  <span v-if="$vuetify.breakpoint.mdAndUp">No Change</span>
                </v-btn>
                <!-- Decrease -->
                <v-btn
                  block
                  large
                  :dark="selectedAdjustmentToggle == 0"
                  :color="selectedAdjustmentToggle == 0 ? 'grey darken-3' : ''"
                  :class="selectedAdjustmentToggle == 0 ? 'white--text' : ''"
                  :disabled="bTemplate"
                  @mousedown="handleDecrease"
                  class="justify-start pl-2"
                >
                  <v-icon size="22" class="mr-1">mdi-minus</v-icon>
                  <span v-if="$vuetify.breakpoint.mdAndUp">Decrease</span>
                </v-btn>
              </div>
              <div class="mt-4 ml-4">
                <!-- isIos ? 'v-input--is-focused' : '', -->
                <v-text-field
                  :autofocus="selectedAdjustmentToggle != -1"
                  ref="textField2"
                  :class="
                    $vuetify.breakpoint.xsOnly
                      ? 'grey--text text--darken-1'
                      : ''
                  "
                  spellcheck="false"
                  v-on:keydown.enter.prevent
                  v-model="numeric2"
                  v-on:keypress="isNumber($event)"
                  @keydown.backspace.prevent="handleBackspaceKeyboard(2)"
                  @input="handleInput2"
                  solo
                  flat
                  hide-details
                  class="input-border show-focus"
                  inputmode="decimal"
                  pattern="[0-9]*"
                  @focus="curInput = $refs.textField2"
                  style="width: 84px; margin-left: 2px"
                  :readonly="bTemplate || isIos || isApplying"
                  :disabled="
                    bTemplate || selectedAdjustmentToggle == -1 || isNoChange
                  "
                  clearable
                  @blur="setFocus"
                  @click:clear="resetField"
                  virtualkeyboardpolicy="manual"
                />
              </div>
            </div>
          </div>
          <div :class="$vuetify.breakpoint.xsOnly ? 'mx-2' : 'mx-5'">
            <v-divider vertical></v-divider>
          </div>
          <div class="d-flex flex-column ml-1" style="height: 100%">
            <v-card-subtitle class="caps pa-0">Finished</v-card-subtitle>
            <!-- sum field -->
            <v-text-field
              :class="
                $vuetify.breakpoint.xsOnly ? 'grey--text text--darken-1' : ''
              "
              style="border-bottom: none; opacity: 0.54; width: 72px"
              spellcheck="false"
              v-on:keydown.enter.prevent
              :value="sumValue"
              solo
              flat
              hide-details
              class="pt-9 input-border d-flex align-self-center"
              inputmode="decimal"
              pattern="[0-9]*"
              readonly
            />
          </div>
        </div>
      </form>
    </div>
    <v-card
      flat
      :disabled="selectedAdjustmentToggle == -1 && !bTemplate"
      :class="$vuetify.breakpoint.xsOnly ? 'mt-4 mx-n4' : ''"
    >
      <Keypad
        ref="keypad"
        :measurementUnit="measurementUnit"
        @key-pressed="handleKeyPad"
      />
    </v-card>
    <overwrite-modal
      ref="overwriteModal"
      @apply-to-empty="applyToEmpty"
      @overwrite="applyToLinked"
      :items="fields"
    ></overwrite-modal>
  </div>
</template>

<script>
  import { getErrorMessage, globalErrorShow } from '@/utils/utils';
  import OverwriteModal from '@/components/store/edit-form/child-fields/OverwriteConnectedMeasurementsModal.vue';
  import { mapGetters } from 'vuex';
  import mixin from '@/utils/mixin';
  import { fractions, getValues } from '@/utils/utils';
  import Keypad from '@/components/store/Keypad.vue';

  export default {
    name: 'EditDesignSelectNumericTryOn',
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
      bAutoNext: {
        type: Boolean,
        default: true,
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
        numeric1: null,
        numeric2: null,
        initialVal: null,
        delta: 0.25,
        applied: false,
        applying: false,
        fields: [],
        curInput: null,
        selectedAdjustmentToggle: -1,
        isNoChange: false,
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
      selectedAdjustmentToggle(newValue, oldValue) {
        // Set to null if changed from NoChange zero value
        if (oldValue === 2 && (newValue === 1 || newValue === 0)) {
          this.numeric2 = null;
        }
        if (newValue === -1) {
          this.numeric2 = '';
        }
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
      sumValue() {
        const v1 = +this.numeric1;
        let v2 = +this.numeric2;
        if (this.selectedAdjustmentToggle == 0) {
          v2 = -v2;
        }
        return v1 + v2;
      },
      curValue() {
        const v1 = this.numeric1 || '';
        let v2 = this.numeric2 || '';
        if (this.selectedAdjustmentToggle === 0 && v2) {
          v2 = -v2;
        }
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
        if (Object.keys(this.item).length) {
          let [n1, n2] = getValues(this.item.selected);
          this.numeric1 = n1 || '';
          if (n2 > 0) {
            this.selectedAdjustmentToggle = 1;
          } else if (n2 < 0) {
            this.selectedAdjustmentToggle = 0;
            n2 = -n2;
          } else if (n2 === '0') {
            this.selectedAdjustmentToggle = 2;
          } else {
            this.selectedAdjustmentToggle = -1;
          }
          this.numeric2 = n2;
          this.initialVal = this.item.selected ? this.item.selected : '';
        }
      },
      // async checkLinked() {
      //   const vm = this;
      //   if (vm.applying) {
      //     return;
      //   }
      //
      //   try {
      //     let linkedField = null;
      //     let linked = vm.linked.find((data) => {
      //       linkedField = data.fields.find((f) => f.field.id == vm.item.id);
      //       return linkedField;
      //     });
      //     if (!linked || !linkedField) {
      //       return;
      //     }
      //     const payload = {
      //       linkedId: linked.id,
      //       linkedFieldId: linkedField.id,
      //       garmentId: vm.garmentId,
      //       storeId: vm.storeId,
      //       value: vm.curValue,
      //       gtfsId: vm.item.gtfsId,
      //       customerId: vm.ongoingCustomer.id,
      //     };
      //     const resp = await vm.$http.post("/linked-measurement/check", {
      //       payload,
      //     });
      //     resp.data.forEach((item) => {
      //       const manu = item.field.parentManufacturer;
      //       if (manu.displayName && manu.displayName.length) {
      //         manu.displayName.forEach((ele) => {
      //           if (ele.storeId === this.storeId) {
      //             item["showName"] = ele.displayName ? ele.displayName : null;
      //           }
      //         });
      //       } else {
      //         item["showName"] = manu.name;
      //       }
      //       if (!item.showName) {
      //         item.showName = manu.name;
      //       }
      //       item.garmentType = item.field.parentGarmentType.name;
      //       item.fieldName = item.field.name;
      //     });
      //     vm.fields = resp.data;
      //
      //     if (vm.fields.length) {
      //       vm.$refs.overwriteModal.open();
      //     } else {
      //       vm.applyToLinked();
      //     }
      //   } catch (error) {
      //     const obj = {
      //       message: getErrorMessage, globalErrorShow(error),
      //       color: "error",
      //     };
      //     vm.$root.openSnackbar(obj);
      //   }
      // },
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
        let which =
          this.curInput == this.$refs.textField1
            ? 1
            : this.curInput == this.$refs.textField2
            ? 2
            : 1;

        let numeric = which === 1 ? this.numeric1 || '' : this.numeric2 || '';

        if (key == 'enter') {
          if (this.next()) this.$emit('next');
          return;
        } else if (key == -1) {
          numeric = this.stripDecimal(numeric);
        } else if (typeof key == 'string') {
          numeric = numeric ? numeric + key : key;
        } else if (typeof key == 'number') {
          // fractions from keypad
          if (which === 2 && !numeric) {
            // show ".25" style with no leading zero for the 2nd field
            numeric = String(fractions[key]).slice(1); // e.g. "0.25" -> ".25"
          } else {
            numeric = this.changeFloat(numeric, key);
          }
        }

        if (which === 1) {
          this.numeric1 = numeric;
        } else {
          this.numeric2 = numeric;
          this.handleInput2();
        }
      },

      // Physical keyboard backspace on either field
      handleBackspaceKeyboard(fieldIdx) {
        const val = fieldIdx === 1 ? this.numeric1 || '' : this.numeric2 || '';
        const next = this.stripDecimal(val);
        if (fieldIdx === 1) {
          this.numeric1 = next;
        } else {
          this.numeric2 = next;
          this.handleInput2();
        }
      },

      // Always remove the decimal and everything after it; if no decimal,
      // delete one trailing character. Also normalize lone '-' to null.
      stripDecimal(val) {
        if (!val) return val;
        const s = String(val);
        const dot = s.indexOf('.');
        let out = dot !== -1 ? s.slice(0, dot) : s.slice(0, s.length - 1);
        if (out === '-') out = null;
        return out;
      },

      next() {
        if (this.curInput == this.$refs.textField2) {
          return true;
        }
        if (this.curInput == this.$refs.textField1) {
          this.$nextTick(() => {
            this.$refs.textField2.$refs.input.focus();
          });
        }
        return false;
      },
      prev() {
        if (this.curInput == this.$refs.textField1) {
          return true;
        }
        if (this.curInput == this.$refs.textField2) {
          this.$nextTick(() => {
            this.$refs.textField1.$refs.input.focus();
          });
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
      handleIncrease() {
        if (this.selectedAdjustmentToggle === 1) {
          this.selectedAdjustmentToggle = -1;
          return;
        }
        this.selectedAdjustmentToggle = 1;
        this.isNoChange = false;
        this.$nextTick(() => {
          this.$refs.textField2.focus();
        });
      },
      handleDecrease() {
        if (this.selectedAdjustmentToggle === 0) {
          this.selectedAdjustmentToggle = -1;
          return;
        }
        this.selectedAdjustmentToggle = 0;
        this.isNoChange = false;
        this.$nextTick(() => {
          this.$refs.textField2.focus();
        });
      },
      handleNoChange() {
        if (this.selectedAdjustmentToggle === 2) {
          this.selectedAdjustmentToggle = -1;
          return;
        }
        this.selectedAdjustmentToggle = 2;
        this.isNoChange = true;

        this.$nextTick(() => {
          this.numeric2 = '0';
        });
        if (this.bAutoNext) {
          setTimeout(() => {
            this.$emit('next');
          }, 600);
        } else return;
      },
      resetField(e) {
        this.selectedAdjustmentToggle = -1;
        this.numeric2 = null;
      },
      handleInput2() {
        if (this.selectedAdjustmentToggle == -1 && this.numeric2) {
          this.selectedAdjustmentToggle = 0;
        }
      },
    },
  };
</script>

<style lang="scss" scoped src="../../../../scss/editform.scss"></style>
<style lang="css" scoped>
  .btn-outline {
    outline-width: 2px;
    outline-style: solid;
    outline-color: var(--v-primary-lighten-3);
    outline-offset: 16px;
    border-radius: 1px;
    /* &:after {
    content: "";
    position: absolute;
    background: grey;
    height: 300px;
    width: 200px;
  } */
  }
  .theme--light.v-input--is-disabled::v-deep input {
    color: rgba(0, 0, 0, 0.2) !important;
  }
</style>
