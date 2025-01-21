<template>
  <v-container>
    <v-row>
      <v-col cols="12">
        <yardage-fabric-list></yardage-fabric-list>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
  import YardageFabricList from '@/components/global/yardage-fabrics/YardageFabricList.vue';
  export default {
    components: {
      YardageFabricList,
    },
  };
</script>

<style scoped lang="scss"></style>
