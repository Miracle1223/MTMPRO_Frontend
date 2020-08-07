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

<style lang="css"></style>
