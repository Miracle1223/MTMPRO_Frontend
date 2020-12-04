<template>
  <v-col col="6" class="pt-1">
    <v-card class="oh-hidden mh-100 h-100">
      <v-card-title class="py-3 secondary white--text">
        Available Fields
        <v-spacer></v-spacer>
        <v-slide-x-reverse-transition>
          <v-btn
            dark
            outlined
            v-show="managing"
            id="newFieldDialog"
            class="mr-2 ml-auto"
            transition="slide-x-reverse-transition"
            @click="createNewField"
            >Add New Field</v-btn
          >
        </v-slide-x-reverse-transition>
        <v-btn
          v-if="showManage"
          class="inline-block float-right"
          @click="managing = !managing"
        >
          <v-icon v-if="managing !== true" size="20" class="mr-2"
            >mdi-cog</v-icon
          >
          {{ managing ? "Done" : "Manage" }}</v-btn
        >
      </v-card-title>
      <!-- <v-toolbar color="white" class="elevation-0">
          <v-text-field class="mt-6" 
          outlined
          dense
          label="Search" 
          prepend-inner-icon="search" 
          v-model="search" 
          clearable @click:clear="clearSearch"></v-text-field>
          </v-toolbar> -->

      <v-list subheader class="w-100 mh-100 oh-auto h-100">
        <v-list-item v-if="sortedFields.length === 0" disabled>
          <v-list-item-content>
            <v-list-item-title v-text="'No Fields'"></v-list-item-title>
          </v-list-item-content>
        </v-list-item>
        <v-list-item v-for="field in sortedFields" :key="field.id">
          <v-list-item-content>
            <v-list-item-title>
              {{ field.name }}
              <span class="caption pl-2">{{
                field.inputType | inputType
              }}</span>
            </v-list-item-title>
          </v-list-item-content>

          <!-- Buttons -->
          <v-list-item-icon>
            <template v-if="managing">
              <v-fade-transition enter-absolute leave-absolute
                ><v-btn icon class="mr-1" @click="editField(field)"
                  ><v-icon>mdi-pencil</v-icon>
                </v-btn>
              </v-fade-transition>
              <v-fade-transition leave-absolute>
                <v-btn
                  icon
                  @click="$refs.removeModal.open(), (fieldToBeRemoved = field)"
                >
                  <v-icon>mdi-delete</v-icon>
                </v-btn>
              </v-fade-transition>
            </template>
            <template v-else>
              <div @click="toggleSelected(field)">
                <v-fade-transition leave-absolute>
                  <v-tooltip bottom>
                    <template v-slot:activator="{ on, attrs }">
                      <v-btn
                        v-bind="attrs"
                        v-on="on"
                        icon
                        :disabled="field.isSelected"
                      >
                        <v-icon>{{
                          field.isSelected ? "mdi-check" : "mdi-plus-circle"
                        }}</v-icon>
                      </v-btn>
                    </template>
                    <span>Add to form</span>
                  </v-tooltip>
                </v-fade-transition>
              </div>
            </template>
          </v-list-item-icon>
        </v-list-item>
      </v-list>
      <field-modal
        ref="fieldModal"
        @fieldCreated="addField"
        @fieldUpdated="fieldUpdate"
      >
      </field-modal>
      <remove-prompt-modal
        :isLoading="loadingRemove"
        @remove="removeField()"
        ref="removeModal"
      />
    </v-card>
  </v-col>
</template>

<script>
import FieldModal from "./FieldModal.vue";
import RemovePromptModal from "@/components/store/RemovePromptModal";

import { inputTypeMap } from "@/utils/utils";
export default {
  components: {
    FieldModal,
    RemovePromptModal
  },
  props: {
    fields: {
      type: Array,
      default: () => []
    },
    newFieldObject: {
      type: Object,
      default: () => {}
    },
    showManage: {
      type: Boolean,
      default: false
    }
    // set obj with the "parent" properties -- parentGarmentTypeId for global form stuff
  },
  data() {
    return {
      managing: false,
      loadingRemove: false,
      fieldToBeRemoved: null,
      editedIndex: -1
    };
  },
  computed: {
    sortedFields() {
      const fields = [...this.fields];
      return fields.sort((a, b) => {
        if (a.name > b.name) {
          return 1;
        } else if (a.name < b.name) {
          return -1;
        }
        return 0;
      });
    }
  },

  methods: {
    createNewField() {
      const field = { ...this.newFieldObject };
      field.options = [...field.options];
      this.$refs.fieldModal.open(field);
    },
    editField(field) {
      this.$refs.fieldModal.open(field, true);
    },
    fieldUpdate(field) {
      const fields = [...this.fields];
      fields.forEach(el => {
        if (el.id == field.id) {
          el.name = field.name;
        }
      });
    },
    addField(field) {
      const fields = [...this.fields];
      this.$set(field, "isSelected", false);
      if (this.$auth.isGlobalAdmin) {
        this.$set(field, "createdBy", "mtmproGlobalAdmin");
      } else {
        this.$set(field, "createdBy", "mtmproStoreAdmin");
      }
      fields.push(field);
      this.$emit("update:fields", fields);
    },
    removeField() {
      // when clicked remove --removeModal
      this.loadingRemove = true;
      const field = this.fieldToBeRemoved;
      this.$emit("deletefield", field);
      this.fieldToBeRemoved = null;
    },
    resetRemovePrompt() {
      // being called via parent ( ManageTemplate.vue )
      this.loadingRemove = false;
      this.$refs.removeModal.cancel();
    },
    toggleSelected(field) {
      this.$emit("fieldToggled", field);
    }
  },
  filters: {
    inputType(v) {
      return inputTypeMap[v];
    }
  }
};
</script>

<style lang="scss" scoped src="../../scss/steppermodal.scss"></style>
<style scoped lang="scss">
.card-title {
  background-color: var(--v-secondary-base);
  color: white;
}
</style>
