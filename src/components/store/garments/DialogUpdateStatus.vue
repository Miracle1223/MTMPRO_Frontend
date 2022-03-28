<template>
  <v-dialog v-model="isOpen" :activator="activator" max-width="400">
    <v-card>
      <v-card-text>
        <div class="pb-2">
          Change the status of {{ selectedGarments.length }} garments to:
        </div>
        <v-autocomplete
          autofocus
          outlined
          dense
          :items="garmentStatuses"
          item-text="name"
          item-value="name"
          v-model="status"
          placeholder="Status"
          ref="customerName"
          @click:clear="clearStatus()"
          clearable
          hide-details
          class="pb-5"
        >
          <template v-slot:no-data>
            <v-list-item>
              <v-list-item-title>No Status</v-list-item-title>
            </v-list-item>
          </template>
          <template slot="item" slot-scope="{ item }">
            <v-list dense class="py-0">
              <v-list-item class="px-2">
                <v-list-item-icon class="mr-5">
                  <div class="d-flex align-center justify-center">
                    <v-icon size="20" :color="item.color">{{
                      item.icon
                    }}</v-icon>
                  </div>
                </v-list-item-icon>
                <v-list-item-content class="d-flex align-center"
                  ><v-list-item-title>{{ item.name }}</v-list-item-title>
                </v-list-item-content>
              </v-list-item>
            </v-list>
          </template>
        </v-autocomplete>

        <tiptap-vuetify
          data-private
          placeholder="Add a note to the updated status..."
          @focus="isFocused = true"
          @blur="isFocused = false"
          :extensions="extensions"
          :class="{ 'tiptap-focus': isFocused }"
          class=""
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
  Bold,
  Underline,
  BulletList,
  OrderedList,
  ListItem,
  Link,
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
      extensions: [Link, Bold, Underline, ListItem, BulletList, OrderedList],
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
<style scoped lang="scss">
.v-list--dense::v-deep .v-list-item {
  height: 40px;
}

.tiptap-vuetify-editor::v-deep {
  .tiptap-vuetify-editor__toolbar .v-toolbar {
    padding: 0 5px;
  }
  .v-btn--icon.v-size--small .v-icon {
    height: 20px;
    font-size: 20px;
    width: 20px;
  }
  .v-card {
    box-shadow: none;
    outline: 1px #999 solid;
  }
  .ProseMirror {
    min-height: 60px;
    margin-top: 10px !important;
  }
}
</style>
