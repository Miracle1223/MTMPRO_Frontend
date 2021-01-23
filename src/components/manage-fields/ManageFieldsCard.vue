<template>
  <v-col col="4" class="pt-1 col-sm-6 col-md-5 col-12">
    <v-card class="pb-4">
      <v-card-title class="secondary white--text">
        Available Fields
        <!-- <v-btn
          v-if="showManage"
          class="inline-block float-right"
          @click="managing = !managing"
        >
          <v-icon v-if="managing !== true" size="20" class="mr-2"
            >mdi-cog</v-icon
          >
          {{ managing ? "Done" : "Manage" }}</v-btn
        > -->
      </v-card-title>
      <v-sheet class="pa-3">
        <v-btn
          large
          color="primary"
          outlined
          id="newFieldDialog"
          class="w-100"
          transition="slide-x-reverse-transition"
          @click="createNewField"
        >
          <v-icon class="mr-3" color="primary">mdi-plus</v-icon>Add Field</v-btn
        >
      </v-sheet>

      <v-list class="pb-0">
        <v-list-item v-if="sortedFields.length === 0">
          <v-list-item-content>
            <v-list-item-title
              >No fields available. Please add a field.</v-list-item-title
            >
          </v-list-item-content>
        </v-list-item>

        <!--Field Item-->
        <transition-group name="fade" tag="div">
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
              <v-btn
                icon
                class="mr-2"
                @click="$refs.removeModal.open(), (fieldToBeRemoved = field)"
              >
                <v-icon size="22">mdi-delete</v-icon>
              </v-btn>
              <v-btn icon class="mr-2" @click="editField(field)"
                ><v-icon size="22">mdi-pencil</v-icon>
              </v-btn>
              <div @click="toggleSelected(field)">
                <!-- <v-tooltip bottom> -->
                <!-- <template v-slot:activator="{ on, attrs }"> -->
                <v-btn icon :disabled="field.isSelected">
                  <v-icon size="22">mdi-plus-circle</v-icon>
                </v-btn>
                <!-- </template> -->
                <!-- <span>Add to form</span> -->
                <!-- </v-tooltip> -->
              </div>
            </v-list-item-icon>
          </v-list-item>
        </transition-group>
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
    }
    // showManage: {
    //   type: Boolean,
    //   default: false
    // }
    // set obj with the "parent" properties -- parentGarmentTypeId for global form stuff
  },
  data() {
    return {
      // managing: false,
      loadingRemove: false,
      fieldToBeRemoved: null,
      editedIndex: -1
    };
  },
  computed: {
    sortedFields() {
      const fields = [...this.fields];
      const filteredFields = fields.filter(
        (field, isSelected) => field.isSelected !== true
      );
      return filteredFields.sort((a, b) => {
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
          el.inputType = field.inputType;
          el.options = field.options;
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
<style scoped lang="scss"></style>
