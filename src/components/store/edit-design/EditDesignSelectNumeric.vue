<template>
  <v-col class="px-6 mt-3">
    <v-card flat outlined class="pa-5">
      <v-text-field
        autofocus
        v-model="numeric"
        v-on:keypress="isNumber($event)"
      />
    </v-card>
    <v-btn
      v-if="showclear"
      class="float-right mt-4 btn-darken"
      text
      @click="(numeric = null), update()"
      >Clear Field</v-btn
    >
  </v-col>
</template>

<script>
import mixin from "@/utils/mixin";
export default {
  name: "EditDesignSelectNumeric",
  mixins: [mixin],
  props: {
    item: {
      type: Object,
      default: () => {}
    },
    showclear: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      numeric: null,
      initialVal: null
    };
  },
  mounted() {
    this.setDefault();
  },
  watch: {
    numeric() {
      this.update();
    }
  },
  methods: {
    isNumber(evt) {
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
    update() {
      let updatedVal = this.item;
      updatedVal["selected"] = this.numeric;
      this.$emit("update", updatedVal);
    },
    setDefault() {
      if (Object.keys(this.item).length) {
        this.numeric = this.item.selected;
        // this.initialVal = this.item.selected ? this.item.selected : -1;
        // const typeOfSelectedVal = typeof this.item.selected;
        // if (typeOfSelectedVal !== "number") {
        //   this.initialVal = -1;
        // } else {
        this.initialVal = this.item.selected ? this.item.selected : -1;
        // }
      }
    }
  }
};
</script>

<style lang="scss" scoped src="../../../scss/formmodal.scss"></style>
<style lang="css"></style>
