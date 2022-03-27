<template>
  <v-dialog v-model="isOpen" :activator="activator" max-width="400">
    <v-card>
      <v-card-text class="pt-2">
        <div class="mt-3">
          Change the status of {{ selectedGarments.length }} garments to:
          <v-autocomplete
            append-icon=""
            autofocus
            dense
            :items="garmentStatuses"
            item-text="name"
            item-value="name"
            v-model="status"
            placeholder="Status"
            ref="customerName"
            @click:clear="clearStatus()"
            clearable
          >
            <template v-slot:no-data>
              <v-list-item>
                <v-list-item-title>No Status</v-list-item-title>
              </v-list-item>
            </template>
            <template slot="item" slot-scope="{ item }">
              <v-list class="d-flex align-center">
                <v-list-item-icon class="mr-5">
                  <div class="d-flex align-center justify-center">
                    <v-icon size="22" :color="item.color">{{
                      item.icon
                    }}</v-icon>
                  </div>
                </v-list-item-icon>
                <v-list-item-content
                  class="d-flex align-center"
                  style="font-size: 0.9rem"
                  >{{ item.name }}
                </v-list-item-content>
              </v-list>
            </template>
          </v-autocomplete>
        </div>

        <tiptap-vuetify
          data-private
          placeholder="Add notes..."
          @focus="isFocused = true"
          @blur="isFocused = false"
          :extensions="extensions"
          :class="{ 'tiptap-focus': isFocused }"
          v-model="note"
        />
      </v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn color="primary" depressed @click="updateStatus">
          Update Status
        </v-btn>
        <v-btn text @click="cancel"> Cancel </v-btn>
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
import { garmentStatuses } from "@/utils/utils";

export default {
  components: {
    TiptapVuetify,
  },
  props: {
    activator: String,
    selectedGarments: Array,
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
      note: "",
      status: "",
      garmentStatuses,
    };
  },
  methods: {
    open() {
      this.isOpen = true;
    },
    cancel() {
      this.isOpen = false;
    },
    clearStatus() {
      this.status = "";
    },
    async updateStatus() {
      try {
        if (!this.status) {
          const obj = {
            message: "Please select a status.",
            color: "error",
          };
          this.$root.openSnackbar(obj);
          return;
        }

        const ids = this.selectedGarments.map((garment) => garment.id);

        await this.$http.put("/garment/update", {
          ids,
          note: this.note,
          status: this.status,
        });

        const obj = {
          message: "Status updated",
          color: "success",
        };
        this.$root.openSnackbar(obj);

        this.cancel();
        this.$emit("update-garments", ids);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
    },
  },
};
</script>
<style scoped lang="scss"></style>
