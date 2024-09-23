<template>
  <v-card flat :disabled="disabled">
    <v-text-field
      v-if="!disabled"
      v-model="writeInContent"
      @click="handleClickTextField"
      @keydown.enter.prevent
      @change="$emit('content-changed')"
      outlined
      class="p-1"
      hide-details
      clearable
    ></v-text-field>
    <v-text-field
      v-else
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
  mounted() {
    if (!this.disabled) {
      this.writeInContent = this.option.writeInContent;
    }
  },
  watch: {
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
