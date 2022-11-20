<template>
  <div class="pt-5">
    <tiptap-vuetify
      placeholder="Add notes..."
      v-model="textarea"
      :extensions="extensions"
      @focus="(isFocused = true), $emit('focus')"
      @blur="(isFocused = false), $emit('blur')"
      :class="{ 'tiptap-focus': isFocused }"
      @keydown="onKeyDown"
    />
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
} from "tiptap-vuetify";
import mixin from "@/utils/mixin";
export default {
  name: "EditDesignTextArea",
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
      textarea: "",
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
      if (val.length <= 700) {
        this.update();
      }
    },
  },
  methods: {
    update() {
      let updatedVal = this.item;
      updatedVal["selected"] = this.textarea[4] != "/" ? this.textarea : "";
      this.$emit("update", updatedVal);
    },
    setDefault() {
      if (Object.keys(this.item).length) {
        this.textarea = this.item.selected ? this.item.selected : "";
        this.initialVal = this.item.selected ? this.item.selected : "";
      }
    },
    onKeyDown(evt) {
      if (this.textarea && this.textarea.length >= 700) {
        if (evt.keyCode >= 48 && evt.keyCode <= 90) {
          evt.preventDefault();
          const obj = {
            message: "Text Limit cannot exceed 700 characters",
            color: "error",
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
.tiptap-vuetify-editor::v-deep .v-sheet.v-card:not(.v-sheet--outlined) {
  box-shadow: none;
  -webkit-box-shadow: none;
  border: thin solid rgba(0, 0, 0, 0.12);

  .ProseMirror {
    font-size: 0.97rem;
  }
}
</style>
