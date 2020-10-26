<template>
  <v-container>
    <!--BEGIN UI TEMPLATE-->
    <v-card outlined flat>
      <v-row class="align-center px-5">
        <v-col class="col-12 col-sm-4 col-md-6 mobile-pad-col">
          <v-card-title class="pl-0">Manage Forms</v-card-title>
        </v-col>
        <v-col col="12" sm="4" md="3" class="mobile-pad-col">
          <v-text-field
            v-model="search"
            outlined
            hide-details
            prepend-inner-icon="mdi-magnify"
            dense
          ></v-text-field>
        </v-col>
        <v-col class="text-right col-12 col-sm-4 col-md-3">
          <v-btn
            tile
            color="secondary"
            large
            id="new-form"
            @click="$refs.createModal.open()"
            class="btn-xs-100"
          >
            <v-icon size="22" dark class="mr-2">mdi-file-plus</v-icon>Add New
            Forms
          </v-btn>
        </v-col>
      </v-row>

      <v-card-text>
        <v-data-table
          dense
          class="searchable sortable"
          :headers="headers"
          :items="formsfortable"
          sort-by="manufacturer.name"
          sort-asc="false"
          :loading="false"
          no-data-text="No Data"
          :search="search"
          :items-per-page="-1"
          hide-default-footer
        >
          <template v-slot:item.garment="{ item }">
            <span v-if="item.garmentType">
              <!--
							<v-avatar size="40" tile>
								<img
									v-if="item && item.garmentType && item.garmentType.imgUrl"
									:src="item.garmentType.imgUrl"
								/>
							</v-avatar>
-->
              {{ item.garmentType.name }}</span
            >
            <span v-else>
              <!--
							<v-avatar size="40" tile>
								<v-img
									v-if="item.compositeGarmentType.imgUrl"
									:src="item.compositeGarmentType.imgUrl"
								></v-img>
							</v-avatar>
-->
              {{ item.compositeGarmentType.name }}
              <span class="grey--text"
                >(<span
                  v-for="(gar, index) in item.compositeGarmentType
                    .garmentTypeData"
                  :key="index"
                  >{{ gar.name
                  }}<span
                    v-if="
                      index !==
                        item.compositeGarmentType.garmentTypeData.length - 1
                    "
                    >,&nbsp;</span
                  > </span
                >)</span
              ></span
            >
          </template>
          <template v-slot:item.action="{ item }">
            <v-btn
              icon
              @click.stop="manageDefaultTemplate(item.garmentType, item)"
              class="float-right"
              :disabled="!item.garmentType"
            >
              <v-icon v-if="item.garmentType">mdi-file-edit</v-icon>
              <v-icon v-else size="20">mdi-file-multiple</v-icon>
            </v-btn>
          </template>
        </v-data-table>
      </v-card-text>
    </v-card>
    <!--END UI TEMPLATE-->

    <create-form-modal
      @newForm="addNewForm"
      ref="createModal"
      :existingforms="forms"
    ></create-form-modal>
    <manage-template ref="mt" />
  </v-container>
</template>

<script>
import { mapActions, mapGetters } from "vuex";
import CreateFormModal from "@/components/store/CreateFormModal";
import ManageTemplate from "@/components/global/garmentTypes/ManageTemplate.vue";
export default {
  components: {
    CreateFormModal,
    ManageTemplate
  },
  async created() {
    await this.fetchForms();
  },
  data() {
    return {
      forms: [],
      formsfortable: [],
      compositeGarments: [],
      headers: [
        { text: "Manufacturer", value: "manufacturer.name" },
        { text: "Garment", value: "garment" },
        //        { text: "Garment Type", value: "garmentType" },
        { text: "", value: "action", sortable: false }
      ],
      search: ""
    };
  },
  computed: {
    ...mapGetters(["storeId"]),
    iconSize() {
      switch (this.$vuetify.breakpoint.name) {
        case "sm":
          return "100px";
        case "xs":
          return "100px";
        default:
          return "150px";
      }
    }
  },
  methods: {
    ...mapActions(["setLoading"]),
    addNewForm(item) {
      item.forEach(item => {
        this.forms.push(item);
        this.formsfortable.push(item);
      });
      const list = this.forms.map(el => el.manufacturer.name);
      const dupl = list.reduce((list, item, index, array) => {
        if (
          array.indexOf(item, index + 1) !== -1 &&
          list.indexOf(item) === -1
        ) {
          list.push(item);
        }
        return list;
      }, []);
      if (dupl && dupl.length) {
        this.fetchForms();
      }
    },
    manageDefaultTemplate(gt, item) {
      this.$refs.mt.open(gt, item);
    },
    async fetchForms() {
      const vm = this;
      vm.setLoading(true);
      try {
        const resp = await this.$http.get(`/forms?storeId=${vm.storeId}`);
        vm.forms = resp.data.filter(el => el.garmentType);
        vm.formsfortable = resp.data;
        vm.compositeGarments = resp.data.filter(el => !el.garmentType);
        vm.setLoading(false);
        return true;
      } catch (error) {
        const obj = {
          message: `${error.response.status}: ${error.response.statusText}`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
        return false;
      }
    }
  }
};
</script>

<style scoped lang="scss">
.new-form-card {
  display: flex;
  flex-direction: column;
  height: 100%;
}
</style>
