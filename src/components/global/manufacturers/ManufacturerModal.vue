<template>
  <v-dialog v-model="dialog" persistent :activator="activator" max-width="800">
    <v-card>
      <v-card-title class="headline"
        >{{ editing ? "Edit" : "New" }} Manufacturer</v-card-title
      >
      <v-card-text>
        <v-form ref="form" autocomplete="off" v-model="valid" lazy-validation>
          <v-row>
            <v-col cols="12" class="py-0">
              <v-text-field
                label="Name"
                :rules="[rules.required]"
                v-model="form.name"
                required
              ></v-text-field>
            </v-col>

            <v-col cols="12" class="py-0">
              <v-text-field
                label="Display-Name"
                v-model="form.displayName"
              ></v-text-field>
            </v-col>

            <!-- <v-col cols='4' v-if='editing'>
              <v-img :src='form.imgUrl' contain></v-img>
            </v-col> -->

            <v-col cols="12" class="py-0">
              <template v-if="editing">
                <a :href="form.imgUrl" target="_blank">Current Photo</a>
              </template>
              <!--<v-file-input
                ref="img"
                accept="image/*"
                label="Image"
                :rules="[rules.imgRequired]"
                v-model="form.image"
              ></v-file-input>-->
              <v-file-input
                ref="img"
                accept="image/*"
                label="Image"
                v-model="form.image"
              ></v-file-input>
            </v-col>

            <v-col class="d-flex pb-0" cols="12">
              <div class="subtitle-1 mr-5">Global:</div>
              <v-switch
                class="ma-0"
                color="primary"
                inset
                v-model="form.isGlobal"
                @change="isGlobalSwitched"
                :true-value="true"
                :false-value="false"
              ></v-switch>
            </v-col>

            <v-col v-show="!form.isGlobal" class="py-0">
              <v-autocomplete
                label="Store"
                :items="stores"
                :rules="[rules.conditionallyRequired]"
                item-text="name"
                item-value="id"
                v-model="form.storeId"
              ></v-autocomplete>
            </v-col>
          </v-row>
        </v-form>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn
            color="error"
            @click="resetForm"
            :class="{
              'w-20': $vuetify.breakpoint.mdAndUp,
              'w-30': $vuetify.breakpoint.smAndDown
            }"
          >
            Cancel
          </v-btn>
          <v-btn
            color="success"
            @click="editing ? saveManufacturer() : createManufacturer()"
            :class="{
              'w-20': $vuetify.breakpoint.mdAndUp,
              'w-30': $vuetify.breakpoint.smAndDown
            }"
            :loading="savingManufacturer"
          >
            Submit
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
  displayName: "",
  image: null,
  isGlobal: true,
  storeId: null
});
export default {
  props: {
    activator: String
  },
  data() {
    return {
      dialog: false,

      valid: true,
      form: Object.assign({}, defaultForm),
      stores: null,

      editing: false,

      savingManufacturer: false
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
          message: `${error.response.status}: ${error.response.statusText}`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
      }
    }
  },
  methods: {
    open(edittingManu) {
      this.editing = true;
      this.dialog = true;
      this.form = edittingManu;
    },
    isGlobalSwitched(val: boolean) {
      if (val) {
        this.form.storeId = null;
      }
    },
    resetForm() {
      this.dialog = false;
      this.$refs.form.reset();
    },
    async createManufacturer() {
      const vm = this;
      if (vm.$refs.form.validate()) {
        vm.savingManufacturer = true;
        const options = {
          headers: {
            "Content-Type": "multipart/form-data"
          }
        };
        const formData = new FormData();
        formData.append("image", vm.form.image);
        formData.append("name", vm.form.name);
        formData.append("displayName", vm.form.displayName);
        formData.append("isGlobal", vm.form.isGlobal);
        formData.append("storeId", vm.form.storeId);
        try {
          const resp = await vm.$http.post("/manufacturers", formData, options);

          const obj = {
            message: "Manufacturer created!",
            color: "success"
          };
          vm.$root.openSnackbar(obj);
          vm.$refs.form.resetValidation();
          this.form = Object.assign({}, defaultForm);
          this.$emit("newManufacturerCreated", resp.data);
          vm.dialog = false;
        } catch (error) {
          const obj = {
            message: `${error.response.status}: ${error.response.statusText}`,
            color: "error"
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
        const options = {
          headers: {
            "Content-Type": "multipart/form-data"
          }
        };
        try {
          const formData = new FormData();
          formData.append("id", vm.form.id);
          formData.append("image", vm.form.image);
          formData.append("name", vm.form.name);
          formData.append("displayName", vm.form.displayName);
          formData.append("isGlobal", vm.form.isGlobal);
          formData.append("storeId", vm.form.storeId);
          const resp = await vm.$http.patch(
            `/manufacturers`,
            formData,
            options
          );

          vm.$refs.form.resetValidation();
          vm.form = Object.assign({}, defaultForm);
          vm.$emit("manufacturerUpdated", resp.data);
          vm.editing = false;
          vm.dialog = false;
        } catch (error) {
          const obj = {
            message: `${error.response.status}: ${error.response.statusText}`,
            color: "error"
          };
          vm.$root.openSnackbar(obj);
        }
        vm.savingManufacturer = false;
      }
    }
  },
  computed: {
    rules() {
      const vm = this;
      return {
        ...formInputRules,

        conditionallyRequired: val => {
          return vm.editing
            ? true
            : vm.form.isGlobal
            ? true
            : vm.form.storeId
            ? true
            : "Store required";
        }
      };
    }
  }
};
</script>
<style scoped lang="scss"></style>
