<template>
  <v-dialog
    v-model="dialog"
    persistent
    :activator="activator"
    max-width="1000"
    content-class="hide-overflow-x"
  >
    <v-card>
      <v-card-title>Jacket Alteration Options</v-card-title>
      <v-card-text class="pt-3 mx-5">
        <draggable
          :list="fields"
          animation="200"
          :options="{ animation: 200, scroll: true }"
          @start="
            drag = true;
            hideFieldHint = true;
          "
          @end="
            drag = false;
            hideFieldHint = false;
          "
          handle=".handle"
          force-fallback="true"
          @change="updateDragSortOrder"
        >
          <transition-group name="field" tag="div">
            <!-- Form Fields -->
            <div v-for="field in fields" :key="field.id" class="field">
              <v-list-item>
                <v-list-item-icon
                  @mousedown="dragItem = true"
                  @mouseup="dragItem = false"
                  @mouseleave="dragItem = false"
                >
                  <v-icon class="handle move" size="20"
                    >mdi-drag-horizontal-variant</v-icon
                  >
                </v-list-item-icon>
                <v-list-item-content
                  :style="{ 'min-width: 190px': $vuetify.breakpoint.mdAndUp }"
                >
                  <v-card-text class="pa-0 black--text">
                    <span
                      class="font-weight-bold"
                      v-if="field.inputType == 'SECTION'"
                    >
                      {{ field.name }}
                    </span>
                    <span v-else>{{ field.name }}</span>
                    <span v-if="field.required" style="margin-left: 1px"
                      >*</span
                    >
                    <span class="caption d-block" v-if="field.mfCode">
                      {{ field.mfCode }}
                    </span>
                  </v-card-text>
                </v-list-item-content>
                <!-- field type -->
                <v-list-item-content v-if="$vuetify.breakpoint.smAndUp"
                  ><v-card-text
                    class="pa-0 grey--text"
                    style="font-size: 0.82rem"
                  >
                    <div v-if="field.inputType == 'ALPHA_NUM'">
                      Text Single-Line
                    </div>
                    <div v-else-if="field.inputType == 'TEXT'">
                      Text Multiple-Lines
                    </div>
                    <div v-else-if="field.inputType == 'SINGLE_SELECT'">
                      Select Single
                    </div>
                    <div v-else-if="field.inputType == 'MULTI_SELECT'">
                      Select Multiple
                    </div>
                    <div v-else-if="field.inputType == 'NUMERIC'">Number</div>
                    <div v-else-if="field.inputType == 'BOOLEAN'">
                      BOOLEAN (Depreciated)
                    </div>
                    <div v-else-if="field.inputType == 'SECTION'">Section</div>
                  </v-card-text></v-list-item-content
                >

                <v-list-item-icon
                  class="field-buttons"
                  v-if="$vuetify.breakpoint.smAndUp"
                  style="min-width: 134px; margin-top: 7px"
                  ><div v-if="!dragItem">
                    <v-btn
                      class="mr-2 primary--text"
                      small
                      depressed
                    >
                      <v-icon left size="15">mdi-pencil</v-icon>
                      Edit Field
                    </v-btn>
                    <v-btn
                      icon
                      small
                      @click="
                        $refs.removeModal.open(), (fieldToBeRemoved = field)
                      "
                    >
                      <v-icon size="16" color="error">
                        mdi-trash-can-outline
                      </v-icon>
                    </v-btn>
                  </div>
                </v-list-item-icon>

                <!-- mobile buttons -->
                <v-list-item-icon v-else-if="$vuetify.breakpoint.xs">
                  <v-btn
                    icon
                    small
                    id="edit-option-button"
                    class="mr-4"
                    @click="editField(field)"
                    ><v-icon size="20">mdi-pencil</v-icon>
                  </v-btn>
                  <v-btn
                    icon
                    small
                    @click="
                      $refs.removeModal.open(), (fieldToBeRemoved = field)
                    "
                  >
                    <v-icon size="16" color="error">
                      mdi-trash-can-outline
                    </v-icon></v-btn
                  >
                </v-list-item-icon>
              </v-list-item>
            </div>
          </transition-group>
        </draggable>
      </v-card-text>
      <v-card-actions class="pt-0">
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          depressed
          @click="updateNote()"
          :loading="updatingNote"
        >
          Save
        </v-btn>
        <v-btn
          depressed
          @click="
            resetForm();
            dialog = false;
          "
        >
          Cancel
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
import { mapGetters } from "vuex";
import draggable from "vuedraggable";

export default {
  props: {
    activator: String,
  },
  components: {
    draggable,
  },
  data() {
    return {
      dialog: false,
      valid: false,
      updatingNote: false,
      fabricPO: null,
      fabricPOId: 0,
      note: "",
      fields: [
        { id: 1, name: "Sleeve Right" },
        { id: 2, name: "Sleeve Left" },
        { id: 3, name: "Sleeves Both" },
        { id: 4, name: "Bicep" },
        { id: 5, name: "Armhole" },
        { id: 6, name: "Shoulder Left" },
        { id: 7, name: "Shoulder Right" },
        { id: 8, name: "Shoulders Both" },
        { id: 9, name: "Chest" },
        { id: 10, name: "Center Back" },
        { id: 11, name: "Side Seams" },
        { id: 12, name: "Button" },
        { id: 13, name: "Pocket" },
        { id: 14, name: "Coat Length" },
        { id: 15, name: "Other" },
      ],
      drag: false,
      highlightHint: false,
      dragItem: false,
      hoverMenu: false,
      loadingRemove: false,
      fieldToBeRemoved: null,
      fieldModalOpened: false,
      hoverAddField: false,
      addFieldAfter: null,
      hideFieldHint: false,
      hoverTopField: false,
    };
  },
  computed: {
    ...mapGetters(["storeId"]),
  },
  methods: {
    open(fabricPO) {
      this.resetForm();
      this.dialog = true;
      this.fabricPO = fabricPO;
      this.note = fabricPO.note;
      this.fabricPOId = fabricPO.id;
    },
    resetForm() {
      this.updatingNote = false;
      this.note = "";
      this.fabricPOId = 0;
      this.fabricPO = null;
    },
    async updateNote() {
      const vm = this;
      try {
        this.updatingNote = true;
        const resp = await vm.$http.put(
          `/fabric-po/update-note/${this.fabricPOId}`,
          {
            note: this.note,
          }
        );
        if (resp.data == "failed") {
          const obj = {
            message: "Cannot update note.",
            color: "error",
          };
          vm.$root.openSnackbar(obj);
          return;
        }
        const obj = {
          message: "Note updated!",
          color: "success",
        };
        vm.updatingNote = false;
        vm.$root.openSnackbar(obj);
        vm.dialog = false;
        this.fabricPO.note = resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    updateDragSortOrder() {},
  },
};
</script>
<style scoped lang="scss">
.v-list-item__title::v-deep {
  font-size: 0.875rem;
}
.add-field-target {
  // background: rgba(0, 0, 0, 0.5);
  height: 32px;
  width: 34px;
  position: absolute;
  margin: -14px 0 0 -35px;
  cursor: pointer;
  z-index: 3;
}
.add-field-show {
  position: absolute;
  width: -webkit-fill-available;
  padding: 0;
  z-index: 2;
  margin-left: -32px;
  margin-top: -10px;

  .v-icon {
    // margin-left: -3px;
    margin-top: -18px;
  }
  .divider {
    width: calc(100% - 18px);
    margin-left: 18px;
    margin-top: -22px;
    height: 2px;
    background: var(--v-accent-base);
  }
}
</style>
