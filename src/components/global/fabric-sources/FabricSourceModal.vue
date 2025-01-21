<template>
  <v-dialog v-model="dialog" persistent :activator="activator" max-width="800">
    <v-card>
      <v-card-title class="headline">
        {{ editing ? 'Edit' : 'New' }} Fabric Supplier
      </v-card-title>
      <v-card-text>
        <v-form ref="form" autocomplete="off" v-model="valid" lazy-validation>
          <v-text-field
            label="Supplier Name"
            :rules="[rules.required]"
            v-model="form.name"
            required
          ></v-text-field>
          <!-- <v-text-field
            label="Email Address for Orders"
            class="mb-5"
            v-model="fixedMail"
          ></v-text-field> -->

          <!-- <v-col cols='4' v-if='editing'>
              <v-img :src='form.imgUrl' contain></v-img>
            </v-col> -->

          <!-- 
              <template v-if="editing">
                <a :href="form.imgUrl" target="_blank">Current Photo</a>
              </template> -->
          <!--<v-file-input
                ref="img"
                accept="image/*"
                label="Image"
                :rules="[rules.imgRequired]"
                v-model="form.image"
              ></v-file-input>-->
          <!-- <v-file-input
                ref="img"
                accept="image/*"
                label="Image"
                v-model="form.image"
              ></v-file-input> -->

          <v-switch
            class="mt-5"
            color="primary"
            v-model="form.isGlobal"
            @change="isGlobalSwitched"
            :true-value="true"
            :false-value="false"
            label="Gobal"
          ></v-switch>
          <!-- <v-switch
            class="mt-5"
            color="primary"
            v-model="form.ActiveStatus"
            :true-value="true"
            :false-value="false"
            label="Active"
          ></v-switch> -->

          <div v-show="!form.isGlobal" class="py-0">
            <v-autocomplete
              multiple
              label="Store"
              :items="stores"
              :rules="[rules.conditionallyRequired]"
              item-text="name"
              item-value="id"
              v-model="form.storeId"
              chips
            ></v-autocomplete>
          </div>
        </v-form>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn depressed @click="resetForm">Cancel</v-btn>
          <v-btn
            color="primary"
            @click="editing ? saveFabricSource() : createFabricSource()"
            :loading="savingFabricSource"
          >
            Save
          </v-btn>
        </v-card-actions>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
  import { formInputRules } from '@/utils/utils';
  const defaultForm = Object.freeze({
    name: '',
    isGlobal: true,
    storeId: [],
  });
  export default {
    props: {
      activator: String,
      selectedStores: {
        type: Array,
        default: () => [],
      },
    },
    data() {
      return {
        dialog: false,
        valid: true,
        form: Object.assign({}, defaultForm),
        stores: null,
        editing: false,
        savingFabricSource: false,
        emailArray: [],
      };
    },
    async created() {
      if (this.$auth.isGlobalAdmin) {
        const vm = this;
        try {
          const resp = await vm.$http.get('/stores');
          this.stores = resp.data;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      }
    },
    watch: {
      dialog(v) {
        if (v && !this.editing) {
          this.form.storeId = [];
        }
      },
    },
    methods: {
      open(editingFabricSource: any) {
        this.editing = true;
        this.dialog = true;

        this.form = editingFabricSource;
        if (this.selectedStores.length) {
          let ids = [];
          this.selectedStores.forEach((el: { store: { id: any } }) => {
            ids.push(el.store.id);
          });
          this.form.storeId = ids;
        }
      },
      isGlobalSwitched(val: boolean) {
        if (!val && this.selectedStores && this.selectedStores.length) {
          let ids = [];
          this.selectedStores.forEach((el: { store: { id: any } }) => {
            ids.push(el.store.id);
          });
          this.form.storeId = ids;
        }
      },
      resetForm() {
        this.savingFabricSource = false;
        this.editing = false;
        this.dialog = false;
        this.fixedMail = '';
        this.emailArray = [];
        this.$refs.form.reset();
      },
      async createFabricSource() {
        const vm = this;
        if (vm.$refs.form.validate()) {
          vm.savingFabricSource = true;

          // //If global switch is false but no store selected so byDefault make switch true
          if (vm.form.storeId && !vm.form.storeId.length) {
            vm.form.isGlobal = true;
          }
          const formData = {
            name: vm.form.name,
            isGlobal: vm.form.isGlobal,
          };
          if (!this.form.isGlobal) {
            formData['fabricSourceStoreIds'] = this.form.storeId;
          }
          try {
            const resp = await vm.$http.post('/fabric-sources', formData);
            const obj = {
              message: 'Fabric supplier created!',
              color: 'success',
            };
            vm.$root.openSnackbar(obj);
            vm.$refs.form.resetValidation();
            this.form = Object.assign({}, defaultForm);
            this.$emit('newFabricSourceCreated', resp.data);
            vm.dialog = false;
          } catch (error) {
            const obj = {
              message: `${error.response.statusText}`,
              color: 'error',
            };
            vm.$root.openSnackbar(obj);
          }

          vm.savingFabricSource = false;
        }
      },
      async saveFabricSource() {
        const vm = this;
        if (vm.$refs.form.validate()) {
          vm.savingFabricSource = true;
          try {
            if (vm.form.storeId && !vm.form.storeId.length) {
              vm.form.isGlobal = true;
            }
            const formData = {
              id: vm.form.id,
              name: vm.form.name,
              isGlobal: vm.form.isGlobal,
            };
            if (!this.form.isGlobal) {
              formData['fabricSourceStoreIds'] = this.form.storeId;
            }

            const resp = await vm.$http.put(`/fabric-sources`, formData);

            vm.$refs.form.resetValidation();
            vm.form = Object.assign({}, defaultForm);
            vm.$emit('fabricSourceUpdated', resp.data);
            vm.editing = false;
            vm.dialog = false;
          } catch (error) {
            const obj = {
              message: `${error.response.statusText}`,
              color: 'error',
            };
            vm.$root.openSnackbar(obj);
          }
          vm.savingFabricSource = false;
        }
      },
    },
    computed: {
      rules() {
        const vm = this;
        return {
          ...formInputRules,

          conditionallyRequired: (val: any) => {
            return vm.editing
              ? true
              : vm.form.isGlobal
              ? true
              : vm.form.storeId
              ? true
              : 'Store required';
          },
        };
      },
    },
  };
</script>
<style scoped lang="scss"></style>
