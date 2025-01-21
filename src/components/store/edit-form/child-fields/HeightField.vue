<template>
  <div :class="$vuetify.breakpoint.xsOnly ? 'pt-0' : 'pt-3'">
    <div
      :class="$vuetify.breakpoint.xsOnly ? 'mb-2' : 'mb-7'"
      :style="$vuetify.breakpoint.mdAndUp ? 'max-width:220px' : ''"
      style="position: relative"
    >
      <form autocomplete="off">
        <v-text-field
          v-if="heightUnit == 1 || measurementUnit == 1"
          ref="textField"
          autofocus
          spellcheck="false"
          v-on:keydown.enter.prevent
          v-model="numeric"
          v-on:keypress="isNumber($event)"
          solo
          flat
          hide-details
          class="input-border show-focus suffix-field"
          :class="isIos ? 'v-input--is-focused' : ''"
          inputmode="decimal"
          pattern="[0-9]*"
          @focus="setFocus"
          virtualkeyboardpolicy="manual"
          :readonly="isIos || isApplying"
          :suffix="suffix"
        />
        <template v-else>
          <div class="d-flex">
            <v-text-field
              ref="textField1"
              autofocus
              spellcheck="false"
              v-on:keydown.enter.prevent
              v-model="feet"
              v-on:keypress="isNumber($event)"
              solo
              flat
              hide-details
              class="input-border show-focus mr-8"
              :class="
                isIos && curInput == $refs.textField1
                  ? 'v-input--is-focused'
                  : ''
              "
              inputmode="decimal"
              pattern="[0-9]*"
              @focus="curInput = $refs.textField1"
              virtualkeyboardpolicy="manual"
              :readonly="isIos || isApplying"
              suffix="&#39;"
              style="max-width: 36px"
            />
            <v-text-field
              ref="textField2"
              spellcheck="false"
              v-on:keydown.enter.prevent
              v-model="inches"
              v-on:keypress="isNumber($event, true)"
              solo
              flat
              hide-details
              class="input-border show-focus"
              :class="
                isIos && curInput == $refs.textField2
                  ? 'v-input--is-focused'
                  : ''
              "
              inputmode="decimal"
              pattern="[0-9]*"
              @focus="curInput = $refs.textField2"
              virtualkeyboardpolicy="manual"
              :readonly="isIos || isApplying"
              suffix='"'
              style="max-width: 54px"
            />
          </div>
        </template>
        <div v-if="previousData" class="mt-2">
          Previous measurement {{ previousData }}
        </div>
      </form>
    </div>

    <div :class="$vuetify.breakpoint.xsOnly ? 'mt-4 mx-n4' : ''">
      <Keypad
        ref="keypad"
        :measurementUnit="1"
        :showDecimal="true"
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
  </div>
</template>

