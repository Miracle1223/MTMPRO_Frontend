<template>
  <div class="edit-design-card-boolean">
    <v-card class="py-1 px-5">
      <v-switch
        v-model="switchToggle"
        color="blue darken-4"
        @change="update()"
      ></v-switch>
    </v-card>
    <v-btn
      class="float-right mt-2"
      text
      @click="(switchToggle = false), update()"
      >Clear Field</v-btn
    >
  </div>
</template>

<script>
export default {
  name: "EditDesignBoolean",
  props: {
    item: {
      type: Object,
      default: () => {}
    }
  },
  mounted() {
    this.setDefault();
  },
  data() {
    return {
      switchToggle: false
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
      }
    }
  }
};
</script>

<style lang="css">
.edit-design-card-boolean {
  margin: 0 auto;
  width: 90%;
}
</style>
