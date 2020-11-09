<template>
  <v-col col="6" class="pt-1">
    <v-card class="oh-hidden d-flex flex-column mh-100 h-100">
      <v-card-title class="secondary white--text" style="padding: 14px 18px">
        My Form Fields
      </v-card-title>
      <v-list subheader class="w-100 mh-100 oh-auto h-100">
        <v-list-item v-if="fields.length === 0" disabled id="list">
          <v-list-item-content>
            <v-list-item-title v-text="'No Fields'"></v-list-item-title>
          </v-list-item-content>
        </v-list-item>
        <draggable
          :list="fields"
          ghost-class="ghost"
          :options="{ animation: 200, scroll: true }"
          @start="drag = true"
          @end="drag = false"
          handle=".handle"
          :forceFallback="true"
        >
          <v-list-item v-for="field in fields" :key="field.id">
            <v-list-item-icon>
              <v-icon class="handle move" size="24"
                >mdi-drag-horizontal-variant</v-icon
              >
            </v-list-item-icon>
            <v-list-item-content>
              <v-list-item-title>
                {{ field.name }}
                <span class="caption pl-2">{{
                  field.inputType | inputType
                }}</span>
              </v-list-item-title>
            </v-list-item-content>

            <v-list-item-icon>
              <v-btn icon @click="toggleSelected(field)">
                <v-icon>{{
                  field.isSelected ? "mdi-minus-circle" : "mdi-plus-circle"
                }}</v-icon>
              </v-btn>
            </v-list-item-icon>
          </v-list-item>
        </draggable>
      </v-list>
    </v-card>
  </v-col>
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

<style lang="scss" scoped src="../../scss/steppermodal.scss"></style>
<style scoped lang="scss">
.card-title {
  background-color: var(--v-secondary-base);
  color: white;
}

.ghost {
  opacity: 1;
  background: #eff8ff;
}
</style>
