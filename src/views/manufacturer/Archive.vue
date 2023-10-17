<template>
  <v-container
    v-if="$auth.isManufAdmin || $auth.isManufRep || $auth.isGlobalAdmin"
  >
    <v-card flat class="pt-2">
      <v-card-title class="headline">Archive</v-card-title>
      <v-card-text class="py-0">
        <div>
          <v-text-field label="Search"></v-text-field>
        </div>
        <v-tabs v-model="tab" ref="tabs" color="#444">
          <v-tab>Completed Garments</v-tab>
          <v-tab>Cancelled Garments</v-tab>
          <v-tabs-items :value="tab" class="pt-1">
            <v-tab-item value="shipping" class="mb-10" :transition="false">
            </v-tab-item>
          </v-tabs-items>
        </v-tabs>
      </v-card-text>
    </v-card>
  </v-container>
</template>

<script>
import { mapGetters } from "vuex";

export default {
  name: "Archive",
  components: {},
  data() {
    return {
      loading: false,
      language: "eng",
    };
  },
  computed: {},
  methods: {},
};
</script>
<style scoped lang="scss"></style>
