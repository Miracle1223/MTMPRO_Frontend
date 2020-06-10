<template>
  <v-container>
    <v-card class="mx-auto" outlined>
      <v-list-item three-line>
        <v-list-item-content>
          <div class="mb-4">John R. Smith</div>
          <v-list-item-title class="headline mb-1">Order</v-list-item-title>
          <v-list-item-subtitle>
            Reference No:
            <v-icon size="20" color="black">mdi-pencil</v-icon>
          </v-list-item-subtitle>
          <v-list-item-subtitle
            >By Michael Barone on 05/20/2020</v-list-item-subtitle
          >
        </v-list-item-content>

        <v-btn
          class="primary align-self-end mb-3"
          @click="$refs.addGarmentModal.open()"
        >
          <v-icon class="mr-2">mdi-plus-circle</v-icon>Add Garments
        </v-btn>
      </v-list-item>
    </v-card>
    <div class="card-container my-5">
      <v-row>
        <v-col v-for="n in items" :key="n">
          <order-card />
        </v-col>
      </v-row>
    </div>
    <v-container class="add-measurements pa-0">
      <v-row>
        <v-col align="center" justify="center">
          <v-card class="py-5">
            <v-btn class="primary align-self-center">
              <v-icon class="mr-2">mdi-plus-circle</v-icon>Add Measurements
            </v-btn>
          </v-card>
        </v-col>
      </v-row>
    </v-container>
    <AddGarmentModal ref="addGarmentModal" />
  </v-container>
</template>

<script>
import OrderCard from "@/components/store/OrderCard.vue";
import AddGarmentModal from "@/components/store/AddGarmentsModal.vue";
export default {
  components: {
    OrderCard,
    AddGarmentModal
  },
  mounted() {
    window.scroll(0, 0);
  },
  data() {
    return {
      items: 17
    };
  }
};
</script>

<style scoped lang="scss">
.card-container {
  height: calc(100vh - 400px);
  overflow-y: scroll;
  overflow-x: hidden;
  -ms-overflow-style: none;
  &::-webkit-scrollbar {
    width: 0px;
    background: transparent;
  }
}
.add-measurements {
  position: sticky;
  bottom: 29px;
}
</style>
