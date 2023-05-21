<template>
  <v-dialog v-model="dialog" persistent :activator="activator" max-width="800">
    <v-card>
      <v-card-title class="headline"
        >{{ editing ? "Edit" : "New" }} Manufacturer</v-card-title
      >
      <v-card-text>
        <v-form ref="form" autocomplete="off" v-model="valid" lazy-validation>
          <v-text-field
            label="Manufacturer Name"
            :rules="[rules.required]"
            v-model="form.name"
            required
          ></v-text-field>
          <v-text-field
            label="Email Address for Orders"
            class="mb-5"
            v-model="fixedMail"
          ></v-text-field>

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
          <v-radio-group
            v-model="form.isUserOption"
            dense
            hide-details
            class="mb-4 mt-2"
          >
            <v-radio :value="1" label="User decides" color="black"></v-radio>
            <v-radio :value="2" label="Inches" color="black"></v-radio>
            <v-fade-transition>
              <v-radio-group
                v-if="form.isUserOption == 2"
                v-model="form.targetHeightUnit"
                dense
                hide-details
                class="mb-4 ml-3 mt-0"
              >
                <v-radio
                  :value="0"
                  label="Feet and Inches (5' 11&quot;)"
                  color="black"
                ></v-radio>
                <v-radio
                  :value="1"
                  label='Total Inches (142")'
                  color="black"
                ></v-radio>
              </v-radio-group>
            </v-fade-transition>
            <v-radio :value="3" label="Centimeters" color="black"></v-radio>
            <v-fade-transition>
              <v-radio-group
                v-if="form.isUserOption == 3"
                v-model="form.targetHeightUnit"
                dense
                hide-details
                class="mb-4 ml-3 mt-0"
              >
                <v-radio
                  :value="0"
                  label="Meters (1.8)"
                  color="black"
                ></v-radio>
                <v-radio
                  :value="1"
                  label="Centimeters (180)"
                  color="black"
                ></v-radio>
              </v-radio-group>
            </v-fade-transition>
          </v-radio-group>
        </v-form>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn depressed @click="resetForm"> Cancel </v-btn>
          <v-btn
            color="primary"
            @click="editing ? saveManufacturer() : createManufacturer()"
            :loading="savingManufacturer"
          >
            Save
          </v-btn>
        </v-card-actions>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
import { formInputRules } from "@/utils/utils";
const defaultForm = Object.freeze({
  name: "",
  image: null,
  isGlobal: true,
  storeId: [],
  isUserOption: 1,
  targetHeightUnit: 0,
});
export default {
  props: {
    activator: String,
    emails: {
      type: Array,
      default: () => [],
    },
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
      savingManufacturer: false,
      emailArray: [],
      fixedMail: "",
      manufName: "",
    };
  },
  async created() {
    if (this.$auth.isGlobalAdmin) {
      const vm = this;
      try {
        const resp = await vm.$http.get("/stores");
        this.stores = resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    }
  },
  methods: {
    open(edittingManu: any) {
      this.editing = true;
      this.dialog = true;
      if (this.emails && this.emails.length) {
        this.fixedMail = this.emails[0].email;
      }
      this.form = edittingManu;
      if (this.selectedStores.length) {
        let ids = [];
        this.selectedStores.forEach((el: { store: { id: any } }) => {
          ids.push(el.store.id);
        });
        this.form.storeId = ids;
      }
      this.manufName = this.form.name;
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
      this.savingManufacturer = false;
      this.editing = false;
      this.dialog = false;
      this.fixedMail = "";
      this.emailArray = [];
      this.$refs.form.reset();
      this.$nextTick(() => {
        this.form = Object.assign({}, defaultForm);
      });
    },
    async createManufacturer() {
      const vm = this;
      if (vm.$refs.form.validate()) {
        vm.savingManufacturer = true;

        // //If global switch is false but no store selected so byDefault make switch true
        if (vm.form.storeId && !vm.form.storeId.length) {
          vm.form.isGlobal = true;
        }
        const formData = {
          name: vm.form.name,
          storeId: null,
          isGlobal: vm.form.isGlobal,
          isUserOption: vm.form.isUserOption,
          targetHeightUnit: vm.form.targetHeightUnit,
        };
        if (this.fixedMail) {
          formData["email"] = this.fixedMail;
        }
        if (!this.form.isGlobal) {
          formData["manuStoresIds"] = this.form.storeId;
        }
        try {
          const resp = await vm.$http.post("/manufacturers", formData);
          const obj = {
            message: "Manufacturer created!",
            color: "success",
          };
          vm.$root.openSnackbar(obj);
          vm.$refs.form.resetValidation();
          this.form = Object.assign({}, defaultForm);
          this.$emit("newManufacturerCreated", resp.data);
          vm.dialog = false;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: "error",
          };
          vm.$root.openSnackbar(obj);
        }

        vm.savingManufacturer = false;
      }
    },
    async saveManufacturer() {
      const vm = this;
      if (vm.$refs.form.validate()) {
        vm.savingManufacturer = true;
        try {
          if (this.fixedMail) {
            this.emailArray[0] = this.fixedMail;
          } else {
            this.emailArray = [];
          }
          let formData: {
            [x: string]: any;
            manuId?: any;
            storeId?: null;
            //            ActiveStatus?: any;
            email?: any;
            name?: any;
          };

          if (this.manufName !== this.form.name) {
            formData = {
              manuId: vm.form.id,
              storeId: null,
              //              ActiveStatus: vm.form.ActiveStatus,
              email: this.emailArray,
              name: this.form.name,
            };
          } else {
            formData = {
              manuId: vm.form.id,
              storeId: null,
              //              ActiveStatus: vm.form.ActiveStatus,
              email: this.emailArray,
            };
          }
          if (!this.form.isGlobal) {
            formData["manuStoresIds"] = this.form.storeId;
          }
          formData["isUserOption"] = this.form.isUserOption;
          formData["targetHeightUnit"] = this.form.targetHeightUnit;
          const resp = await vm.$http.put(`/manufacturers/email`, formData);

          vm.$refs.form.resetValidation();
          vm.form = Object.assign({}, defaultForm);
          vm.$emit("manufacturerUpdated", resp.data);
          vm.editing = false;
          vm.dialog = false;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: "error",
          };
          vm.$root.openSnackbar(obj);
        }
        vm.savingManufacturer = false;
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
            : "Store required";
        },
      };
    },
  },
};
</script>
<style scoped lang="scss"></style>
