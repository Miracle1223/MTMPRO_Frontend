<template>
  <v-card max-width="350" class="px-6">
    <!-- Item -->
    <div>
      <v-card-text class="pa-0 justify-space-between"
        ><div class="font-bold black--text">Ready for Review</div>
        <div class="grey--text text-lighten-1">2/27/23</div></v-card-text
      >
      <div class="d-flex flex-row">
        <v-card-text class="pa-0"
          >Jonathan Smith has marked order 251 Jonathan Hudson for review.
          <a href="#">View it here</a></v-card-text
        >
      </div>
    </div>
  </v-card>
</template>

<script>
export default {
  props: {
    loading: {
      default: false,
      type: Boolean,
    },
  },
};
</script>

<style scoped lang="scss"></style>
