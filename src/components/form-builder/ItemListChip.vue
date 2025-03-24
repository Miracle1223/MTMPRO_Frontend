<template>
  <v-chip small outlined v-bind="$props">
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
