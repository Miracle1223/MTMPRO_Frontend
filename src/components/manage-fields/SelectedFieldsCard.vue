<template>
  <v-col col="12" class="col-sm-12 col-md-8" style="margin: 0 auto;">
    <!-- <v-card-title class="secondary white--text">
        My Form
      </v-card-title> -->
    <v-sheet class="mt-12 mb-4">
      <v-btn
        text
        color="primary"
        style=""
        id="newFieldDialog"
        @click="createNewField"
      >
        <v-icon class="mr-3">mdi-plus</v-icon>Add New Field</v-btn
      >
    </v-sheet>
    <v-card outlined>
      <v-list class="pb-4 pt-0">
        <!-- Top Design Bookened -->
        <template v-if="currentStep === 1 && fields.length !== 0">
          <v-list-item disabled>
            <v-list-item-icon>
              <v-icon disabled class="handle move" size="24"
                >mdi-drag-horizontal-variant</v-icon
              >
            </v-list-item-icon>
            <v-list-item-content>
              <v-list-item-title
                >Order Info (Garment Number, Rush Status, Expected
                Date)</v-list-item-title
              >
            </v-list-item-content>
          </v-list-item>
          <v-list-item disabled>
            <v-list-item-icon>
              <v-icon disabled class="handle move" size="24"
                >mdi-drag-horizontal-variant</v-icon
              >
            </v-list-item-icon>
            <v-list-item-content>
              <v-list-item-title
                >Fabric Info (Fabric Image, Supplier, Collection, Fabric Number,
                Length)</v-list-item-title
              >
            </v-list-item-content>
          </v-list-item>
        </template>
        <!-- Top Bookened -->
        <template v-else-if="fields.length !== 0">
          <v-list-item disabled style="border-bottom: 1px solid #ddd">
            <v-list-item-icon>
              <v-icon disabled class="handle move" size="24"
                >mdi-drag-horizontal-variant</v-icon
              >
            </v-list-item-icon>
            <v-list-item-content>
              <v-list-item-title
                >Basic Customer Dimentions (Height, Weight, Shoe
                Size)</v-list-item-title
              >
            </v-list-item-content>
          </v-list-item>
        </template>

        <!-- Empty State -->
        <v-list-item v-if="fields.length === 0" id="list">
          <v-list-item-content>
            <v-list-item-title
              >This form is blank. Please add a field from 'Available Fields' to
              get started.</v-list-item-title
            >
          </v-list-item-content>
        </v-list-item>
        <draggable
          :list="fields"
          ghost-class="ghost"
          :options="{ animation: 200, scroll: true }"
          @start="drag = true"
          @end="drag = false"
          handle=".handle"
        >
          <transition-group name="fade" tag="div">
            <v-list-item
              v-for="field in fields"
              :key="field.id"
              style="border-bottom: 1px solid #ddd"
            >
              <v-list-item-icon>
                <v-icon class="handle move" size="24"
                  >mdi-drag-horizontal-variant</v-icon
                >
              </v-list-item-icon>
              <v-list-item-content>
                <v-list-item-title>
                  {{ field.name }}
                  <span class="caption d-block">{{
                    field.inputType | inputType
                  }}</span>
                </v-list-item-title>
              </v-list-item-content>

              <v-list-item-icon>
                <v-btn
                  icon
                  class="mr-3"
                  @click="$refs.removeModal.open(), (fieldToBeRemoved = field)"
                >
                  <v-icon size="20">mdi-close</v-icon>
                </v-btn>
                <v-btn icon class="mr-1" @click="editField(field)"
                  ><v-icon size="20">mdi-pencil</v-icon>
                </v-btn>
                <!-- <v-btn icon @click="toggleSelected(field)">
                  <v-icon size="22">{{
                    field.isSelected ? "mdi-minus-circle" : "mdi-plus-circle"
                  }}</v-icon>
                </v-btn> -->
              </v-list-item-icon>
            </v-list-item>
          </transition-group>
        </draggable>
        <!--Bookend Footer-->
        <v-list-item disabled v-if="fields.length !== 0">
          <v-list-item-icon>
            <v-icon disabled class="handle move" size="24"
              >mdi-drag-horizontal-variant</v-icon
            >
          </v-list-item-icon>
          <v-list-item-content>
            <v-list-item-title
              >{{ currentStep === 1 ? "Design Photos" : "Customer Photos" }}
            </v-list-item-title>
          </v-list-item-content>
        </v-list-item>
      </v-list>
      <field-modal ref="fieldModal" @fieldUpdated="fieldUpdate"> </field-modal>
    </v-card>
  </v-col>
</template>

<script>
import FieldModal from "./FieldModal.vue";
import { inputTypeMap } from "@/utils/utils";
import draggable from "vuedraggable";
export default {
  components: {
    FieldModal,
    draggable
  },
  props: {
    currentStep: Number,
    fields: {
      type: Array,
      default: () => []
    }
  },
  methods: {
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
.ghost {
  opacity: 1;
  background: #eff8ff;
}
</style>
