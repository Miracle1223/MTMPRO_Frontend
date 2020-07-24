<template>
  <v-card style="width:40%" class="ma-4 oh-hidden">
    <div class="d-flex flex-column mh-100 h-100 oh-hidden">
      <v-card-title class="card-title">
        My Selected Fields
      </v-card-title>
      <v-list subheader class="w-100 mh-100 oh-auto h-100">
        <v-list-item v-if="fields.length === 0" disabled>
          <v-list-item-content>
            <v-list-item-title v-text="'No Fields'"></v-list-item-title>
          </v-list-item-content>
        </v-list-item>
        <draggable
          :list="fields"
          ghost-class="ghost"
          @start="drag = true"
          @end="drag = false"
          handle=".handle"
        >
          <v-list-item v-for="field in fields" :key="field.id">
            <v-list-item-icon>
              <v-icon class="handle move">mdi-drag-horizontal-variant</v-icon>
            </v-list-item-icon>
            <v-list-item-content>
              <v-list-item-title>
                {{ field.name }} {{ field.displayOrder }}
                <span class="caption pl-2">{{
                  field.inputType | inputType
                }}</span>
              </v-list-item-title>
            </v-list-item-content>

            <v-list-item-icon>
              <v-icon color="primary" @click="toggleSelected(field)">{{
                field.isSelected ? "mdi-minus-circle" : "mdi-plus-circle"
              }}</v-icon>
            </v-list-item-icon>
          </v-list-item>
        </draggable>
      </v-list>
    </div>
  </v-card>
</template>

<script>
import { inputTypeMap } from "@/utils/utils";
import draggable from "vuedraggable";
export default {
  components: {
    draggable
  },
  props: {
    fields: {
      type: Array,
      default: () => []
    }
  },
  methods: {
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

.ghost {
  opacity: 0.5;
  background: #eff8ff;
}
</style>
