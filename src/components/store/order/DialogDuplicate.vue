<template>
  <v-dialog v-model="isOpen" persistent max-width="325">
    <v-card>
      <v-card-title>Clone Garment</v-card-title>
      <v-card-text class="pt-0">
        <v-radio-group
          v-model="isDifferentFabric"
          dense
          hide-details
          class="mt-0 ml-n1"
        >
          <v-radio
            tabindex="1"
            label="Different Fabric"
            :value="true"
          ></v-radio>
          <v-radio tabindex="2" label="Same Fabric" :value="false"></v-radio>
        </v-radio-group>
      </v-card-text>
      <v-card-text class="mt-2 py-0">
        <div>Quantity</div>
        <div class="d-flex align-center justify-center border py-3">
          <v-btn
            icon
            @click="selectedItems > 0 ? selectedItems-- : null"
            :disabled="disableMinusButton"
          >
            <v-icon>mdi-minus</v-icon>
          </v-btn>
          <v-btn icon class="ml-2" @click="selectedItems++">
            <v-icon>mdi-plus</v-icon>
          </v-btn>

          <input
            class="custom-text-field ml-4 text-center grey--text text--darken-4"
            v-model="selectedItems"
            type="text"
          />
        </div>
      </v-card-text>
      <v-card-actions
        :class="
          $vuetify.breakpoint.xs ? 'd-flex' : 'd-flex justify-end pr-6 mt-2'
        "
      >
        <v-spacer></v-spacer>

        <v-btn
          color="primary"
          @click="confirmDuplicate"
          :class="$vuetify.breakpoint.xs ? 'px-4 d-flex' : 'px-4'"
          elevation="0"
        >
          Clone
        </v-btn>
        <v-btn
          text
          @click="close()"
          :class="$vuetify.breakpoint.xs ? 'px-4 mr-l d-flex' : ''"
        >
          Cancel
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
      infoForDuplicate: null,
      isDifferentFabric: true,
    };
  },
  computed: {
    disableMinusButton() {
      if (this.selectedItems === 1) {
        return true;
      } else {
        return false;
      }
    },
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
        noOfItems: this.selectedItems,
        isDifferentFabric: this.isDifferentFabric,
      };
      this.$emit("duplicateGarments", payload);
      this.close();
    },
  },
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
