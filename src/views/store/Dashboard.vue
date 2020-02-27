<template>
  <v-container>
    <v-row>
      <v-col>
        store admin
        {{ storeId }}
        <br />
        {{ storeId === null }}
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import { mapGetters } from "vuex";
export default {
  computed: {
    ...mapGetters(["storeId"])
  }
};
</script>

<style scoped lang="scss"></style>
