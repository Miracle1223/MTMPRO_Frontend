<template>
  <v-container>
    <v-row>
      <v-col cols="12">
        <fabric-source-list></fabric-source-list>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
  import FabricSourceList from '@/components/global/fabric-sources/FabricSourceList.vue';
  export default {
    components: {
      FabricSourceList,
    },
  };
</script>

<style scoped lang="scss"></style>
