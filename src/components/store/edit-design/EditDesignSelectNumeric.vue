<template>
  <v-col class="px-5">
    <v-card flat outlined class="pa-5">
      <v-text-field autofocus type="number" v-model="numeric" />
    </v-card>
    <v-btn
      v-if="showclear"
      class="float-right mt-2"
      text
      @click="(numeric = null), update()"
      >Clear Field</v-btn
    >
  </v-col>
</template>

<script>
export default {
  name: "EditDesignBoolean",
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
      numeric: null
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
    update() {
      let updatedVal = this.item;
      updatedVal["selected"] = this.numeric;
      this.$emit("update", updatedVal);
    },
    setDefault() {
      if (Object.keys(this.item).length) {
        this.numeric = this.item.selected;
      }
    }
  }
};
</script>

<style lang="css"></style>
