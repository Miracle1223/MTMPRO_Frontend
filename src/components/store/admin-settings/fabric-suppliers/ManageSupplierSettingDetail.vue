<template>
  <v-card flat>
    <v-row>
      <v-col class="col-md-5">
        <v-card-title class="pt-6 pb-2">Active Status</v-card-title>
        <v-card-text class="pt-0 pb-10">
          Show or hide the fabric supplier everywhere in MTMPRO.
        </v-card-text>
      </v-col>
      <v-col class="col-md-7">
        <v-card-text class="pb-10">
          <v-switch
            v-model="status"
            @click="updateUnit(true)"
            dense
            inset
            color="success"
            :label="active ? 'Active' : 'Inactive'"
            class="pt-0"
            hide-details
          ></v-switch>
        </v-card-text>
      </v-col>
    </v-row>

    <v-divider class="ml-6"></v-divider>
    <!-- Fabric Unit Conversion -->
    <v-row class="pt-5 pb-7">
      <v-col class="col-md-5">
        <v-card-title class="pb-2">
          Units
          <span v-if="isPOEnabled">&nbsp;and Conversion</span>
        </v-card-title>
        <v-card-text class="pt-0 pb-8">
          When ordering fabric, fabric lengths can be entered in yards, and
          automatically converted to meters, or vice versa. The converted units
          are displayed on fabric purchase orders and finished garment orders.
          <div class="mt-8" v-if="isPOEnabled">
            <v-icon
              size="30"
              class="mr-2"
              style="transition: all 0s"
              :color="unit !== targetUnit ? 'blue' : ''"
            >
              mdi-calculator-variant

              {{
                unit !== targetUnit
                  ? 'mdi-calculator-variant'
                  : 'mdi-calculator-variant-outline'
              }}
            </v-icon>
            <span
              :class="unit !== targetUnit ? 'blue--text text--darken-1' : ''"
            >
              Unit conversion is
              <span v-if="unit !== targetUnit">on</span>
              <span v-else>off</span>
            </span>
          </div>
        </v-card-text>
      </v-col>
      <v-col class="col-md-7">
        <v-card-text class="pb-10">
          <div class="d-flex flex-row pt-1">
            <div class="d-flex flex-column pr-7">
              <div>Enter fabric length as</div>
              <v-radio-group
                v-model="unit"
                dense
                hide-details
                class="pt-0 mt-2"
              >
                <v-radio :value="0" label="Yards" color="primary"></v-radio>
                <v-radio :value="1" label="Meters" color="primary"></v-radio>
              </v-radio-group>
            </div>
            <v-divider vertical></v-divider>
            <div v-if="isPOEnabled" class="d-flex flex-column relative pl-8">
              <div>Order fabric length as</div>
              <v-radio-group
                v-model="targetUnit"
                dense
                hide-details
                class="pt-0 mt-2"
              >
                <v-radio :value="0" label="Yards" color="primary"></v-radio>
                <v-radio :value="1" label="Meters" color="primary"></v-radio>
              </v-radio-group>
            </div>
          </div>
          <div class="mt-8">
            <v-btn depressed @click="updateUnit()" :loading="updatingUnit">
              Save
            </v-btn>
          </div>
        </v-card-text>
      </v-col>
    </v-row>
  </v-card>
</template>

<script lang="ts">
  import { mapGetters } from 'vuex';

  export default {
    props: {
      activator: String,
      supplier: {
        type: Object,
        default: () => {},
      },
    },
    data() {
      return {
        valid: false,
        updatingUnit: false,
        status: false,
        fabricSourceToStoreId: 0,
        unit: 0,
        targetUnit: 0,
        active: true,
      };
    },
    computed: {
      ...mapGetters(['storeId', 'isPOEnabled']),
    },
    mounted() {
      this.init(this.supplier);
    },
    methods: {
      init(item) {
        this.fabricSourceToStoreId = item.fabricSourceToStoreId;
        this.unit = item.unit;
        this.targetUnit = item.targetUnit;
        this.status = item.status;
      },
      resetForm() {
        this.updatingUnit = false;
        this.fabricSourceToStoreId = 0;
        this.unit = 0;
        this.targetUnit = 0;
      },
      async updateUnit(isUpdateStatus = false) {
        const vm = this;
        if (vm.fabricSourceToStoreId) {
          const payload = {
            fabricSourceToStoreId: vm.fabricSourceToStoreId,
            unit: vm.unit,
            targetUnit: vm.targetUnit,
            status: vm.status,
          };
          try {
            if (!isUpdateStatus) {
              vm.updatingUnit = true;
            }
            const resp = await vm.$http.post(`/fabric-sources/unit`, payload);
            if (resp.data == 'failed') {
              const obj = {
                message: 'Cannot update unit',
                color: 'error',
              };
              vm.$root.openSnackbar(obj);
              return;
            }
            const obj = {
              message: 'Supplier settings updated',
              color: 'success',
            };
            vm.$root.openSnackbar(obj);
          } catch (error) {
            const obj = {
              message: `${error.response.statusText}`,
              color: 'error',
            };
            vm.$root.openSnackbar(obj);
          }

          vm.updatingUnit = false;
        }
      },
    },
  };
</script>
<style scoped lang="scss"></style>
