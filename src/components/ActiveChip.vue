<template>
  <v-chip
    label
    x-small
    class="px-2"
    :class="active ? 'background-active' : 'background-inactive'"
  >
    <div class="d-flex align-center">
      <div v-if="active" class="success--text text--darken-1">
        <v-icon color="success lighten-1" size="7" class="mr-1">
          mdi-circle
        </v-icon>
        Active
      </div>
      <div v-else class="grey--text">
        <v-icon color="grey lighten-2" size="7" class="mr-1">mdi-circle</v-icon>
        Inactive
      </div>
    </div>
  </v-chip>
</template>

<script>
  export default {
    name: 'ActiveChip',
    props: {
      active: {
        type: Boolean,
        required: true,
      },
    },
  };
</script>

<style>
  .background-active {
    background-color: #f2f9f2 !important;
  }

  .background-inactive {
    background-color: #f7f7f7 !important;
  }
</style>