<script>
  import { mapGetters } from 'vuex';
  import mixin from '@/utils/mixin';
  import { fractions, SEP_HEIGHT } from '@/utils/utils';
  import Keypad from '@/components/store/Keypad.vue';

  export default {
    name: 'EditDesignHeightField',
    components: {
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
      measurementUnit: {
        type: Number,
        default: 0,
      },
      heightUnit: {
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
        feet: '',
        inches: '',
        curInput: null,
      };
    },
    mounted() {
      this.setDefault();
    },
    watch: {
      numeric() {
        this.update();
      },
      feet() {
        this.numeric = this.feet * 12 + +this.inches;
      },
      inches() {
        this.numeric = this.feet * 12 + +this.inches;
      },
      measurementUnit() {
        this.setDefault();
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
      previousData() {
        const str = this.item.selected || '';
        return str.split(SEP_HEIGHT)[0] || '';
      },
      newData() {
        const str = this.item.selected || '';
        return str.split(SEP_HEIGHT)[1] || '';
      },
      curHeightData() {
        const num = this.newData;
        return num == '' ? num : (+num).toFixed(0);
      },
      curHeightDataCentimeters() {
        const num = this.newData;
        return (num * 2.54).toFixed(0);
      },
      suffix() {
        if (this.measurementUnit == 1) {
          return 'cm';
        } else {
          return 'total inches';
        }
      },
      // showDecimal() {
      //   return this.measurementUnit == 1 && this.heightUnit == 0;
      // },
    },
    methods: {
      setFocus(e) {
        if (this.$el.contains(e.relatedTarget)) {
          this.$refs.textField.$refs.input.focus();
        }
      },
      // focus() {
      //   const activeEl = this.$refs.textField.$refs.input;
      //   console.log("sssssss");
      //   activeEl.blur();
      //   setTimeout(() => {
      //     activeEl.focus();
      //   }, 0);
      // },
      isNumber(evt, inches = false) {
        if (this._isDestroyed) {
          return;
        }
        evt = evt ? evt : window.event;
        var charCode = evt.which ? evt.which : evt.keyCode;
        if (charCode > 31 && (charCode < 48 || charCode > 57)) {
          evt.preventDefault();
        } else {
          if (inches) {
            const num = +this.inches * 10 + (charCode - 48);
            if (num > 11) {
              evt.preventDefault();
              return;
            }
          } else {
            const num = +this.feet * 10 + (charCode - 48);
            if (num >= 10) {
              this.feet = `${charCode - 48}`;
              evt.preventDefault();
            }
            setTimeout(() => {
              this.next();
            }, 200);
          }
          return true;
        }
      },
      update() {
        let updatedVal = this.item;
        if (this.measurementUnit) {
          updatedVal['selected'] = `${this.previousData}${SEP_HEIGHT}${(
            this.numeric * 0.393701
          ).toFixed(3)}`;
        } else {
          updatedVal['selected'] = `${this.previousData}${SEP_HEIGHT}${(+this
            .numeric).toFixed(3)}`;
        }
        this.$emit('update', updatedVal);
      },
      setDefault() {
        if (Object.keys(this.item).length) {
          if (this.newData) {
            if (this.measurementUnit) {
              this.numeric = this.curHeightDataCentimeters;
            } else {
              this.numeric = this.curHeightData;
              if (!this.measurementUnit && !this.heightUnit) {
                this.feet = Math.floor(this.curHeightData / 12);
                this.inches = this.curHeightData % 12;
              }
            }
          }
          this.initialVal = this.item.selected ? this.item.selected : '';
        }
      },
      handleKeyPad(key) {
        if (this.$refs.textField1 && this.$refs.textField2) {
          let numeric = '';
          if (this.curInput == this.$refs.textField1) {
            numeric = this.feet;
          } else if (this.curInput == this.$refs.textField2) {
            numeric = this.inches;
          }
          if (key == 'enter') {
            this.$emit('next');
          } else if (key == -1) {
            if (numeric) {
              numeric = `${numeric}`.slice(0, `${numeric}`.length - 1);
            }
          } else if (typeof key == 'string') {
            if (numeric && this.curInput == this.$refs.textField2) {
              numeric += key;
            } else {
              numeric = key;
            }
          } else if (typeof key == 'number') {
            numeric = this.changeFloat1(numeric, key);
          }
          if (this.curInput == this.$refs.textField1) {
            this.feet = numeric;
            setTimeout(() => {
              this.next();
            }, 200);
          } else if (this.curInput == this.$refs.textField2 && numeric < 12) {
            this.inches = numeric;
          }
        } else {
          if (key == 'enter') {
            this.$emit('next');
          } else if (key == -1) {
            if (this.numeric) {
              this.numeric = `${this.numeric}`.slice(
                0,
                `${this.numeric}`.length - 1
              );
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
        }
      },
      changeFloat(key) {
        if (this.numeric) {
          let pos = `${this.numeric}`.indexOf('.');
          if (pos != -1) {
            this.numeric =
              `${this.numeric}`.slice(0, pos) + `${fractions[key]}`.slice(1);
          } else {
            this.numeric += `${fractions[key]}`.slice(1);
          }
        } else {
          this.numeric = fractions[key];
        }
      },
      changeFloat1(numeric, key) {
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
      next() {
        if (this.$refs.textField) {
          return true;
        }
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
        if (this.$refs.textField) {
          return true;
        }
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
    },
  };
</script>

<style lang="scss" scoped src="../../../../scss/editform.scss"></style>
<style lang="scss" scoped>
  .height-input-group {
    gap: 20%;
  }
</style>
