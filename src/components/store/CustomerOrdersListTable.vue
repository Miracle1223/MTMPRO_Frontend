<template>
  <div>
    <v-card flat outlined width="100%">
      <v-card-title>
        Orders
        <v-spacer />
        <v-btn color="primary" id="add-orders-button" @click="navToOrder()">
          <v-icon size="20" dark color="grey">mdi-plus</v-icon>Add Orders
        </v-btn>
      </v-card-title>
      <v-card-text class="py-0">
        <v-data-table
          :headers="headers"
          :items="items"
          :items-per-page="5"
          sort-by="id"
          class="elevation-1"
          :loading="false"
          no-data-text="No Data"
        >
          <template v-slot:item.action>
            <v-btn icon>
              <v-icon small color="grey">mdi-folder-outline</v-icon>
            </v-btn>
          </template>
        </v-data-table>
      </v-card-text>
    </v-card>
  </div>
</template>

<script>
export default {
  name: "CustomerOrderListTable",
  data() {
    return {
      stores: null,
      headers: [
        { text: "Created", value: "created" },
        { text: "Reference#", value: "reference" },
        { text: "Garments", value: "garments" },
        { text: "", value: "action" }
      ],
      items: [
        {
          id: "1",
          created: "5/2/20",
          reference: "3357",
          garments: "5"
        },
        {
          id: "2",
          created: "3/10/20",
          reference: "N/A",
          garments: "8"
        }
      ]
    };
  },
  methods: {
    navToOrder() {
      //   this.setStoreId(store.id);
      this.$router.push(`/orders/${this.$router.currentRoute.params.id}`);
    }
  }
};
</script>

<style lang="scss" scoped></style>
