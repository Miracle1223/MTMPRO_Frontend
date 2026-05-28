<template>
  <v-container>
    <v-row>
      <v-col cols="12">
        <business-domain-list></business-domain-list>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
  import BusinessDomainList from '@/components/global/business-domains/BusinessDomainList.vue';
  export default {
    components: {
      BusinessDomainList,
    },
  };
</script>

<style scoped lang="scss"></style>
