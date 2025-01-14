<template>
  <v-container>
    <v-row>
      <v-col cols="12">
        <manufacturer-portal-list></manufacturer-portal-list>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
  import ManufacturerPortalList from '@/components/global/manufacturer-portals/ManufacturerPortalList.vue';
  export default {
    components: {
      ManufacturerPortalList,
    },
  };
</script>

<style scoped lang="scss"></style>
