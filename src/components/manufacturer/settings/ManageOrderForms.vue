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
          :items="portalForms"
          :loading="false"
          no-data-text="Please contant MTMPRO support to see order forms appear here."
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
        <v-btn
          v-if="$auth.isGlobalAdmin"
          outlined
          color="orange"
          @click="$refs.addPortalFormModal.open()"
        >
          Add Managed Forms
        </v-btn>
        <AddPortalFormModal
          @continue="addForm"
          :itemsforTemplate="managedForms"
          ref="addPortalFormModal"
        />
      </v-card-text>
    </v-card>
  </div>
</template>

<script>
import { mapGetters } from "vuex";
import AddPortalFormModal from "@/components/manufacturer/settings/AddPortalFormModal.vue";

export default {
  name: "ManageOrderForms",
  components: {
    AddPortalFormModal,
  },
  data() {
    return {
      headers: [
        { text: "", value: "garmentName", sortable: false, width: "100%" },
        {
          text: "",
          value: "action",
          sortable: false,
          align: "right",
          width: "150px",
        },
      ],
      garments: [],
      managedForms: [],
      portalForms: [],
    };
  },

  computed: {
    ...mapGetters(["portalId"]),
  },
  async mounted() {
    await this.fetchManagedForms();
    await this.fetchPortalForms();
  },
  methods: {
    async fetchManagedForms() {
      const vm = this;
      try {
        const resp = await this.$http.get("/forms");
        vm.managedForms = resp.data.filter((el) => el.garmentType);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async fetchPortalForms() {
      const vm = this;
      try {
        const resp = await vm.$http.get(`/m/portals/forms/${vm.portalId}`);
        vm.portalForms = resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    addForm() {},
  },
};
</script>

<style lang="scss" scoped></style>
