<template>
  <div class="mt-n10">
    <v-row>
      <v-col cols="12" class="col-md-6">
        <!-- Child Component -->
        <div class="pt-8 article">Here is the main area.</div>
      </v-col>
      <v-divider vertical></v-divider>
      <v-col cols="12" class="col-md-3">
        <div class="pt-10">
          <v-card-title class="title headline"> What's New </v-card-title>
          <!-- Item -->
          <div>
            <v-card-subtitle class="caps pb-2">9/12/22</v-card-subtitle>
            <v-card-text class="pt-0">
              Released a new feature that allows you to add some things in the
              upper left corner for testing purposes
            </v-card-text>
          </div>
        </div>
      </v-col>
    </v-row>
  </div>
</template>
<script>
export default {};
</script>
<style lang="scss"></style>
