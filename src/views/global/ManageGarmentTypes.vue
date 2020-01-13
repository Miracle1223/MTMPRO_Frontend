<template>
  <v-container>
    <v-row>
      <template v-if="garmentTypes">
        <v-col cols="12" md="3" v-for="gt in garmentTypes" :key="gt.id">
          <v-card>
            <v-img contain :src="gt.imgUrl" height="200"></v-img>
            <v-card-title>{{ gt.name }}</v-card-title>
            <v-divider class="mx-4"></v-divider>

            <v-card-text>
              <v-btn class="w-100">Manage Default Form</v-btn>
            </v-card-text>
          </v-card>
        </v-col>
      </template>
    </v-row>
  </v-container>
</template>

<script>
export default {
  data() {
    return {
      garmentTypes: null
    };
  },
  async created() {
    const resp = await this.$http.get("/garment-types");
    if (resp.status === 200) {
      this.garmentTypes = resp.data;
    }
  }
};
</script>

<style scoped lang="scss"></style>
