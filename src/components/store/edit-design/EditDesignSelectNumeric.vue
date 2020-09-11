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
    update() {
      let updatedVal = this.item;
      updatedVal["selected"] = this.numeric;
      this.$emit("update", updatedVal);
    },
    setDefault() {
      if (Object.keys(this.item).length) {
        this.numeric = this.item.selected;
        // this.initialVal = this.item.selected ? this.item.selected : -1;
        const typeOfSelectedVal = typeof this.item.selected;
        if (typeOfSelectedVal !== "number") {
          this.initialVal = -1;
        } else {
          this.initialVal = this.item.selected ? this.item.selected : -1;
        }
      }
    }
  }
};
</script>

<style lang="css"></style>
