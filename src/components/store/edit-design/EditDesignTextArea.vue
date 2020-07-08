<template>
  <div class="edit-design-card-text-area">
    <tiptap-vuetify
      class="tip-tap-editor-text-area"
      v-model="textarea"
      :extensions="extensions"
    />
    <v-btn class="float-right mt-2" text @click="(textarea = ''), update()"
      >Clear Field</v-btn
    >
  </div>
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
export default {
  name: "EditDesignTextArea",
  props: {
    item: {
      type: Object,
      default: () => {}
    }
  },
  components: {
    TiptapVuetify
  },
  data() {
    return {
      textarea: "",
      extensions: [Bold, ListItem, BulletList, HorizontalRule, History]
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
      }
    }
  }
};
</script>

<style lang="css">
.edit-design-card-text-area {
  margin: 0 auto;
  width: 90%;
}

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
