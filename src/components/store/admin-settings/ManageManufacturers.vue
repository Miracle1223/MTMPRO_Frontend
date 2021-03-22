<template>
  <v-card flat>
    <v-card-title>Manufacturers</v-card-title>
    <v-card-text class="pt-0">
      <v-data-table
        :headers="headers"
        :items="manufacturers ? manufacturers : []"
        :items-per-page="-1"
        disable-sort
        sort-by="name"
        :loading="manufacturers === null"
        no-data-text="No manufacturers exist"
        :mobile-breakpoint="200"
        hide-default-footer
      >
        <template v-slot:[`item.action`]="{ item }">
          <v-btn
            small
            depressed
            id="manage-manufacturer-displayName"
            @click="ManageManf(item)"
            class="float-right"
          >
            <v-icon size="18" class="mr-2">mdi-cog</v-icon>
            <!-- <v-icon size="23" v-else>mdi-file-multiple</v-icon> -->
            Manage
          </v-btn>
          <v-icon small class="mr-2" @click="ManageManf(item)">
            mdi-pencil
          </v-icon>
          <!-- <v-icon small >
            mdi-delete
          </v-icon> -->
        </template>
      </v-data-table>
    </v-card-text>
    <ManufModal
      activator="#manage-manufacturer-displayName"
      @updateData="updateData"
      ref="manageManfModal"
    ></ManufModal>
  </v-card>
</template>

<script lang="ts">
import ManufModal from "./ManufacturerModal.vue";
import { mapGetters } from "vuex";
export default {
  components: {
    ManufModal
  },
  data() {
    return {
      manufacturers: null,
      headers: [
        { text: "Name", value: "name" },
        { text: "Display Name", value: "showName" },
        { text: "", value: "action", align: "right" }
      ],
      search: "",
      editedIndex: -1,
      editingManu: null
    };
  },
  created() {
    this.getManufacturers();
  },
  methods: {
    ManageManf(data) {
      this.$refs.manageManfModal.open(data);
    },
    newManufacturerCreated(manu) {
      this.manufacturers.push(manu);
    },
    editManu(manu) {
      this.editedIndex = this.manufacturers.indexOf(manu);
      const editingManu = Object.assign({}, manu);
      this.$refs.modal.open(editingManu);
    },
    updateData() {
      this.manufacturers = [];
      this.getManufacturers();
    },
    async getManufacturers() {
      const vm = this;
      try {
        const resp = await vm.$http.get(
          `/manufacturers?storeId=${this.storeId}`
        );
        this.manufacturers = resp.data;
        this.manufacturers.forEach(el => {
          if (el.displayName && el.displayName.length) {
            el.displayName.forEach(ele => {
              if (ele.storeId === this.storeId) {
                el["showName"] = ele.displayName;
              }
            });
          } else {
            el["showName"] = el.name;
          }
        });
      } catch (error) {
        const obj = {
          message: `${error.response.status}: ${error.response.statusText}`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
      }
    }
  },
  computed: {
    ...mapGetters({ storeId: "storeId" })
  }
};
</script>

<style scoped lang="scss"></style>
