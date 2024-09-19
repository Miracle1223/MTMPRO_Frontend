<template>
  <v-card flat :disabled="disabled">
    <v-text-field
      v-model="writeInContent"
      @click="handleClickTextField"
      @keydown.enter.prevent
      outlined
      class="p-1"
      hide-details
      clearable
    ></v-text-field>
  </v-card>
</template>

<script>
export default {
  name: "WriteInOption",
  props: {
    option: {
      type: Object,
      default: () => {},
    },
    disabled: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      galleryView: true,
      writeInContent: "",
    };
  },
  watch: {
    disabled(v) {
      if (v) {
        this.writeInContent = "";
      }
    },
    writeInContent(v) {
      this.option.writeInContent = v;
    },
  },
  methods: {
    handleClickTextField(e) {
      e.stopPropagation();
    },
  },
};
</script>
