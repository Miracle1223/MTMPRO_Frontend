<template>
  <v-chip x-small v-bind="$attrs" outlined>
    {{ name }}
  </v-chip>
</template>

<script>
  export default {
    props: {
      name: {
        type: String,
        required: true,
      },
    },
  };
</script>
<style lang="scss" scoped>
  .v-chip::v-deep {
    font-weight: 400;
    border-width: 0;
    &:before {
      opacity: 0.08;
    }
  }
</style>
