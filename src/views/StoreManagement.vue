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
export default {
  props: {
    id: String
  },
  data() {
    return {
      store: null
    };
  },
  async created() {
    const vm = this;
    const resp = await vm.$http.get(`/stores/${vm.id}`);
    if (resp.status === 200) {
      vm.store = resp.data;
    }
  }
};
</script>

<style scoped lang="scss"></style>
