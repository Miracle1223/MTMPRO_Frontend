<template>
  <v-dialog v-model="dialog" persistent :activator="activator" max-width="850">
    <v-card>
      <v-card-title class="secondary white--text">Add New Forms</v-card-title>
      <v-card-text class="px-8">
        <v-row>
          <v-col>
            <v-autocomplete
              class="mt-4"
              prepend-inner-icon="mdi-magnify"
              filled
              :items="sortedArray"
              item-text="name"
              item-value="id"
              label="Manufacturer"
              v-model="manufacturerId"
              :rules="[rules.required]"
              @change="garmentTypeId = []"
            ></v-autocomplete>
          </v-col>
        </v-row>

        <v-slide-y-reverse-transition>
          <v-row
            class="garmentlist d-block"
            v-if="garmentTypes.length && !loading"
          >
            <v-col
              v-for="(gt, index) in garmentTypes"
              :key="index"
              class="d-inline-block col-12 py-0"
            >
              <v-list-item>
                <v-checkbox
                  v-if="alreadyExist(gt)"
                  v-model="selected"
                  :label="gt.name"
                  :disabled="!manufacturerId || alreadyExist(gt)"
                ></v-checkbox>
                <v-checkbox
                  v-else
                  v-model="garmentTypeId"
                  :value="gt.id"
                  :label="gt.name"
                ></v-checkbox>
              </v-list-item>
            </v-col>

            <!--<v-col
            cols="12"
            md="2"
            v-for="(gt, index) in garmentTypes"
            :key="index"
          >
            Garment Card
            <v-card
              class="pa-3 garment-card"
              @click="garmentTypeId = gt.id"
              :class="[
                gt.id === garmentTypeId ? 'card-selected' : 'black--text'
              ]"
            >
              <v-img
                contain
                v-if="gt.imgUrl"
                :src="gt.imgUrl"
                height="150"
              ></v-img>
              <v-img v-else height="150" src="@/assets/imgs/dummy.jpg"></v-img>
              <div class="text-body-1 text-center pt-2">{{ gt.name }}</div>
            </v-card>
          </v-col>-->
          </v-row>
        </v-slide-y-reverse-transition>
        <div class="mt-8 mb-2" v-if="garmentTypes.length && !loading">
          *Two and three piece suit forms are automatically generated based on
          your coat, pant, and vest forms.
        </div>

        <v-col
          class="col-12 text-center"
          v-if="!garmentTypes.length && loading"
        >
          <v-progress-circular
            indeterminate
            color="primary"
            width="2"
            size="65"
          ></v-progress-circular>
        </v-col>
      </v-card-text>

      <v-card-actions class="px-5 pb-5">
        <v-spacer></v-spacer>
        <v-btn text @click="reset" class="px-12">
          Cancel
        </v-btn>
        <v-btn
          color="secondary"
          @click="createForm"
          :loading="creating"
          class="px-12"
          :disabled="!manufacturerId || !garmentTypeId.length"
        >
          <template>
            Add Forms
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
    activator: String,
    existingforms: {
      type: Array,
      default: () => []
    }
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
      garmentTypeId: [],
      creating: false,
      //   valid: true,
      //   form: Object.assign({}, defaultForm),
      rules: formInputRules,
      //   creatingGarmentType: false,
      //   snackbar: false,
      //   snackbarColor: null,
      //   timeout: 4000,
      //   createStatus: ""
      loading: false,
      selected: true
    };
  },
  computed: {
    ...mapGetters(["storeId"]),
    sortedArray: function() {
      function compare(a, b) {
        if (a.name < b.name) return -1;
        if (a.name > b.name) return 1;
        return 0;
      }
      return this.manufacturers.slice().sort(compare);
    }
  },
  methods: {
    open() {
      this.dialog = true;
    },
    reset() {
      this.manufacturers = [];
      this.garmentTypes = [];
      this.dialog = false;
      this.manufacturerId = null;
      this.garmentTypeId = [];
    },
    async createForm() {
      const vm = this;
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
      vm.creating = true;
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
    },
    alreadyExist(gt) {
      const vm = this;
      const foundGarment = vm.existingforms.find(el => {
        if (
          el.garmentType.id === gt.id &&
          el.manufacturer.id === vm.manufacturerId
        ) {
          return el;
        }
      });
      if (
        foundGarment &&
        foundGarment.manufacturer &&
        vm.manufacturerId === foundGarment.manufacturer.id
      ) {
        return true;
      } else {
        return false;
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
                // console.log(gtResp, manuResp);
                vm.manufacturers = manuResp.data;
                vm.garmentTypes = gtResp.data.filter(el => !el.garmentTypeData);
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
<style lang="scss" scoped>
.garmentlist {
  -webkit-columns: 3;
  -moz-columns: 3;
  columns: 3;
  -webkit-column-gap: 0;
  -moz-column-gap: 0;
  column-gap: 0;
}
.v-list-item::v-deep {
  height: 35px;
}
.card-selected {
  background: #eff5ff !important;
  box-shadow: 0 3px 1px -2px rgba(0, 0, 0, 0.2), 0 2px 2px 0 rgba(0, 0, 0, 0.14),
    0 1px 5px 0 rgba(0, 0, 0, 0.12), inset 0px 0px 0px 2px var(--v-primary-base) !important;
}
.garment-card:hover {
  box-shadow: 0 3px 1px -2px rgba(0, 0, 0, 0.2), 0 2px 2px 0 rgba(0, 0, 0, 0.14),
    0 1px 5px 0 rgba(0, 0, 0, 0.12), inset 0px 0px 0px 1px rgba(0, 0, 0, 0.5) !important;
}
.v-card--link:focus:before {
  opacity: 0 !important;
}
</style>
