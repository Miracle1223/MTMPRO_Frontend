<template>
  <v-card flat>
    <v-card-title class="headline pb-4">Review Process</v-card-title>
    <v-card-text class="pb-3">
      Every garment in MTMPRO can be managed using statuses, which indicate
      where the garment is in the production cycle. Some statuses have
      automation or special functionality to help track garments more easily.
      Statuses without special functionality can be disabled, so you only use
      what you need.
    </v-card-text>
    <v-card-text class="pt-8">
      <div>
        An Active status will display the manufacturer when creating new orders.
      </div>
      <v-switch
        v-model="active"
        @click="updateManufacturerShow"
        dense
        inset
        color="success"
        label="Use review process"
        class="pt-0"
        hide-details
      ></v-switch>
    </v-card-text>
    <v-divider></v-divider>
    <v-card-title class="title pt-8 pb-2">Custom Name</v-card-title>
    <v-card-text class="pt-0">hello </v-card-text></v-card
  >
</template>

<script>
export default {
  components: {},
  data() {
    return {
      h,
    };
  },
  created() {},
  computed: {},
  methods: {},
};
</script>
<style lang="scss" scoped></style>
