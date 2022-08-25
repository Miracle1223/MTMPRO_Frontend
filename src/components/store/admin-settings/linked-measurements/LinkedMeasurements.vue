<template>
  <div>
    <v-card flat>
      <v-card-title class="headline pb-4">Linked Measurements</v-card-title>
      <v-card-text
        class="pb-3"
        :class="$vuetify.breakpoint.smAndUp ? 'd-flex align-center' : ''"
      >
        <v-btn
          color="primary"
          id="new-form"
          @click="$refs.addLinkedMeasurementsModal.open()"
          :block="$vuetify.breakpoint.xs"
          :class="$vuetify.breakpoint.smAndUp ? 'mr-2' : 'mb-3'"
          elevation="0"
        >
          <v-icon left size="17" dark>mdi-plus</v-icon>Add Link
        </v-btn>
        <!-- <v-text-field
          placeholder="Search Templates"
          v-model="search"
          solo
          flat
          hide-details
          prepend-inner-icon="mdi-magnify"
          dense
          :style="$vuetify.breakpoint.smAndUp ? 'max-width:300px' : ''"
        ></v-text-field> -->
      </v-card-text>
      <v-card-text class="pt-0">
        <v-data-table
          :headers="headers"
          :items="items"
          :loading="false"
          no-data-text="There are currently linked measurements. Click 'Add Link' to get started."
          :items-per-page="-1"
          hide-default-footer
        >
          <template v-slot:[`item.type`]="{ item }">
            <span class="text-capitalize">{{ item.type }}</span>
          </template>

          <template v-slot:[`item.action`]="{ item }">
            <v-btn
              small
              depressed
              class="mr-2 primary--text"
              @click="editLinkedMeasurement(item)"
            >
              <v-icon size="15" class="mr-2" color="primary">mdi-pencil</v-icon>
              Edit
            </v-btn>
            <v-btn
              small
              color="error"
              icon
              @click="deleteLinkedMeasurement(item)"
            >
              <v-icon size="16">mdi-trash-can-outline</v-icon>
            </v-btn>
          </template>
        </v-data-table>
        <!-- dialogue / modal for selecting garment-type -->
      </v-card-text>
      <add-linked-measurement-modal
        ref="addLinkedMeasurementsModal"
        @added="fetchLinkedMeasurements"
      ></add-linked-measurement-modal>
      <dialog-delete-item
        :item="'template'"
        :isLoading="loadingRemove"
        @remove="removeLinkedMeasurement"
        ref="removeModal"
      />
    </v-card>
  </div>
</template>

<script>
import AddLinkedMeasurementModal from "@/components/store/admin-settings/linked-measurements/AddLinkedMeasurementModal.vue";
import DialogDeleteItem from "@/components/store/DialogDeleteItem.vue";
import { mapGetters } from "vuex";
import mixin from "@/utils/mixin";

export default {
  name: "manageLinkedMeasurements",
  mixins: [mixin],
  components: {
    AddLinkedMeasurementModal,
    DialogDeleteItem,
  },
  data() {
    return {
      headers: [
        { text: "Link Name", value: "name", width: "50%" },
        { text: "Link Type", value: "type", width: "50%" },
        { value: "action", sortable: false, align: "right", width: "270px" },
      ],
      items: [],
      curItem: {},
      loadingRemove: false,
    };
  },
  created() {
    this.fetchLinkedMeasurements();
  },
  computed: {
    ...mapGetters(["storeId"]),
  },
  methods: {
    async removeTemplate() {
      const vm = this;
      vm.loadingRemove = true;
      try {
        const resp = await vm.$http.delete(
          `/measurement-template/delete/${vm.curItem.id}`
        );
        const obj = {
          message: `${resp.data}`,
          color: "info",
        };
        vm.$root.openSnackbar(obj);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
      vm.loadingRemove = false;
      vm.$refs.removeModal.cancel();
      await vm.fetchTemplates();
    },
    deleteLinkedMeasurement(param) {
      this.curItem = {};
      this.curItem = param;
      this.$refs.removeModal.open();
    },
    editLinkedMeasurement(item) {},
    async fetchLinkedMeasurements() {
      const vm = this;
      try {
        const resp = await this.$http.get(
          `/linked-measurement?storeId=${vm.storeId}`
        );
        vm.items = resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async removeLinkedMeasurement() {
      const vm = this;
      try {
        vm.loadingRemove = true;
        await vm.$http.delete(`/linked-measurement/${vm.curItem.id}`);
        const obj = {
          message: "Successfully deleted",
          color: "success",
        };
        vm.loadingRemove = false;
        vm.$root.openSnackbar(obj);
        vm.$refs.removeModal.cancel();
        vm.fetchLinkedMeasurements();
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    close() {
      this.templateMode = false;
    },
  },
};
</script>

<style lang="scss" scoped></style>
