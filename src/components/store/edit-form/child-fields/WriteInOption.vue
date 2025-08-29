<template>
  <v-card flat tile :disabled="disabled" @click.stop>
    <v-text-field
      v-model="writeInContent"
      :placeholder="!disabled ? 'Enter a value...' : ''"
      @click.stop="handleClickTextField"
      @keydown.enter.prevent
      @keydown.space.stop="handleSpaceKey"
      @change="$emit('content-changed')"
      outlined
      class="write-in"
      hide-details
      clearable
      ref="writeInField"
    ></v-text-field>
  </v-card>
</template>

<script>
  import { getWriteInCache, setWriteInCache } from '@/utils/utils';

  export default {
    name: 'WriteInOption',
    props: {
      option: { type: Object, default: () => ({}) },
      disabled: { type: Boolean, default: false },
    },
    data() {
      return {
        galleryView: true,
        writeInContent: '',
      };
    },
    mounted() {
      if (!this.disabled) {
        this.writeInContent = this.option.writeInContent || '';
      }
      if (!this.writeInContent) {
        this.writeInContent = getWriteInCache(this.option.id);
      }
    },
    watch: {
      writeInContent(v) {
        this.option.writeInContent = v;
        setWriteInCache(this.option.id, v);
        this.$emit('update-option');
      },
      disabled(newVal) {
        if (!newVal) this.focusField();
      },
    },
    methods: {
      handleClickTextField(e) {
        e.stopPropagation();
      },
      handleSpaceKey(e) {
        e.stopPropagation();
      },
      focusField() {
        if (!this.disabled) {
          this.$nextTick(() => {
            const inputField = this.$refs.writeInField;
            if (inputField) inputField.focus();
          });
        }
      },
    },
  };
</script>

<style lang="scss" scoped>
  ::v-deep .write-in {
    border-radius: $border-radius-root !important;
    margin-top: -2px;
  }
</style>
