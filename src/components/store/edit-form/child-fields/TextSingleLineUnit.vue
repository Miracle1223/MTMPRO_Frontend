<template>
  <div class="pt-3">
    <form autocomplete="off">
      <v-text-field
        :autofocus="$vuetify.breakpoint.smAndUp"
        @keydown.enter.prevent
        @keydown.tab.prevent
        spellcheck="false"
        v-model="singleLine"
        :suffix="unit ? 'meters' : 'yards'"
        solo
        flat
        hide-details
        class="input-border"
      ></v-text-field>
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
import mixin from "@/utils/mixin";
export default {
  name: "EditDesignSingleLineTextFieldUnit",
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
      singleLine: "",
      initialVal: null,
    };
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
      updatedVal["selected"] = this.singleLine;
      this.$emit("update", updatedVal);
    },
    setDefault() {
      if (Object.keys(this.item).length) {
        this.singleLine = this.item.selected;
        this.initialVal = this.item.selected ? this.item.selected : "";
      }
    },
  },
};
</script>

<style lang="scss" scoped src="../../../../scss/editform.scss"></style>
<style lang="scss" scoped></style>
