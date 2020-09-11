<template>
  <v-col class="px-5">
    <tiptap-vuetify
      class="tip-tap-editor-text-area"
      v-model="textarea"
      :extensions="extensions"
    />
    <v-btn
      v-if="showclear"
      class="float-right mt-2"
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
  BulletList,
  ListItem,
  HorizontalRule,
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
      extensions: [Bold, ListItem, BulletList, HorizontalRule, History],
      initialVal: null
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

<style lang="css">
.tip-tap-editor-text-area .tiptap-vuetify-editor__content {
  min-height: 200px;
  max-height: 300px;
  max-width: 400px;
}
@media screen and (max-width: 700px) {
  .tip-tap-editor-text-area .tiptap-vuetify-editor__content {
    max-width: 200px;
  }
}
</style>
