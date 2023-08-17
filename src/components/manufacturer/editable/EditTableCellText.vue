<template>
  <div style="height: 100%" class="editCellWrapper">
    <div v-if="item.editMfrRefActive" class="editCellActive">
      <!-- textfield save on 1) icon click 2) enter key or 3) field blur -->
      <v-text-field
        dense
        solo
        flat
        hide-details
        autofocus
        v-model="mfrRef"
        @keydown.enter="toggleEditMfrRef"
        @blur="toggleEditMfrRef"
      >
        <template v-slot:append>
          <v-icon color="success" @click="toggleEditMfrRef" size="17">
            mdi-check
          </v-icon>
        </template>
      </v-text-field>
    </div>
    <div
      v-else
      @click="toggleEditMfrRef"
      class="d-flex flex-row align-center editCellInactive"
    >
      <div>{{ item.mfrRef }}</div>
      <v-icon size="15" class="ml-auto editPencilIcon" color="grey lighten-1">
        mdi-pencil
      </v-icon>
    </div>
  </div>
</template>

<script>
import mixin from "@/utils/mixin";

export default {
  name: "EditDesignSingleLineTextField",
  mixins: [mixin],
  props: {
    item: {
      type: Object,
      default: () => {},
    },
  },
  data() {
    return {
      mfrRef: "",
    };
  },
  mounted() {},
  methods: {
    toggleEditMfrRef() {
      this.item.editMfrRefActive = !this.item.editMfrRefActive;
      if (!this.item.editMfrRefActive) {
        if (this.item.mfrRef != this.mfrRef) {
          this.item.mfrRef = this.mfrRef;
          this.$emit("updated", this.item, this.mfrRef);
        }
      } else {
        this.mfrRef = this.item.mfrRef;
      }
    },
  },
};
</script>

<style lang="scss" scoped></style>
