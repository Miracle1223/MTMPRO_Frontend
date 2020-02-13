<template>
  <v-card style="width:40%" class="ma-4 oh-hidden">
    <div class="d-flex flex-column mh-100 h-100 oh-hidden">
      <v-card-title class="card-title">
        Fields
      </v-card-title>
      <v-list subheader class="w-100 mh-100 oh-auto h-100">
        <v-list-item
          v-for="(measurement, i) in sortedFields"
          :key="measurement.id ? measurement.id : i"
        >
          <v-list-item-content>
            <v-list-item-title>
              {{ measurement.name }}
              <span class="caption pl-2">{{
                measurement.inputType | inputType
              }}</span>
            </v-list-item-title>
          </v-list-item-content>

          <v-list-item-icon>
            <v-icon
              color="primary"
              @click="measurement.isSelected = !measurement.isSelected"
              >{{
                measurement.isSelected ? "mdi-check-circle" : "mdi-plus-circle"
              }}</v-icon
            >
          </v-list-item-icon>
        </v-list-item>
      </v-list>
    </div>
  </v-card>
</template>

<script>
import { inputTypeMap } from "@/utils/utils";
export default {
  props: {
    fields: {
      type: Array,
      default: () => []
    }
  },
  computed: {
    sortedFields() {
      const fields = this.fields;
      return fields.sort((a, b) => {
        a.displayOrder - b.displayOrder;
      });
    }
  },
  filters: {
    inputType(v) {
      return inputTypeMap[v];
    }
  },
  watch: {
    fields: {
      handler() {},
      deep: true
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
