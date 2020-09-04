<template>
  <v-container>
    <!--BEGIN UI TEMPLATE-->
    <v-card outlined flat>
      <v-row class="align-center px-5">
        <v-col col="12" md="6" sm="4" class="col-xs-6">
          <v-card-title class="pl-0">Manage Forms</v-card-title>
        </v-col>
        <v-col col="12" md="3" sm="4" class="col-xs-6">
          <v-text-field
            v-model="search"
            outlined
            hide-details
            prepend-inner-icon="mdi-magnify"
            dense
          ></v-text-field>
        </v-col>
        <v-col col="12" md="3" sm="4" class="text-right col-xs-12">
          <v-btn
            color="primary"
            large
            id="new-form"
            @click="$refs.createModal.open()"
            class="btn-xs-100"
          >
            <v-icon size="22" dark class="mr-2">mdi-file-plus</v-icon>Add New
            Form
          </v-btn>
        </v-col>
      </v-row>

      <v-card-text>
        <v-data-table
          :headers="headers"
          :sort-desc="true"
          :items="formsfortable"
          :items-per-page="15"
          sort-by="id"
          :loading="false"
          no-data-text="No Data"
          :search="search"
        >
          <template v-slot:item.garment="{ item }">
            <span v-if="item.garmentType">{{ item.garmentType.name }}</span>
            <span v-else>
              <span
                v-for="(gar, index) in item.compositeGarmentType
                  .garmentTypeData"
                :key="index"
              >
                {{ gar.name }} &nbsp;
                <span
                  v-if="
                    index !==
                      item.compositeGarmentType.garmentTypeData.length - 1
                  "
                  >,</span
                >
              </span>
            </span>
          </template>
          <template v-slot:item.garmentType="{ item }">
            <span v-if="item.garmentType">Single</span>
            <span v-else>Composite</span>
          </template>
          <template v-slot:item.action="{ item }">
            <v-btn
              icon
              @click.stop="manageDefaultTemplate(item.garmentType)"
              class="float-right"
              :disabled="!item.garmentType"
            >
              <v-icon>mdi-file-edit</v-icon>
            </v-btn>
          </template>
        </v-data-table>
      </v-card-text>
    </v-card>
    <!--END UI TEMPLATE-->
    <v-row>
      <template v-for="f in forms">
        <v-col :key="f.id" cols="12" sm="4" md="3">
          <v-card class="">
            <v-img
              v-if="f && f.garmentType && f.garmentType.imgUrl"
              contain
              :src="f.garmentType.imgUrl"
              height="200"
            ></v-img>
            <v-img v-else height="200" src="@/assets/imgs/dummy.jpg"></v-img>
            <!-- <v-divider class='mx-5'/> -->
            <v-card-title>
              {{ f.garmentType.name }}
            </v-card-title>
            <v-card-subtitle>
              {{ f.manufacturer.name }}
            </v-card-subtitle>
            <v-card-actions class="justify-center">
              <v-btn
                class="w-100"
                @click.stop="manageDefaultTemplate(f.garmentType)"
              >
                Manage Form
              </v-btn>
            </v-card-actions>
          </v-card>
        </v-col>
      </template>
      <v-col cols="12" sm="4" md="3">
        <v-card
          id="new-form"
          class="new-form-card"
          @click="$refs.createModal.open()"
        >
          <v-icon :size="iconSize" color="primary" class=" d-flex flex-grow-1">
            mdi-plus-circle
          </v-icon>
          <!-- <v-divider class='mx-5'/> -->
          <v-card-title>
            New Form
          </v-card-title>
        </v-card>

        <create-form-modal
          @newForm="addNewForm"
          ref="createModal"
          :existingforms="forms"
        ></create-form-modal>
      </v-col>
    </v-row>
    <v-row>
      <template v-for="f in compositeGarments">
        <v-col :key="f.id" cols="12" sm="4" md="3">
          <v-card class="">
            <v-img
              v-if="f.compositeGarmentType.imgUrl"
              contain
              :src="f.compositeGarmentType.imgUrl"
              :height="f.compositeGarmentType.imgUrl ? '200' : '168'"
            ></v-img>
            <v-img
              v-else
              :height="f.compositeGarmentType.imgUrl ? '200' : '168'"
              src="@/assets/imgs/dummy.jpg"
            ></v-img>
            <v-card-title class="py-0">
              {{ f.compositeGarmentType.name }}
            </v-card-title>
            <v-card-title class="py-0">
              {{ f.manufacturer.name }}
            </v-card-title>
            <div class="d-flex justify-center py-2">
              <v-chip
                class="mx-1"
                v-for="(c, cindex) in f.compositeGarmentType.garmentTypeData"
                :key="cindex"
                >{{ c.name }}</v-chip
              >
            </div>
          </v-card>
        </v-col>
      </template>
    </v-row>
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
        { text: "Garment Type", value: "garmentType" },
        { text: "", value: "action" }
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
      this.forms.push(item);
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
        const obj = {
          message: "Expecting composite garment? Reload once",
          color: "blue"
        };
        this.$root.openSnackbar(obj);
      }
    },
    manageDefaultTemplate(gt) {
      this.$refs.mt.open(gt);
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
