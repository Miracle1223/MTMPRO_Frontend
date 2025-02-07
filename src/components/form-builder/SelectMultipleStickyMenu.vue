<template>
  <v-card elevation="12" style="position: sticky; top: 12px; z-index: 999">
    <v-card-text>
      <v-btn @click="$emit('finish')">Finish</v-btn>
    </v-card-text>
  </v-card>
</template>
