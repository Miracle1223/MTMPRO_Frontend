<template>
  <v-chip small outlined v-bind="$attrs">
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
