<template>
  <v-dialog v-model="isOpen" :activator="activator" max-width="400">
    <v-card>
      <v-card-text class="pt-0">
        <div>
          Change the status of 3 garments to: <v-autocomplete></v-autocomplete>
        </div>

        <tiptap-vuetify
          data-private
          placeholder="Add notes..."
          @focus="isFocused = true"
          @blur="isFocused = false"
          :extensions="extensions"
          :class="{ 'tiptap-focus': isFocused }"
        />
      </v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn color="primary" depressed> Update Status </v-btn>
        <v-btn text> Cancel </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
import {
  TiptapVuetify,
  Heading,
  Bold,
  Italic,
  Strike,
  Underline,
  Code,
  Paragraph,
  BulletList,
  OrderedList,
  ListItem,
  Link,
  Blockquote,
  HardBreak,
  HorizontalRule,
  History,
} from "tiptap-vuetify";
export default {
  components: {
    TiptapVuetify,
  },
  data() {
    return {
      isOpen: false,
      isFocused: false,
      extensions: [
        Link,
        Bold,
        Underline,
        Strike,
        ListItem,
        BulletList,
        OrderedList,
        [
          Heading,
          {
            options: {
              levels: [1, 2, 3],
            },
          },
        ],
        HorizontalRule,
        HardBreak,
      ],
    };
  },
  methods: {
    open() {
      this.isOpen = true;
    },
    cancel() {
      this.isOpen = false;
    },
  },
};
</script>
<style scoped lang="scss"></style>
