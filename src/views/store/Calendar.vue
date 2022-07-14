<template>
  <v-container>
    <v-row>
      <v-col class="col-md-6 text-right">
        <v-date-picker
          header-color="primary"
          color="primary"
          full-width
          v-model="date"
          :allowed-dates="allowedDates"
          class="mt-4"
          min="2022-05-11"
          max="2022-06-30"
        ></v-date-picker>
      </v-col>
      <v-col class="col-md-6">
        <v-card-title class="title"></v-card-title>
        <v-card-text></v-card-text>
        <v-card-title class="title">Garment Submitted</v-card-title>
        <v-card-text></v-card-text>
        <v-card-title class="title">In Production</v-card-title>
        <v-card-text></v-card-text>
        <v-card-title class="title">In Rush Production</v-card-title>
        <v-card-text></v-card-text>
        <v-card-title class="title">Received at Store</v-card-title>
        <v-card-text></v-card-text>
        <v-card-title class="title">New</v-card-title>
        <v-card-text></v-card-text>
        <v-card-title class="title">New</v-card-title>
        <v-card-text></v-card-text>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
export default {
  components: {},
  created() {},
  data() {
    return {
      date: "2022-06-23",
    };
  },
  computed: {},
  methods: {
    allowedDates: (val) => parseInt(val.split("-")[2], 10) % 2 === 0,
  },
};
</script>

<style scoped lang="scss">
tbody tr {
  .hover-icon {
    opacity: 0;
    margin-top: 4px;
  }
  &:hover .hover-icon {
    opacity: 1;
  }
}
</style>
