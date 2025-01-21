<template>
  <v-container>
    <v-row>
      <v-col cols="12">
        <deploy-history-list></deploy-history-list>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
  import DeployHistoryList from '@/components/global/deploy/DeployHistoryList.vue';
  export default {
    components: {
      DeployHistoryList,
    },
  };
</script>

<style scoped lang="scss"></style>
