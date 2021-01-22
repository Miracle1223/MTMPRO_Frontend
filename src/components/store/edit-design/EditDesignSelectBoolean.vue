<template>
  <v-col class="px-6 mt-3">
    <v-card class="py-1 px-5" flat outlined>
      <v-checkbox
        v-model="switchToggle"
        color="primary"
        @change="update()"
      ></v-checkbox>
    </v-card>
    <v-btn
      v-if="showclear"
      class="float-right mt-4 btn-darken"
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

<style lang="scss" scoped src="../../../scss/formmodal.scss"></style>
<style lang="css" scoped></style>
