<template>
  <v-col class="px-5">
    <v-card class="py-1 px-5" flat outlined>
      <v-switch
        v-model="switchToggle"
        color="blue darken-4"
        @change="update()"
      ></v-switch>
    </v-card>
    <v-btn
      v-if="showclear"
      class="float-right mt-2"
      text
      @click="(switchToggle = false), update()"
      >Clear Field</v-btn
    >
  </v-col>
</template>

<script>
import mixin from "@/utils/mixin";
export default {
  name: "EditDesignBoolean",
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
  mounted() {
    this.setDefault();
  },
  data() {
    return {
      switchToggle: false,
      initialVal: null
    };
  },
  methods: {
    update() {
      let updatedVal = this.item;
      updatedVal["selected"] = this.switchToggle;
      this.$emit("update", updatedVal);
    },
    setDefault() {
      if (Object.keys(this.item).length) {
        this.switchToggle = this.item.selected;
        this.initialVal = this.item.selected ? this.item.selected : "";
      }
    }
  }
};
</script>

<style lang="css"></style>
