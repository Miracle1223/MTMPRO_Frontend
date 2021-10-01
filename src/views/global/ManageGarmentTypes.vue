<template>
  <v-container>
    <v-row>
      <v-col cols="12">
        <!-- Rahul please create table here -->
        <v-data-table
          headers="headers"
          items="items"
          loading="true"
          items-per-page="-1"
        >
          <template v-slot:[`item.action`]="{ item }">
            <v-btn small depressed class="float-right primary--text">
              Manage Default Form
            </v-btn>
          </template>
        </v-data-table>
      </v-col>

      <template v-if="garmentTypes">
        <v-col
          cols="12"
          md="3"
          v-for="(gt, i) in garmentTypes"
          :key="gt.id + gt.name"
        >
          <v-card>
            <v-img
              v-if="gt.imgUrl"
              contain
              :src="gt.imgUrl"
              :height="gt.garmentTypeData ? '200' : '168'"
            ></v-img>
            <v-img
              v-else
              :height="gt.garmentTypeData ? '200' : '168'"
              src="@/assets/imgs/dummy.jpg"
            ></v-img>
            <v-card-title v-if="gt.garmentTypeData" class="py-0"
              >Composite garment</v-card-title
            >
            <v-card-title>{{ gt.name }}</v-card-title>
            <v-divider class="mx-4"></v-divider>

            <v-card-text>
              <v-btn
                v-if="!gt.garmentTypeData"
                class="w-100"
                :id="'manage-def-' + i"
                @click.stop="manageDefaultTemplate(gt)"
                >Manage Default Form</v-btn
              >
              <div v-else class="d-flex justify-center mt-1">
                <v-chip
                  class="mx-1"
                  v-for="(c, cindex) in gt.garmentTypeData"
                  :key="cindex"
                  >{{ c.name }}</v-chip
                >
              </div>
            </v-card-text>
          </v-card>
        </v-col>
      </template>
      <v-col cols="12" md="3">
        <icon-card
          id="new-garment-type"
          class="new-gt-card"
          icon="mdi-plus-circle"
          title="New Garment Type"
        >
        </icon-card>
        <create-garment-type-modal
          activator="#new-garment-type"
          @gtCreated="addNewGT"
          :garmentTypes="garmentTypes"
        ></create-garment-type-modal>
      </v-col>
    </v-row>

    <manage-template ref="mt"> </manage-template>
  </v-container>
</template>

<script>
import IconCard from "@/components/utility/IconCard.vue";
import CreateGarmentTypeModal from "@/components/global/garmentTypes/CreateGarmentTypeModal";
import ManageTemplate from "@/components/global/garmentTypes/ManageTemplate.vue";
import { mapActions } from "vuex";
export default {
  props: {
    to: String
  },
  components: {
    IconCard,
    CreateGarmentTypeModal,
    ManageTemplate
  },
  data() {
    return {
      headers: [
        { text: "Garment Type", value: "XXX" },
        { value: "action", sortable: false }
      ],
      garmentTypes: null,
      manufacturer: null,
      garmentType: null
    };
  },
  async created() {
    this.setLoading(true);
    try {
      const resp = await this.$http.get("/garment-types");
      this.garmentTypes = resp.data;
      this.setLoading(false);
    } catch (error) {
      const obj = {
        message: `${error.response.statusText}`,
        color: "error"
      };
      vm.$root.openSnackbar(obj);
    }
  },
  methods: {
    ...mapActions(["setLoading"]),
    manageDefaultTemplate(gt) {
      this.$refs.mt.open(gt);
    },
    addNewGT(gt) {
      this.garmentTypes.push(gt);
    }
  }
};
</script>

<style scoped lang="scss">
.new-gt-card {
  height: 100%;
  display: flex;
  flex-direction: column;
}

// ::v-deep .icon-card-icon {
//   flex-grow: 1;
// }
</style>
