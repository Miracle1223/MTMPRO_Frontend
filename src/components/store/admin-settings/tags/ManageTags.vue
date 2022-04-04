<template>
  <div>
    <v-card flat>
      <v-card-title class="headline pb-4">Tags</v-card-title>
      <v-card-text>
        Create templates to quickly apply garments styles with preloaded options
        <a
          href="https://my.mtmpro.com/support-site#/76"
          target="_blank"
          class="ml-2"
          >Learn more</a
        >
        <v-icon size="16" color="grey" class="ml-1">mdi-open-in-new</v-icon>
      </v-card-text>
      <v-card-text
        class="pb-3"
        :class="$vuetify.breakpoint.smAndUp ? 'd-flex align-center' : ''"
      >
        <v-btn
          color="primary"
          id="new-form"
          :block="$vuetify.breakpoint.xs"
          :class="$vuetify.breakpoint.smAndUp ? 'mr-2' : 'mb-3'"
          elevation="0"
        >
          <v-icon left size="17" dark>mdi-plus</v-icon>Tag
        </v-btn>
        <v-text-field
          placeholder="Search Tags"
          v-model="search"
          solo
          flat
          hide-details
          prepend-inner-icon="mdi-magnify"
          dense
          class="ml-n3"
          :style="$vuetify.breakpoint.smAndUp ? 'max-width:300px' : ''"
        ></v-text-field>
      </v-card-text>
      <v-card-text class="pt-0">
        <v-data-table
          :headers="headers"
          :loading="false"
          no-data-text="There are currently no tags. Click 'Add Tag' to get started."
          :search="search"
          :items-per-page="10"
          hide-default-footer
        >
          <template v-slot:[`item.action`]="{ item }">
            <v-btn small depressed class="mr-2 primary--text">
              <v-icon size="15" class="mr-2" color="primary">mdi-pencil</v-icon>
              Rename
            </v-btn>
            <v-btn small v-if="item.garmentType" color="error" icon>
              <v-icon size="16">mdi-trash-can-outline</v-icon>
            </v-btn>
          </template>
        </v-data-table>
      </v-card-text>
    </v-card>
  </div>
</template>

<script>
// import AddTemplateModal from "@/components/store/admin-settings/design-templates/AddTemplateModal.vue";
// import { mapGetters } from "vuex";

export default {
  components: {},
  data() {
    return {
      headers: [
        { text: "Name", width: "50%" },
        { value: "action", sortable: false, align: "right", width: "270px" },
      ],
    };
  },
  created() {},
  computed: {},
  methods: {},
};
</script>

<style lang="scss" scoped></style>
