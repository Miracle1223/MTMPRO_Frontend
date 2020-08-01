<template>
  <v-dialog
    v-model="dialog"
    persistent
    :activator="activator"
    content-class="modal"
		max-width="1185"
  >
    <v-card>
      <v-card-title class="headline">Add New Form</v-card-title>
      <v-card-text>
        <v-row>
          <v-col>
            <v-autocomplete
              filled
							:items="manufacturers"
              item-text="name"
              item-value="id"
              label="Manufacturer"
              v-model="manufacturerId"
              :rules="[rules.required]"
            ></v-autocomplete>
          </v-col>
        </v-row>
        <v-row>
          <v-col
            cols="12"
            md="3"
            v-for="(gt, index) in garmentTypes"
            :key="index"
          >
            <!--Garment Card-->
						<v-card
							class="pa-8"
              @click="garmentTypeId = gt.id"
              :color="gt.id === garmentTypeId ? 'card-selected' : ''"
              :class="gt.id === garmentTypeId ? 'white--text' : 'black--text'"
            >
              <v-img
                contain
                v-if="gt.imgUrl"
                :src="gt.imgUrl"
                height="150"
              ></v-img>
              <v-img v-else height="150" src="@/assets/imgs/dummy.jpg"></v-img>
              <div class="text-h5 text-center pt-4">{{ gt.name }}</div>
            </v-card>
          </v-col>
          <v-col v-if="!garmentTypes.length && loading">
            <div class="text-center">
              <v-progress-circular
                indeterminate
                color="primary"
              ></v-progress-circular>
            </div>
          </v-col>
        </v-row>
      </v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn
					text
          @click="reset"
          class="px-12"
        >
          Cancel
        </v-btn>
        <v-btn
          color="primary"
          @click="createForm"
          :loading="creating"
          class="px-12"
        >
          <template>
            Add Form
          </template>
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
import { mapActions, mapGetters } from "vuex";
import Axios from "axios";
import { isNotNullish, formInputRules } from "../../utils/utils";
export default {
  props: {
    activator: String
  },
  data() {
    // const defaultForm = Object.freeze({
    //   name: "",
    //   image: null
    // });
    return {
      dialog: false,
      manufacturers: [],
      garmentTypes: [],

      manufacturerId: null,
      garmentTypeId: null,
      creating: false,
      //   valid: true,
      //   form: Object.assign({}, defaultForm),
      rules: formInputRules,
      //   creatingGarmentType: false,
      //   snackbar: false,
      //   snackbarColor: null,
      //   timeout: 4000,
      //   createStatus: ""
      loading: false
    };
  },
  computed: {
    ...mapGetters(["storeId"])
  },
  methods: {
    open() {
      this.dialog = true;
    },
    reset() {
      this.manufacturers = [];
      this.garmentTypes = [];
      this.dialog = false;
    },
    async createForm() {
      const vm = this;
      vm.creating = true;
      const options = {
        headers: {
          "Content-Type": "multipart/form-data"
        }
      };
      const data = {
        storeId: vm.storeId,
        manufacturerId: vm.manufacturerId,
        garmentTypeId: vm.garmentTypeId
      };
      // const resp = await vm.$http.post("/forms", data, options);
      try {
        const resp = await vm.$http.post("/forms", data);
        vm.$emit("newForm", resp.data);
        vm.creating = false;
        vm.reset();
      } catch (error) {
        const obj = {
          message: `${error.response.status}: ${error.response.statusText}`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
        vm.creating = false;
      }
    }
  },
  watch: {
    dialog: {
      async handler(open) {
        const vm = this;
        if (open) {
          vm.loading = true;
          const gtReq = vm.$http.get(`/garment-types`);
          const manuReq = vm.$http.get(
            `/manufacturers/new-form-manufacturers?storeId=${vm.storeId}`
          );
          Axios.all([gtReq, manuReq])
            .then(
              Axios.spread((gtResp, manuResp) => {
                // // console.log(gtResp, manuResp);
                vm.manufacturers = manuResp.data;
                vm.garmentTypes = gtResp.data;
              })
            )
            .catch(errors => {
              for (let err of errors) {
                const obj = {
                  message: err,
                  color: "error"
                };
                vm.$root.openSnackbar(obj);
              }
            })
            .finally(() => {
              vm.loading = false;
            });
        }
      }
    }
  }
};
</script>
<style lang="scss">
.modal {
  width: 80% !important;
  @media screen and (max-width: 600px) {
    width: 90% !important;
  }
  @media screen and (min-width: 1904px) {
    width: 60% !important;
  }
}
</style>

<style scoped lang="scss">
.w-20 {
  width: 20%;
}

.w-30 {
  width: 30%;
}
</style>
