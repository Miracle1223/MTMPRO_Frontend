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
        <v-list-item
          v-for="(measurement, i) in sortedMeasurementFields"
          :key="measurement.id ? measurement.id : i"
        >
          <v-list-item-content>
            <v-list-item-title>
              {{ measurement.name }}
              <span class="caption">Type</span>
            </v-list-item-title>
          </v-list-item-content>

          <v-list-item-icon>
            <template v-if="managing">
              <v-icon color="primary">mdi-eye</v-icon>
              <v-icon color="primary">mdi-pencil</v-icon>
              <v-icon color="primary">mdi-delete</v-icon>
            </template>
            <template v-else>
              <v-icon
                color="primary"
                @click="measurement.isSelected = !measurement.isSelected"
                >{{
                  measurement.isSelected
                    ? "mdi-check-circle"
                    : "mdi-plus-circle"
                }}</v-icon
              >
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
      <field-modal ref="fieldModal"> </field-modal>
    </div>
  </v-card>
</template>

<script>
import FieldModal from "./FieldModal.vue";
export default {
  components: {
    FieldModal
  },
  data() {
    return {
      sortedMeasurementFields: [
        {
          id: 0,
          name: "test",
          type: 1,
          isSelected: false
        },
        {
          id: 1,
          name: "test",
          type: 1,
          isSelected: false
        },
        {
          id: 2,
          name: "test",
          type: 1,
          isSelected: false
        },
        {
          id: 3,
          name: "test",
          type: 1,
          isSelected: false
        },
        {
          id: 4,
          name: "test",
          type: 1,
          isSelected: false
        },
        {
          id: 5,
          name: "test",
          type: 1,
          isSelected: false
        }
      ],
      managing: false
    };
  },
  methods: {
    createNewField() {
      const field = {
        name: "Field Name",
        inputType: null,
        options: [],
        isGlobal: true,
        type: "MEASUREMENT"
      };
      this.$refs.fieldModal.open(field);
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
