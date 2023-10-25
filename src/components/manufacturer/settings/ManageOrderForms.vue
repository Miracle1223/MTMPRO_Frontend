<template>
  <div>
    <v-card flat>
      <v-card-title class="headline pb-2">Style Templates</v-card-title>
      <v-card-text>
        Create pre-loaded templates to quickly apply styles to your garments.
      </v-card-text>

      <v-card-text class="pt-0">
        <v-data-table
          :headers="headers"
          :items="MfrGarments"
          :loading="false"
          no-data-text="Please contant MTMPRO support to see order forms appear here."
          :search="search"
          :items-per-page="-1"
          hide-default-footer
          group-by="manufacturer.name"
          :group-desc="false"
          :sort-by="['garmentName', 'name']"
          :sort-desc="[false, false]"
        >
          <template v-slot:[`group.header`]="{ group }">
            <td>
              <v-card-title class="pt-7 pl-0 pr-0 pb-2">{{
                group
              }}</v-card-title>
            </td>
            <td></td>
            <td></td>
          </template>

          <template v-slot:[`item.garmentName`]="{ item }">
            <span> {{ item.garmentType.name }}</span>
          </template>

          <template v-slot:[`item.action`]="{ item }">
            <v-btn
              small
              elevation="1"
              class="mr-2"
              :loading="btnloader === item.id"
            >
              <v-icon size="14" left color="primary"
                >mdi-table-arrow-down</v-icon
              >
              Download Worksheet
            </v-btn>
          </template>
        </v-data-table>
        <v-btn v-if="$auth.isGlobalAdmin" outlined color="orange"
          >Add Managed Forms</v-btn
        >
      </v-card-text>
    </v-card>
  </div>
</template>

<script>
import { mapGetters } from "vuex";

export default {
  name: "ManageOrderForms",
  components: {},
  data() {
    return {};
  },

  computed: {
    ...mapGetters(["portalId"]),
  },
  methods: {},
};
</script>

<style lang="scss" scoped></style>
