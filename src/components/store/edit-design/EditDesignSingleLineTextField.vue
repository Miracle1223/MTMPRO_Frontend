<template>
  <div class="edit-design-card">
    <v-card class="pa-5">
      <v-text-field
        autofocus
        v-model="singleLine"
        color="primary"
      ></v-text-field>
    </v-card>
    <v-btn class="float-right mt-2" text @click="(singleLine = ''), update()"
      >Clear Field</v-btn
    >
  </div>
</template>

<script>
export default {
  name: "EditDesignSingleLineTextField",
  props: {
    item: {
      type: Object,
      default: () => {}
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

<style lang="scss" scoped>
.edit-design-card {
  margin: 0 auto;
  width: 90%;
}
</style>
