<template>
  <v-container>
    <v-row>
      <v-col cols="12" md="8" offset-md="2">
        <manufacturer-list></manufacturer-list>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import ManufacturerList from "@/components/global/ManufacturerList.vue";
export default {
  components: {
    ManufacturerList
  }
};
</script>

<style scoped lang="scss"></style>
