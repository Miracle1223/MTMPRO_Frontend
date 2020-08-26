<template>
  <v-container>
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
      compositeGarments: []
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
