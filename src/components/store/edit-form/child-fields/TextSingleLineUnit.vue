<template>
  <div class="pt-3">
    <form autocomplete="off" class="d-flex align-center">
      <v-text-field
        :autofocus="$vuetify.breakpoint.smAndUp"
        @keydown.enter.prevent
        @keydown.tab.prevent
        v-on:keypress="isPositiveNumber($event)"
        spellcheck="false"
        v-model="singleLine"
        :suffix="unit ? 'meters' : 'yards'"
        :readonly="isApplying"
        solo
        flat
        hide-details
        class="input-border"
      ></v-text-field>
      <v-btn
        icon
        depressed
        class="ml-4 my-1"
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
      </v-btn>
    </form>
    <!-- <v-spacer></v-spacer>
    <div class="w-100 text-right pt-5">
      <v-btn
        depressed
        text
        v-if="showclear"
        @click="(singleLine = ''), update()"
      >
        <v-icon left>mdi-close</v-icon>
        Clear</v-btn
      >
    </div> -->
  </div>
</template>

<script>
  import mixin from '@/utils/mixin';
  import { formatFabricLength } from '@/utils/utils';
  import { mapGetters } from 'vuex';

  export default {
    name: 'EditDesignSingleLineTextFieldUnit',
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
      unit: {
        type: Number,
        default: 0,
      },
    },
    data() {
      return {
        singleLine: '',
        initialVal: null,
      };
    },
    computed: {
      ...mapGetters(['isApplying']),
    },
    mounted() {
      this.setDefault();
    },
    watch: {
      singleLine() {
        this.update();
      },
    },
    methods: {
      update() {
        let updatedVal = this.item;
        updatedVal['selected'] = this.singleLine;
        this.$emit('update', updatedVal);
      },
      setDefault() {
        if (Object.keys(this.item).length) {
          this.singleLine = this.item.selected;
          this.initialVal = this.item.selected ? this.item.selected : '';
        }
      },
      handleClickPlus() {
        this.singleLine = formatFabricLength(this.singleLine, this.unit, false);
      },
      handleClickMinus() {
        this.singleLine = formatFabricLength(this.singleLine, this.unit, true);
      },
      isPositiveNumber(evt) {
        if (this._isDestroyed) {
          return;
        }
        evt = evt ? evt : window.event;
        var charCode = evt.which ? evt.which : evt.keyCode;
        if (
          charCode > 31 &&
          (charCode < 48 || charCode > 57) &&
          charCode !== 46
        ) {
          evt.preventDefault();
        } else {
          return true;
        }
      },
    },
  };
</script>

<style lang="scss" scoped src="../../../../scss/editform.scss"></style>
<style lang="scss" scoped></style>
