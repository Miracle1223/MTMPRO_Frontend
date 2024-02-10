<template>
  <v-card flat>
    <v-row>
      <v-col class="col-md-5">
        <v-card-title class="pt-6 pb-2">Height and Weight Fields</v-card-title>
        <v-card-text class="pt-0 pb-10">
          <p>
            Toggle on or off the height and weight fields in the measurements.
            Height is often a minimum requirement for many manufacturers.
          </p>
        </v-card-text>
      </v-col>
      <v-col class="col-md-7">
        <v-card-text class="pt-7 pb-10">
          <v-card-text class="pt-1">
            <v-checkbox
              label="Height"
              class="mt-0 pt-0"
              hide-details
              color="primary"
            ></v-checkbox>
            <v-checkbox
              label="Weight"
              class="mt-4 pt-0"
              hide-details
              color="primary"
            ></v-checkbox>
          </v-card-text>

          <div class="mt-10">
            <v-btn depressed>Save</v-btn>
          </div>
        </v-card-text>
      </v-col>
    </v-row>
    <v-divider class="ml-6"></v-divider>
  </v-card>
</template>

<script lang="ts">
import { mapGetters } from "vuex";
export default {
  props: {
    manu: {
      type: Object,
      default: () => {},
    },
  },
  data() {
    return {};
  },
  async mounted() {},
  computed: {
    ...mapGetters(["storeId"]),
  },
  methods: {},
};
</script>
<style scoped lang="scss">
.v-radio::v-deep {
  .v-input--selection-controls__input {
    margin-top: -20px;
  }
}
</style>
