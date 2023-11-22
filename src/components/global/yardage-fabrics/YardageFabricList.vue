<template>
  <v-card flat>
    <v-card-title class="headline">
      <v-row>
        <v-col>Yardage Fabrics</v-col>
      </v-row>
    </v-card-title>
    <v-card-text>
      <v-row class="mt-3">
        <v-col class="col-sm-12 col-md-6">
          <v-card outlined>
            <v-row no-gutters>
              <v-col md="8" sm="8">
                <v-card-title
                  >Mfr ordered
                  <v-tooltip top max-width="200">
                    <template v-slot:activator="{ on }">
                      <v-icon
                        size="15"
                        color="grey"
                        class="ml-2"
                        style="margin-top: 3px"
                        v-on="on"
                        >mdi-information-outline</v-icon
                      >
                    </template>
                    <span>Garments with an issue status</span>
                  </v-tooltip>
                </v-card-title>
              </v-col>
            </v-row>
            <v-card-text
              class="pt-0 scrollable custom-scroll"
              style="height: 302px"
            >
              <v-data-table
                :headers="headersissues"
                :items="issuedGarments"
                disable-pagination
                no-data-text="No issues"
                :mobile-breakpoint="200"
                sort-by="expected_by"
                :sort-desc="false"
                hide-default-footer
              >
                <template v-slot:[`item.expected_by`]="{ item }">
                  <span>{{ item.expected_by | twoformatyear }}</span>
                </template>
                <template v-slot:[`item.action`]="{ item }">
                  <v-btn icon small>
                    <v-icon size="22">mdi-chevron-right</v-icon>
                  </v-btn>
                </template>
                <template v-slot:[`item.note`]="{ item }">
                  <div
                    style=""
                    v-html="item.note"
                    class="flex justify-center note-text"
                  ></div>
                </template>
              </v-data-table>
            </v-card-text>
          </v-card>
        </v-col>
        <v-col class="col-sm-12 col-md-6">
          <v-card outlined>
            <v-row no-gutters>
              <v-col md="8" sm="8">
                <v-card-title
                  >Mfr ordered
                  <v-tooltip top max-width="200">
                    <template v-slot:activator="{ on }">
                      <v-icon
                        size="15"
                        color="grey"
                        class="ml-2"
                        style="margin-top: 3px"
                        v-on="on"
                        >mdi-information-outline</v-icon
                      >
                    </template>
                    <span>Garments with an issue status</span>
                  </v-tooltip>
                </v-card-title>
              </v-col>
            </v-row>
            <v-card-text
              class="pt-0 scrollable custom-scroll"
              style="height: 302px"
            >
              <v-data-table
                :headers="headersissues"
                :items="issuedGarments"
                disable-pagination
                no-data-text="No issues"
                :mobile-breakpoint="200"
                sort-by="expected_by"
                :sort-desc="false"
                hide-default-footer
              >
                <template v-slot:[`item.expected_by`]="{ item }">
                  <span>{{ item.expected_by | twoformatyear }}</span>
                </template>
                <template v-slot:[`item.action`]="{ item }">
                  <v-btn icon small>
                    <v-icon size="22">mdi-chevron-right</v-icon>
                  </v-btn>
                </template>
                <template v-slot:[`item.note`]="{ item }">
                  <div
                    style=""
                    v-html="item.note"
                    class="flex justify-center note-text"
                  ></div>
                </template>
              </v-data-table>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>
    </v-card-text>
  </v-card>
</template>

<script lang="ts">
import { mapGetters } from "vuex";
export default {
  data() {
    return {
      fabricSources: null,
      headers: [
        { text: "Name", value: "name" },
        { text: "", value: "action", align: "right" },
      ],
      search: "",
      editedIndex: -1,
      allStores: null,
      headersrecentOrders: [
        { text: "Date", value: "created" },
        { text: "Sales Rep", value: "createdBy" },
        { text: "Customer", value: "user" },
        { text: "Garments", value: "garments" },

        {
          text: "",
          value: "action",
          align: "right",
          sortable: false,
          width: "40px",
        },
      ],
      headersissues: [
        { text: "Age", value: "status_date" },
        { text: "Customer", value: "customer" },
        { text: "Type", value: "garmentTypeName" },
        { text: "Note", value: "note", width: "230px" },
        {
          text: "",
          value: "action",
          align: "right",
          sortable: false,
          width: "40px",
        },
      ],
      recentOrders: [],
      issuedGarments: [],
      fabricOrders: [],
    };
  },
  async created() {
    await this.getData();
  },
  computed: {
    ...mapGetters(["storeId"]),
  },
  methods: {
    async getData() {
      this.fabricSources = null;
      const vm = this;
      try {
        const resp = await vm.$http.get("/fabric-sources?fromGlobal=1");
        this.fabricSources = resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    newFabricSourceCreated(fabricSource) {
      this.fabricSources.push(fabricSource);
    },
    fabricSourceUpdated(fabricSource) {
      const fabricSourceObj = {
        id: fabricSource.id,
        name: fabricSource.name,
        isGlobal: fabricSource.isGlobal,
      };
      Object.assign(this.fabricSources[this.editedIndex], fabricSourceObj);
      this.getData();
    },
    async editFabricSource(fabricSource) {
      this.editedIndex = this.fabricSources.indexOf(fabricSource);
      const editingFabricSource = Object.assign({}, fabricSource);
      await this.getAllStores(fabricSource.id);
      this.$refs.modal.open(editingFabricSource);
    },
    async getAllStores(fabricSourceId) {
      try {
        const resp = await this.$http.get(
          `fabric-sources/stores/${fabricSourceId}`
        );
        this.allStores = resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
    },
    async getFabricOrderInfo() {
      const vm = this;
      try {
        const resp = await this.$http.get(
          `fabric-sources/stores/info/${vm.storeId}`
        );
        vm.fabricOrders = resp.data;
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

<style scoped lang="scss"></style>
