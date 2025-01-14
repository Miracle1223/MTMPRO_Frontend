<template>
  <div>
    <v-card>
      <v-card-title class="pb-2">Notifications</v-card-title>
      <v-card-text>Descriptive Text</v-card-text>
      <v-card-text class="pt-3 pb-10">
        <v-btn :block="$vuetify.breakpoint.xs" elevation="1" class="mb-5">
          <v-icon left size="17" dark>mdi-plus</v-icon>
          Add Store
        </v-btn>
      </v-card-text>
    </v-card>
  </div>
</template>

<script>
  export default {
    components: {},
    props: {},
    data() {
      return {};
    },
    computed: {},
    methods: {},
  };
</script>
<style scoped lang="scss"></style>
