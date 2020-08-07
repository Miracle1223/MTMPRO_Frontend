<template>
  <v-col class="px-5">
    <v-card flat outlined class="pa-5">
      <v-text-field
        autofocus
        v-model="singleLine"
        color="primary"
      ></v-text-field>
    </v-card>
    <v-btn
      v-if="showclear"
      class="float-right mt-2"
      text
      @click="(singleLine = ''), update()"
      >Clear Field</v-btn
    >
  </v-col>
</template>

<script>
export default {
  name: "EditDesignSingleLineTextField",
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
      singleLine: ""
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
      }
    }
  }
};
</script>

<style lang="scss" scoped></style>
