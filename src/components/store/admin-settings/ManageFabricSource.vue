<template>
  <div>
    <v-card flat>
      <v-card-title class="headline pb-4">Fabric Sources</v-card-title>
      <v-card-text>
        Add and customize fabric sources for your garments and manufacturers
        <a
          href="https://my.mtmpro.com/support-site#/103"
          target="_blank"
          class="ml-2"
          >Learn more</a
        >
        <v-icon size="16" color="grey" class="ml-1">mdi-open-in-new</v-icon>
      </v-card-text>
      <v-card-text
        class="pb-5"
        :class="$vuetify.breakpoint.smAndUp ? 'd-flex align-center' : ''"
      >
        <!-- <v-btn
          color="primary"
          id="new-form"
          @click="$refs.createModal.open()"
          :block="$vuetify.breakpoint.xs"
          :class="$vuetify.breakpoint.smAndUp ? 'mr-2' : 'mb-3'"
          elevation="0"
        >
          <v-icon left size="17" dark>mdi-plus</v-icon>Add Fabric Source
        </v-btn> -->
        <v-text-field
          placeholder="Search Fabric Source"
          v-model="search"
          solo
          flat
          dense
          hide-details
          prepend-inner-icon="mdi-magnify"
          :style="$vuetify.breakpoint.smAndUp ? 'max-width:300px' : ''"
        ></v-text-field>
      </v-card-text>

      <v-card-text class="pt-3">
        <v-data-table
          :headers="headers"
          :items="fabricSources ? fabricSources : []"
          :items-per-page="-1"
          sort-by="name"
          :loading="fabricSources === null"
          no-data-text="No fabric sources for this store."
          :mobile-breakpoint="200"
          :search="search"
          hide-default-footer
        >
          <template v-slot:[`item.action`]="{ item }">
            <v-btn
              small
              depressed
              id="manage-manufacturer-displayName"
              class="float-right primary--text"
            >
              <v-icon size="15" class="mr-2">mdi-cog</v-icon>
              <!-- <v-icon size="23" v-else>mdi-file-multiple</v-icon> -->
              Manage
            </v-btn>
          </template>
        </v-data-table>
      </v-card-text>
    </v-card>
  </div>
</template>

<script>
import { mapActions, mapGetters } from "vuex";

export default {
  components: {},
  async created() {
    await this.fetchFabricSources();
  },
  data() {
    return {
      fabricSources: [],
      headers: [
        { text: "Fabric Source", value: "name" },
        { value: "action", align: "right", sortable: false },
      ],
      search: "",
    };
  },
  computed: {
    ...mapGetters(["storeId"]),
  },
  methods: {
    ...mapActions(["setLoading"]),
    async fetchFabricSources() {
      try {
        const resp = await this.$http.get(
          `/fabric-sources/store/${this.storeId}`
        );
        this.fabricSources = resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
    },
  },
};
</script>

<style scoped lang="scss">
@media only screen and (max-width: 600px) {
  .theme--light.v-data-table
    > .v-data-table__wrapper
    > table
    > tbody
    > tr:not(:last-child)
    > td:last-child {
    display: none;
  }
  .v-data-table::v-deep
    > .v-data-table__wrapper
    .v-data-table__mobile-row:last-child {
    padding: 24px 0 22px;
    margin-bottom: 0px;
  }
}
</style>
