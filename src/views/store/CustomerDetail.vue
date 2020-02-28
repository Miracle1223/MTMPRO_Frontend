<template>
  <v-container>
    <v-row>
      {{ id }}
    </v-row>
  </v-container>
</template>

<script>
export default {
  props: {
    id: {
      type: String
    }
  }
};
</script>

<style scoped lang="scss"></style>
