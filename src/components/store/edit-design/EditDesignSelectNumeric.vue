<template>
  <div class="edit-design-card-numeric">
    <v-card class="py-1 px-5">
      <v-text-field autofocus type="number" v-model="numeric" />
    </v-card>
    <v-btn class="float-right mt-2" text @click="(numeric = null), update()"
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

<style lang="css">
.edit-design-card-numeric {
  margin: 0 auto;
  width: 90%;
}
</style>
