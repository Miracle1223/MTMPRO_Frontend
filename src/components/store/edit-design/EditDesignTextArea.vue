<template>
  <v-col class="px-6 mt-3">
    <tiptap-vuetify
      placeholder="Add notes..."
      class="tip-tap-editor-text-area"
      v-model="textarea"
      :extensions="extensions"
      @focus="(isFocused = true), $emit('focus')"
      @blur="(isFocused = false), $emit('blur')"
      :class="{ 'tiptap-focus': isFocused }"
    />
    <v-btn
      v-if="showclear"
      class="float-right mt-4 btn-darken"
      text
      @click="(textarea = ''), update()"
      >Clear Field</v-btn
    >
  </v-col>
</template>

<script>
import {
  TiptapVuetify,
  Bold,
  ListItem,
  BulletList,
  OrderedList,
  History
} from "tiptap-vuetify";
import mixin from "@/utils/mixin";
export default {
  name: "EditDesignTextArea",
  mixins: [mixin],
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
  components: {
    TiptapVuetify
  },
  data() {
    return {
      textarea: "",
      extensions: [Bold, ListItem, BulletList, OrderedList, History],
      initialVal: null,
      isFocused: false
    };
  },
  mounted() {
    this.setDefault();
  },
  watch: {
    textarea() {
      this.update();
    }
  },
  methods: {
    update() {
      let updatedVal = this.item;
      updatedVal["selected"] = this.textarea;
      this.$emit("update", updatedVal);
    },
    setDefault() {
      if (Object.keys(this.item).length) {
        this.textarea = this.item.selected;
        this.initialVal = this.item.selected ? this.item.selected : "";
      }
    }
  }
};
</script>

<style lang="scss" scoped src="../../../scss/formmodal.scss"></style>
<style lang="css" scoped>
.tip-tap-editor-text-area .tiptap-vuetify-editor__content {
  min-height: 200px;
  max-height: 300px;
  max-width: 400px;
}
.ProseMirror {
  min-height: 150px;
}
.tiptap-focus {
  border: 2px solid;
  border-color: var(--v-primary-base);
  border-radius: 5px;
}
.tiptap-unfocus {
  border-color: transparent;
}
@media screen and (max-width: 700px) {
  .tip-tap-editor-text-area .tiptap-vuetify-editor__content {
    max-width: 200px;
  }
}
</style>
