<template>
  <v-container>
    <v-row>
      <v-container>
        {{ id }}
        {{ store }}
      </v-container>
    </v-row>
  </v-container>
</template>

<script lang="ts">
  import { globalErrorShow } from '@/utils/utils';

  export default {
    props: {
      id: String,
    },
    data() {
      return {
        store: null,
      };
    },
    async created() {
      const vm = this;
      try {
        const resp = await vm.$http.get(`/stores/${vm.id}`);
        vm.store = resp.data;
      } catch (error) {
        globalErrorShow(vm, error);
      }
    },
  };
</script>

<style scoped lang="scss"></style>
