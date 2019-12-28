<template>
  <v-container>
    <v-row>
      <v-col cols="4">
        <v-btn id="create-store-button">Create Store</v-btn>
        <v-card class="mt-4">
          <v-list-item two-line v-for="store in stores" :key="store.id">
            <v-list-item-content>
              <v-list-item-title>{{ store.name }}</v-list-item-title>
              <v-list-item-subtitle>
                {{ store.city }}, {{ store.state }}
              </v-list-item-subtitle>
            </v-list-item-content>
            <v-list-item-action>
              <v-btn icon :to="'/store/' + store.id">
                <v-icon color="grey lighten-1">
                  mdi-settings
                </v-icon>
              </v-btn>
            </v-list-item-action>
          </v-list-item>
        </v-card>
      </v-col>
      <v-row justify="center">
        <store-modal activator="#create-store-button"></store-modal>
      </v-row>
    </v-row>
  </v-container>
</template>

<script lang="ts">
import StoreModal from "@/components/StoreModal.vue";
export default {
  components: {
    StoreModal
  },
  data() {
    return {
      stores: []
    };
  },
  async created() {
    const resp = await this.$http.get("/stores");
    if (resp.status === 200) {
      this.stores = resp.data;
    }
  }
};
</script>

<style scoped lang="scss"></style>
