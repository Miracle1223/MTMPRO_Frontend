<template>
  <v-chip x-small v-bind="$attrs" outlined>
    <v-icon size="14" color="draft" left v-if="name === 'Draft Items'">
      mdi-format-list-bulleted
    </v-icon>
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
