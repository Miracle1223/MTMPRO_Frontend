<template>
  <v-card flat tile :disabled="disabled" @click.stop>
    <v-text-field
      v-model="writeInContent"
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
      option: {
        type: Object,
        default: () => ({}),
      },
      disabled: {
        type: Boolean,
        default: false,
      },
    },
    data() {
      return {
        galleryView: true,
        writeInContent: '',
      };
    },
    mounted() {
      if (!this.disabled) {
        this.writeInContent = this.option.writeInContent || ''; // Initialize with the option content
      }
      if (!this.writeInContent) {
        this.writeInContent = getWriteInCache(this.option.id);
      }
    },
    watch: {
      writeInContent(v) {
        this.option.writeInContent = v; // Synchronize writeInContent with the parent option
        setWriteInCache(this.option.id, v);
        this.$emit('update-option');
      },
      disabled(newVal) {
        if (!newVal) {
          this.focusField(); // Focus the field when it becomes enabled
        }
      },
    },
    methods: {
      handleClickTextField(e) {
        e.stopPropagation(); // Prevent click propagation
      },
      handleSpaceKey(e) {
        e.stopPropagation();
      },
      focusField() {
        if (!this.disabled) {
          this.$nextTick(() => {
            const inputField = this.$refs.writeInField; // Ensure the ref name matches your template
            if (inputField) {
              inputField.focus(); // Focus the input field
            }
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
