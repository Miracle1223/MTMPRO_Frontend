<template>
  <div :class="$vuetify.breakpoint.xsOnly ? 'pt-0' : 'pt-3'">
    <div
      :class="$vuetify.breakpoint.xsOnly ? 'mb-2' : 'mb-7'"
      :style="$vuetify.breakpoint.mdAndUp ? 'max-width:220px' : ''"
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
          :suffix="measurementUnit == 1 ? 'kg' : 'lbs'"
        />
        <div v-if="previousData" class="mt-2">
          Previous measurement {{ previousData }}
        </div>
      </form>
    </div>

    <div :class="$vuetify.breakpoint.xsOnly ? 'mt-4 mx-n4' : ''">
      <Keypad
        ref="keypad"
        :measurementUnit="1"
        :showDecimal="measurementUnit == 1"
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
  import { fractions, SEP_WEIGHT } from '@/utils/utils';
  import Keypad from '@/components/store/Keypad.vue';

  export default {
    name: 'EditDesignWeightField',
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
    },
    data() {
      return {
        numeric: null,
        initialVal: null,
        delta: 0.25,
        applied: false,
        applying: false,
        fields: [],
      };
    },
    mounted() {
      this.setDefault();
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
          return data.fields.some((f) => f.field.id == this.item.id);
        });
      },
      previousData() {
        const str = this.item.selected || '';
        return str.split(SEP_WEIGHT)[0] || '';
      },
      newData() {
        const str = this.item.selected || '';
        return str.split(SEP_WEIGHT)[1] || '';
      },
      curWeightData() {
        const num = this.newData;
        return num == '' ? num : (+num).toFixed(0);
      },
      curWeightDataKg() {
        const num = this.newData;
        return (num * 0.453592).toFixed(1);
      },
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
      isNumber(evt) {
        if (this._isDestroyed) {
          return;
        }
        evt = evt ? evt : window.event;
        var charCode = evt.which ? evt.which : evt.keyCode;
        if (
          charCode > 31 &&
          (charCode < 48 || charCode > 57) &&
          ((charCode === 46 && !this.measurementUnit) || charCode !== 46)
        ) {
          evt.preventDefault();
        } else {
          return true;
        }
      },
      update() {
        let updatedVal = this.item;
        if (this.measurementUnit) {
          updatedVal['selected'] = `${this.previousData}${SEP_WEIGHT}${(
            this.numeric * 2.20462
          ).toFixed(3)}`;
        } else {
          updatedVal['selected'] = `${this.previousData}${SEP_WEIGHT}${(+this
            .numeric).toFixed(3)}`;
        }
        this.$emit('update', updatedVal);
      },
      setDefault() {
        if (Object.keys(this.item).length) {
          if (this.newData) {
            if (this.measurementUnit) {
              this.numeric = this.curWeightDataKg;
            } else {
              this.numeric = this.curWeightData;
            }
          }
          this.initialVal = this.item.selected ? this.item.selected : '';
        }
      },
      handleKeyPad(key) {
        if (key == 'enter') {
          this.$emit('next');
        } else if (key == -1) {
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
    },
  };
</script>

<style lang="scss" scoped src="../../../../scss/editform.scss"></style>
<style lang="css"></style>
