<template>
  <v-dialog
    v-model="isOpen"
    persistent
    fullscreen
    transition="dialog-bottom-transition"
  >
    <v-card>
      <v-btn
        style="position: absolute; z-index: 1; top: 12px; right: 12px"
        class="d-flex"
        icon
        small
        @click="isOpen = false"
      >
        <v-icon>mdi-close</v-icon>
      </v-btn>
      <v-container>
        <v-card flat class="pr-5 pb-5 px-6">
          <!-- Part 1 - Select Account -->
          <v-card-title>Select Account</v-card-title>

          <v-card-text>
            <v-autocomplete outlined label="Select Account"></v-autocomplete>
            <!-- v-if selected account has garments with multiple ship-to locations. In autocomplete show the available ship-to in the current array of garments for the selected account -->
            <div>
              <v-autocomplete outlined label="Ship To"></v-autocomplete>
            </div>
          </v-card-text>
          <!-- Part 2 - Add garments -->
          <v-card-title>Add Garments to Shipment</v-card-title>
          <v-card-text class="d-flex flex-row">
            <!-- List of garments in production and rush production for the selected account (and applicable ship-to if selected, sort by date oldest to newest), checmark next to each garment item -->
            <div class="w-100">
              <v-card-text class="px-0"
                >Available garments in Production and Rush
                Production</v-card-text
              >
              <v-card outlined>
                <v-data-table
                  items-per-page="-1"
                  hide-default-footer
                ></v-data-table>
              </v-card>
            </div>
            <!-- Add to shipment -->
            <div class="d-flex flex-column px-6" style="max-width: 150px">
              <v-btn class="mb-6" block
                >Add<v-icon right>mdi-chevron-right</v-icon></v-btn
              >
              <v-btn block><v-icon left>mdi-chevron-left</v-icon>Remove</v-btn>
            </div>
            <!-- Shipmet list  -->
            <div class="w-100">
              <v-card-text class="px-0">Garments in Shipment</v-card-text>

              <v-card outlined>
                <v-data-table
                  items-per-page="-1"
                  hide-default-footer
                ></v-data-table>
              </v-card>
            </div>
          </v-card-text>

          <!-- Part 3 - Add tracking number -->
          <v-card-title>Tracking Number</v-card-title>
          <v-card-text>
            <v-autocomplete outlined label="Carrier"></v-autocomplete>
            <v-text-field outlined label="Tracking Number"></v-text-field>
          </v-card-text>
          <!-- Part 4 - Packing List -->
          <v-card-title>View Packing Slip and Complete Shipment</v-card-title>
          <v-card-text>text</v-card-text>
          <div></div>
        </v-card>
      </v-container>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
export default {
  data() {
    return {
      isOpen: true,
    };
  },

  computed: {},
  methods: {},
  watch: {},
};
</script>
<style lang="scss" scoped>
.v-dialog__content::v-deep .scroll-bar {
  overflow-y: scroll !important;
}

.v-input::v-deep {
  .v-input__prepend-inner {
    padding-right: 8px;
  }
  input {
    font-size: 1.2rem !important;
    padding: 8px 0 14px;
  }
  .v-icon {
    font-size: 23px;
    margin-bottom: 2px;
  }
}
</style>
