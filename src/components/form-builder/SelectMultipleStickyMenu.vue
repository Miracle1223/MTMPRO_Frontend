<template>
  <v-card
    elevation="12"
    style="
      position: fixed;
      margin: 0 -24px 0;
      top: 12px;
      z-index: 999;
      width: calc(845px + 48px);
    "
  >
    <v-card-text class="d-flex align-center">
      <div class="grey--text font-italic">
        Select at least one field below...
      </div>
      <v-btn>Wrap in Section</v-btn>
      <v-spacer></v-spacer>
      <v-btn @click="$emit('finish')" color="primary">Finish</v-btn>
    </v-card-text>
  </v-card>
</template>
