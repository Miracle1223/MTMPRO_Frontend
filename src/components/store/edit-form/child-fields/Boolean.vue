<template>
  <div>
    <v-checkbox
      v-model="switchToggle"
      color="primary"
      @change="update()"
      :label="switchToggle == true ? 'Yes' : 'No'"
    ></v-checkbox>
    <div class="w-100 text-right">
      <v-btn
        depressed
        text
        v-if="showclear"
        @click="(switchToggle = false), update()"
      >
        <v-icon left>mdi-close</v-icon>
        Clear
      </v-btn>
    </div>
  </div>
</template>

<script>
import mixin from "@/utils/mixin";
export default {
  name: "EditDesignBoolean",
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
  mounted() {
    this.setDefault();
  },
  data() {
    return {
      switchToggle: false,
      initialVal: null,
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
    },
  },
};
</script>

<style lang="scss" scoped src="../../../../scss/editform.scss"></style>
<style lang="css" scoped></style>
