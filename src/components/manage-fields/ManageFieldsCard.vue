<template>
  <v-card style="width:40%" class="ma-4 oh-hidden">
    <div class="d-flex flex-column mh-100 h-100 oh-hidden">
      <v-card-title class="card-title">
        Fields
        <v-btn small class="ml-auto" @click="managing = !managing">
          {{ managing ? "Done" : "Manage" }}</v-btn
        >
      </v-card-title>
      <v-list subheader class="w-100 mh-100 oh-auto h-100">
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
              <v-icon color="primary">mdi-eye</v-icon>

              <v-icon color="primary" @click="editField(field)"
                >mdi-pencil</v-icon
              >

              <v-icon color="primary">mdi-delete</v-icon>
            </template>
            <template v-else>
              <div @click="toggleSelected(field)" class="pointer">
                <v-icon color="primary">{{
                  field.isSelected ? "mdi-check-circle" : "mdi-plus-circle"
                }}</v-icon>
              </div>
            </template>
          </v-list-item-icon>
        </v-list-item>
      </v-list>
      <v-btn
        v-show="managing"
        id="newFieldDialog"
        color="primary"
        dark
        class="ma-2 flex-grow-0"
        @click="createNewField"
        >Create New Field</v-btn
      >
      <field-modal ref="fieldModal" @fieldCreated="addField"> </field-modal>
    </div>
  </v-card>
</template>

<script>
import FieldModal from "./FieldModal.vue";
import { inputTypeMap } from "@/utils/utils";
export default {
  components: {
    FieldModal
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
    // set obj with the "parent" properties -- parentGarmentTypeId for global form stuff
  },
  data() {
    return {
      managing: false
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
      fields.push(field);
      this.$emit("update:fields", fields);
    },
    toggleSelected(field) {
      console.log("toggle field", field);
      this.$emit("fieldToggled", field);
    }
  },
  watch: {
    fields: {
      handler(fields) {
        console.log("fields updated", fields);
        this.$forceUpdate();
        console.log("force ipdate");
      }
    },
    deep: true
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
  background-color: var(--v-primary-base);
  color: white;
}
</style>

<style lang="scss">
.center-container {
  justify-content: space-around;
}
</style>
