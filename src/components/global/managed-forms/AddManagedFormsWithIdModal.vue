<template>
  <v-dialog v-model="dialog" persistent :activator="activator" max-width="800">
    <v-card>
      <v-card-title class="pb-1">
        Add {{ orderFormType === 3 ? 'Preloaded Custom' : 'Managed' }} Forms
      </v-card-title>

      <v-row class="garmentlist d-block px-2 mt-2">
        <v-col
          col="12"
          v-for="(gt, index) in garmentTypes"
          :key="index"
          class="py-0"
        >
          <v-list-item class="d-inline-block">
            <v-checkbox
              v-if="alreadyExist(gt)"
              v-model="selected"
              :label="gt.name"
              :disabled="!manufacturerId || alreadyExist(gt)"
              hide-details
            ></v-checkbox>
            <v-checkbox
              v-else
              v-model="garmentTypeId"
              :value="gt.id"
              :label="gt.name"
              hide-details
            ></v-checkbox>
          </v-list-item>
        </v-col>
      </v-row>
      <v-card-subtitle class="pt-8 pb-4">
        <v-row>
          <v-col>
            *Two- and three-piece suit forms are automatically generated based
            on Coat, Pant, and Vest forms.
          </v-col>
        </v-row>
      </v-card-subtitle>
      <div class="pb-3 px-4">
        <v-btn
          color="primary"
          @click="createForm"
          :loading="creating"
          class="mr-3"
          :disabled="!manufacturerId || !garmentTypeId.length"
        >
          Add Forms
        </v-btn>
        <v-btn text class="mr-2" @click="reset()">Cancel</v-btn>
      </div>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
  import { openSupportSite } from '@/utils/supportSite.js';
  import { mapGetters } from 'vuex';
  import Axios from 'axios';
  import { formInputRules } from '@/utils/utils.js';
  export default {
    props: {
      activator: String,
      manufacturerId: Number,
      existingforms: {
        type: Array,
      },
      orderFormType: Number,
    },
    data() {
      return {
        dialog: false,
        garmentTypes: [],
        garmentTypeId: [],
        creating: false,
        rules: formInputRules,
        loading: false,
        selected: true,
        searchInput: '',
        isGlobalAdmin: false,
      };
    },
    computed: {
      ...mapGetters(['storeId']),
    },
    methods: {
      openSupportSite,
      open() {
        this.dialog = true;
      },
      reset() {
        this.garmentTypes = [];
        this.dialog = false;
        this.garmentTypeId = [];
      },
      async createForm() {
        const vm = this;
        const options = {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        };
        const data = {
          manufacturerId: vm.manufacturerId,
          garmentTypeId: vm.garmentTypeId,
        };

        vm.creating = true;
        try {
          let resp;
          if (vm.orderFormType == 3) {
            resp = await vm.$http.post('/forms/preloadCustom', data);
          } else {
            resp = await vm.$http.post('/forms', data);
          }
          vm.$emit('newForm', resp.data);
          vm.creating = false;
          vm.reset();
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
          vm.reset();
          vm.creating = false;
        }
      },
      alreadyExist(gt) {
        const vm = this;
        const foundGarment = vm.existingforms.find((el) => {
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
      },
    },
    watch: {
      dialog: {
        async handler(open) {
          const vm = this;
          if (open) {
            vm.loading = true;
            const gtReq = vm.$http.get(`/garment-types`);
            Axios.all([gtReq])
              .then(
                Axios.spread((gtResp) => {
                  vm.garmentTypes = gtResp.data.filter(
                    (el) => !el.garmentTypeData
                  );
                })
              )
              .catch((errors) => {
                for (let err of errors) {
                  const obj = {
                    message: err,
                    color: 'error',
                  };
                  vm.$root.openSnackbar(obj);
                }
              })
              .finally(() => {
                vm.loading = false;
              });
          }
        },
      },
    },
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
</style>
