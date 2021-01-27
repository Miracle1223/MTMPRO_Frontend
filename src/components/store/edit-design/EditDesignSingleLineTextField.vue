<template>
  <v-col class="px-6 mt-3">
    <v-card flat outlined class="pa-5">
      <v-text-field
        autofocus
        v-model="singleLine"
        color="primary"
      ></v-text-field>
    </v-card>
    <v-btn
      depressed
      v-if="showclear"
      class="float-right mt-4 btn-darken"
      @click="(singleLine = ''), update()"
      >Clear Field</v-btn
    >
  </v-col>
</template>

<script>
import mixin from "@/utils/mixin";
export default {
  name: "EditDesignSingleLineTextField",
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
      singleLine: "",
      initialVal: null
    };
  },
  mounted() {
    this.setDefault();
  },
  watch: {
    singleLine() {
      this.update();
    }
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
    }
  }
};
</script>

<style lang="scss" scoped src="../../../scss/formmodal.scss"></style>
<style lang="scss" scoped></style>
