<template>
  <v-col col="6">
    <v-card class="oh-hidden d-flex flex-column mh-100 h-100">
      <v-card-title class="card-title">
        Available Fields
        <v-slide-x-reverse-transition>
          <v-btn
            small
            tile
            outlined
            v-show="managing"
            id="newFieldDialog"
            color="primary"
            class="mr-2 flex-grow-0"
            transition="slide-x-reverse-transition"
            @click="createNewField"
            >Add New Field</v-btn
          >
        </v-slide-x-reverse-transition>
        <v-btn
          small
          tile
          v-if="showManage"
          class="ml-auto"
          @click="managing = !managing"
        >
          <!--					<v-icon size="1" dark class="mr-2">mdi-cog</v-icon>-->
          {{ managing ? "Done" : " Manage" }}</v-btn
        >
      </v-card-title>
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

          <v-list-item-icon>
            <template v-if="managing">
              <!--<v-icon color="primary">mdi-eye</v-icon>-->

              <v-icon class="mr-3" @click="editField(field)">mdi-pencil</v-icon>

              <v-icon
                @click="$refs.removeModal.open(), (fieldToBeRemoved = field)"
                >mdi-delete</v-icon
              >
            </template>
            <template v-else>
              <div @click="toggleSelected(field)" class="pointer">
                <v-icon color="primary">{{
                  field.isSelected ? "mdi-check" : "mdi-plus-circle"
                }}</v-icon>
              </div>
            </template>
          </v-list-item-icon>
        </v-list-item>
      </v-list>
      <field-modal ref="fieldModal" @fieldCreated="addField"> </field-modal>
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
      fieldToBeRemoved: null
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

<style scoped lang="scss">
.card-title {
  background-color: var(--v-secondary-base);
  color: white;
}
</style>

<style lang="scss">
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.5s;
}
.fade-enter, .fade-leave-to /* .fade-leave-active below version 2.1.8 */ {
  opacity: 0;
}

.center-container {
  justify-content: space-around;
}
</style>
