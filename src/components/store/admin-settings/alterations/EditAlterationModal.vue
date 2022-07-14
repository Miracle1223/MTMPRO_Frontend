<template>
  <v-dialog v-model="dialog" persistent :activator="activator" max-width="800">
    <v-card>
      <v-card-title
        >{{ garmentType ? garmentType.garmentType : "" }} Alteration Options
      </v-card-title>
      <v-card-text>
        <v-row>
          <!-- show list of actions in the col with v-list selectable -->
          <v-col cols="4">
            <v-list style="width: 100%" class="select-list">
              <v-list-item-group v-model="curActionIndex">
                <v-list-item
                  v-for="(action, i) in actions"
                  :key="i"
                  active-class="selected"
                >
                  <v-list-item-icon class="mr-5">
                    <v-icon
                      :size="action.iconSize"
                      style="position: absolute"
                      :style="action.style"
                      >{{ action.icon }}</v-icon
                    >
                  </v-list-item-icon>
                  <v-list-item-content>
                    <v-list-item-title>{{ action.text }}</v-list-item-title>
                  </v-list-item-content>
                </v-list-item>
              </v-list-item-group>
            </v-list>
          </v-col>
          <!-- when user secelt an action show a custom list in this col -->
          <v-col>
            <div>
              <v-btn color="primary" depressed @click="addField()">
                Add Option
              </v-btn>
            </div>
            <div>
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
                        :style="{
                          'min-width: 190px': $vuetify.breakpoint.mdAndUp,
                        }"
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
                          <div v-else-if="field.inputType == 'NUMERIC'">
                            Number
                          </div>
                          <div v-else-if="field.inputType == 'BOOLEAN'">
                            BOOLEAN (Depreciated)
                          </div>
                          <div v-else-if="field.inputType == 'SECTION'">
                            Section
                          </div>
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
                            @click="editName(field)"
                          >
                            <v-icon left size="15">mdi-pencil</v-icon>
                            Rename
                          </v-btn>
                          <v-btn
                            icon
                            small
                            @click="
                              $refs.removeModal.open(),
                                (fieldToBeRemoved = field)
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
                          @click="editName(field)"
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
            </div>
          </v-col>
        </v-row>
      </v-card-text>

      <v-card-actions class="pt-0">
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          depressed
          @click="updateFields()"
          :loading="updatingFields"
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
    <edit-name-modal ref="editNameModal"></edit-name-modal>
    <dialog-delete-item
      :item="'field'"
      @remove="removeField()"
      ref="removeModal"
    />
  </v-dialog>
</template>

<script lang="ts">
import { mapGetters } from "vuex";
import draggable from "vuedraggable";
import EditNameModal from "@/components/store/admin-settings/alterations/EditNameModal.vue";
import DialogDeleteItem from "@/components/store/DialogDeleteItem.vue";

export default {
  props: {
    activator: String,
  },
  components: {
    draggable,
    EditNameModal,
    DialogDeleteItem,
  },
  data() {
    return {
      dialog: false,
      updatingFields: false,
      fields: [],
      deletedIds: [],
      drag: false,
      dragItem: false,
      fieldToBeRemoved: null,
      hideFieldHint: false,
      garmentType: null,
      actions: [
        {
          text: "Take in",
          icon: "mdi-format-horizontal-align-center",
          iconSize: 22,
          style: "margin-top: -3px",
        },

        {
          text: "Let Out",
          icon: "mdi-arrow-expand-horizontal",
          iconSize: 22,
          style: "margin-top: -2px",
        },
        {
          text: "Shorten",
          icon: "mdi-arrow-expand-up",
          iconSize: 18,
          style: "margin-left: 2px",
        },
        {
          text: "Lengthen",
          icon: "mdi-arrow-expand-down",
          iconSize: 18,
          style: "margin-left: 2px",
        },
        {
          text: "Take Up",
          icon: "mdi-arrow-collapse-up",
          iconSize: 18,
          style: "margin-left: 2px",
        },
        {
          text: "Lower",
          icon: "mdi-arrow-collapse-down",
          iconSize: 18,
          style: "margin-left: 2px",
        },
        {
          text: "Add",
          icon: "mdi-plus",
          iconSize: 25,
          style: "margin-left: -1px; margin-top:-5px",
        },
        {
          text: "Remove",
          icon: "mdi-close",
          iconSize: 24,
          style: "margin-top: -1px; margin-left:1px",
        },
        {
          text: "Ease",
          icon: "mdi-arrow-expand-all",
          iconSize: 18,
          style: "margin-left: 2px",
        },
        {
          text: "Rotate",
          icon: "mdi-reload",
          iconSize: 22,
          style: "margin-top: -1px; margin-left: 4px",
        },
        {
          text: "Other",
          // icon: "mdi-reload",
          // iconSize: 22,
          // style: "margin-top: -1px; margin-left: 4px",
        },
      ],
    };
  },
  computed: {
    ...mapGetters(["storeId"]),
  },
  methods: {
    open(garmentType) {
      this.resetForm();
      this.dialog = true;
      this.garmentType = garmentType;
      this.fetchAlterationFields();
    },
    resetForm() {
      this.fields = [];
      this.deletedIds = [];
      this.updatingFields = false;
    },
    updateDragSortOrder() {},
    async fetchAlterationFields() {
      const vm = this;
      try {
        const resp = await vm.$http.get(
          `/alteration-lists/get-fields/${vm.storeId}/${vm.garmentType.garmentTypeId}`
        );
        resp.data.sort((field1, field2) => {
          return field1.sortOrder - field2.sortOrder;
        });
        this.fields = resp.data;
        this.fields.forEach((field) => {
          field.isNew = false;
        });
      } catch (error) {
        console.log(error);
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    editName(field) {
      this.$refs.editNameModal.open(field);
    },
    async updateFields() {
      const vm = this;
      try {
        vm.updatingFields = true;
        const resp = await vm.$http.post(
          `/alteration-lists/update-fields/${vm.storeId}/${vm.garmentType.garmentTypeId}`,
          {
            fields: vm.fields,
            deletedIds: vm.deletedIds,
          }
        );

        vm.updatingFields = false;

        if (resp.data == "failed") {
          const obj = {
            message: "Failed to update fields",
            color: "error",
          };
          vm.$root.openSnackbar(obj);
          return;
        }

        const obj = {
          message: "Alteration fields saved",
          color: "success",
        };
        vm.$root.openSnackbar(obj);
        vm.cancel();
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    addField() {
      let newId = Math.max(0, ...this.fields.map((field) => field.id)) + 1;
      this.fields.unshift({
        id: newId,
        name: "New Field",
        sortOrder: 1,
        isNew: true,
      });
      this.$refs.editNameModal.open(this.fields[0]);
    },
    removeField() {
      let index = this.fields.indexOf(this.fieldToBeRemoved);

      if (index != -1) {
        this.fields.splice(index, 1);
      }
      if (this.fieldToBeRemoved && !this.fieldToBeRemoved.isNew) {
        this.deletedIds.push(this.fieldToBeRemoved.id);
      }
      this.$refs.removeModal.cancel();
    },
    cancel() {
      this.resetForm();
      this.dialog = false;
    },
  },
};
</script>
<style scoped lang="scss">
.field {
  border-top: 1px solid #878278;
}
.field:last-child {
  border-bottom: 1px solid #878278;
}
</style>
