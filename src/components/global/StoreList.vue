<template>
  <v-card>
    <v-list-item two-line v-for="store in stores" :key="store.id">
      <v-list-item-content>
        <v-list-item-title>{{ store.name }}</v-list-item-title>
        <v-list-item-subtitle>
          {{ store.city }}, {{ store.state }}
        </v-list-item-subtitle>
      </v-list-item-content>
      <v-list-item-action>
        <v-btn icon :to="'/store/' + store.id">
          <v-icon color="grey lighten-1">
            mdi-settings
          </v-icon>
        </v-btn>
      </v-list-item-action>
    </v-list-item>
  </v-card>
</template>

<script lang="ts">
export default {
  props: {
    stores: Array
  }
};
</script>

<style scoped lang="scss"></style>
