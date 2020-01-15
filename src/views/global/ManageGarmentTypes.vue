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
      <v-col cols="12" md="3">
        <icon-card
          id="new-garment-type"
          class="new-gt-card"
          icon="mdi-plus-circle"
          title="New Garment Type"
        >
        </icon-card>
        <create-garment-type-modal
          activator="#new-garment-type"
        ></create-garment-type-modal>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import IconCard from "@/components/IconCard.vue";
import CreateGarmentTypeModal from "@/components/global/CreateGarmentTypeModal";
export default {
  components: {
    IconCard,
    CreateGarmentTypeModal
  },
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

<style scoped lang="scss">
.new-gt-card {
  height: 100%;
  display: flex;
  flex-direction: column;
}

::v-deep .icon-card-icon {
  flex-grow: 1;
}
</style>
