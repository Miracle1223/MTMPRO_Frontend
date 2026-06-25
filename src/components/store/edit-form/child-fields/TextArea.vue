<template>
  <div class="pt-5">
    <tiptap-vuetify
      ref="tiptap"
      v-model="textarea"
      @focus="(isFocused = true), $emit('focus')"
      @blur="(isFocused = false), $emit('blur')"
      :class="{ 'tiptap-focus': isFocused }"
      @keydown="onKeyDown"
      :extensions="extensions"
    />
    <div
      class="text-area-counter"
      :class="{ 'text-area-counter--over': plainTextLength > 500 }"
    >
      {{ plainTextLength }}/500 characters
    </div>
  </div>
</template>

<script>
  import {
    TiptapVuetify,
    Bold,
    ListItem,
    BulletList,
    OrderedList,
    History,
  } from 'tiptap-vuetify';
  import mixin from '@/utils/mixin';
  export default {
    name: 'EditDesignTextArea',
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
    components: {
      TiptapVuetify,
    },
    data() {
      return {
        textarea: '',
        extensions: [Bold, ListItem, BulletList, OrderedList, History],
        initialVal: null,
        isFocused: false,
      };
    },
    mounted() {
      this.setDefault();
    },
    watch: {
      textarea(val) {
        if (this.plainTextLength <= 500) {
          this.update();
        }
        const editor = this.$refs.tiptap.editor;
        if (!editor.focused) {
          editor.setContent(val, false);
        }
      },
    },
    computed: {
      plainTextLength() {
        return this.textarea.replace(/<[^>]*>/g, '').trim().length;
      },
    },
    methods: {
      update() {
        let updatedVal = this.item;
        updatedVal['selected'] =
          this.textarea != '<p></p>' ? this.textarea : '';
        this.$emit('update', updatedVal);
      },
      setDefault() {
        if (Object.keys(this.item).length) {
          this.textarea = this.item.selected ? this.item.selected : '';
          this.initialVal = this.item.selected ? this.item.selected : '';
        }
      },
      onKeyDown(evt) {
        if (this.plainTextLength >= 500) {
          if (evt.keyCode >= 48 && evt.keyCode <= 90) {
            evt.preventDefault();
            const obj = {
              message: 'Text Limit cannot exceed 500 characters',
              color: 'error',
            };
            this.$root.openSnackbar(obj);
            return;
          }
        }
      },
    },
  };
</script>

<style lang="scss" scoped src="../../../../scss/editform.scss"></style>
<style lang="scss" scoped>
  .tiptap-vuetify-editor::v-deep {
    .ProseMirror {
      font-size: 0.97rem;
    }
  }
  .text-area-counter {
    text-align: right;
    font-size: 0.75rem;
    color: rgba(0, 0, 0, 0.6);
    margin-top: 4px;
    &--over {
      color: #f44336;
      font-weight: 500;
    }
  }
</style>
