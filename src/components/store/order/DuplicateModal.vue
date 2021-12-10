<template>
  <v-dialog v-model="isOpen" persistent max-width="300">
    <v-card>
      <v-card-title class="title">How Many Duplicates? </v-card-title>
      <v-card-text class="justify-center py-0">
        <div class="d-flex align-center justify-center border py-7">
          <v-btn icon @click="selectedItems > 0 ? selectedItems-- : null">
            <v-icon>mdi-minus</v-icon>
          </v-btn>
          <v-btn icon class="ml-2" @click="selectedItems++">
            <v-icon>mdi-plus</v-icon>
          </v-btn>

          <input
            class="custom-text-field ml-4 text-center grey--text text--darken-4"
            v-model="selectedItems"
            disabled="true"
            type="text"
          />
        </div>
      </v-card-text>
      <v-card-actions
        :class="$vuetify.breakpoint.xs ? 'd-flex' : 'd-flex justify-end pr-8'"
      >
        <v-spacer></v-spacer>
        <v-btn
          text
          @click="close()"
          :class="$vuetify.breakpoint.xs ? 'px-4 mr-2 d-flex' : 'mr-3'"
        >
          Cancel
        </v-btn>
        <v-btn
          color="primary"
          @click="confirmDuplicate"
          :disabled="disableAddButton"
          :class="$vuetify.breakpoint.xs ? 'px-4 d-flex' : 'px-4'"
        >
          Add Duplicates
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
export default {
  data() {
    return {
      selectedItems: 1,
      isOpen: false,
      infoForDuplicate: null
    };
  },
  computed: {
    disableAddButton() {
      if (this.selectedItems === 0) {
        return true;
      } else {
        return false;
      }
    }
  },
  methods: {
    open(data) {
      this.isOpen = true;
      this.infoForDuplicate = data;
    },
    close() {
      this.infoForDuplicate = null;
      this.selectedItems = 1;
      this.isOpen = false;
    },
    confirmDuplicate() {
      const payload = {
        data: this.infoForDuplicate,
        noOfItems: this.selectedItems
      };
      this.$emit("duplicateGarments", payload);
      this.close();
    }
  }
};
</script>

<style scoped lang="scss">
.custom-text-field {
  width: 40px;
  min-height: 39px;
  background: #d3d3d33d;
  border-radius: 3px;
  border: 1px solid #d3d3d33d;
  &:focus {
    outline: none;
  }
}
.border {
  border: 1px solid lightgray;
  border-radius: 6px;
}
</style>
