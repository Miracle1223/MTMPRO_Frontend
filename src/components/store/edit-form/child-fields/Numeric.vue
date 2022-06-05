<template>
  <div>
    <form autocomplete="off">
      <v-text-field
        :autofocus="$vuetify.breakpoint.smAndUp"
        :class="$vuetify.breakpoint.xsOnly ? 'grey--text text--darken-1' : ''"
        spellcheck="false"
        v-on:keydown.enter.prevent
        v-model="numeric"
        v-on:keypress="isNumber($event)"
        solo
        flat
        hide-details
        class="input-border"
        inputmode="decimal"
        pattern="[0-9]*"
      />
      <div class="mt-3">
        <v-btn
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
        </v-btn>
      </div>
    </form>
    <v-spacer></v-spacer>
    <div class="w-100 text-right pt-5">
      <v-btn
        depressed
        text
        v-if="showclear"
        @click="(numeric = null), update()"
      >
        <v-icon left>mdi-close</v-icon>
        Clear</v-btn
      >
    </div>
  </div>
</template>

<script>
import mixin from "@/utils/mixin";
import { formatFabricLengthForAttrs } from "@/utils/utils";

export default {
  name: "EditDesignSelectNumeric",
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
  },
  data() {
    return {
      numeric: null,
      initialVal: null,
      delta: 0.25,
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
  methods: {
    isNumber(evt) {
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
      updatedVal["selected"] = this.numeric;
      this.$emit("update", updatedVal);
    },
    setDefault() {
      if (Object.keys(this.item).length) {
        this.numeric = this.item.selected;
        this.initialVal = this.item.selected ? this.item.selected : -1;
      }
    },
    handleClickMinus() {
      console.log(this.numeric);
      this.numeric = formatFabricLengthForAttrs(this.numeric, true);
    },
    handleClickPlus() {
      console.log(this.numeric);
      this.numeric = formatFabricLengthForAttrs(this.numeric, false);
    },
  },
};
</script>

<style lang="scss" scoped src="../../../../scss/editform.scss"></style>
<style lang="css"></style>
