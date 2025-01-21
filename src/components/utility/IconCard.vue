<template>
  <v-card class="mx-auto text-center" :to="to">
    <v-icon :size="iconSize" color="primary" class="ma-4 icon-card-icon">
      {{ icon }}
    </v-icon>
    <v-card-title>
      {{ title }}
    </v-card-title>
  </v-card>
</template>

<script>
  export default {
    props: {
      to: String,
      icon: String,
      title: String,
    },
    computed: {
      iconSize() {
        switch (this.$vuetify.breakpoint.name) {
          case 'sm':
            return '100px';
          case 'xs':
            return '100px';
          default:
            return '150px';
        }
      },
    },
  };
</script>

<style scoped lang="scss"></style>
