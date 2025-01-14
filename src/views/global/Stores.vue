<template>
  <v-container>
    <v-row>
      <v-col cols="12">
        <store-list-table></store-list-table>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
  import StoreListTable from '@/components/global/stores/StoreListTable.vue';

  export default {
    components: {
      StoreListTable,
    },
  };
</script>

<style scoped lang="scss"></style>
