<template>
  <v-card>
    <div class="d-flex">
      <v-col>
        <div class="title">
          Manufacturers
        </div>
      </v-col>
      <v-spacer></v-spacer>
      <v-col class="text-end">
        <v-btn id="create-manufacturer-button" color="primary"
          >Create Manufacturer</v-btn
        >
      </v-col>
    </div>

    <v-data-table
      :headers="headers"
      :items="manufacturers ? manufacturers : []"
      :items-per-page="5"
      sort-by="name"
      class="elevation-1"
      :loading="manufacturers === null"
      no-data-text="No manufacturers exist"
      :search="search"
    >
      <template v-slot:top>
        <v-toolbar flat color="white">
          <v-col class="pa-0">
            <v-text-field
              v-model="search"
              label="Search"
              hide-details
              outlined
              single-line
              dense
            ></v-text-field>
          </v-col>
        </v-toolbar>
      </template>
      <template v-slot:item.imgUrl="{ item }">
        <v-avatar size="36px">
          <img alt="Avatar" :src="item.imgUrl" />
        </v-avatar>
      </template>
      <template v-slot:item.action="{ item }">
        <!-- <v-btn icon :to="'/store/' + item.id">
          <v-icon small color="grey">
            mdi-open-in-new
          </v-icon>
        </v-btn> -->
      </template>
    </v-data-table>

    <create-manufacturer-modal
      activator="#create-manufacturer-button"
      @newManufacturerCreated="newManufacturerCreated"
    ></create-manufacturer-modal>
  </v-card>
</template>

<script lang="ts">
import CreateManufacturerModal from "@/components/global/CreateManufacturerModal.vue";
export default {
  components: {
    CreateManufacturerModal
  },
  data() {
    return {
      manufacturers: null,
      headers: [
        { text: "", value: "imgUrl" },
        { text: "Name", value: "name" },
        { text: "", value: "action" }
      ],
      search: ""
    };
  },
  async created() {
    const resp = await this.$http.get("/manufacturers");
    if (resp.status === 200) {
      this.manufacturers = resp.data;
    }
  },
  methods: {
    newManufacturerCreated(manu) {
      this.manufacturers.push(manu);
    }
  }
};
</script>

<style scoped lang="scss"></style>
