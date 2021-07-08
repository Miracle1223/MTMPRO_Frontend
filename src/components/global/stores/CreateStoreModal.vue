<template>
  <v-dialog v-model="isOpen" persistent :activator="activator" max-width="500">
    <v-card>
      <v-card-title class="headline"
        >{{ editing ? "Edit" : "New" }} Store</v-card-title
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
            <!-- <v-col cols="12" md="4" class='py-0'>
                <v-text-field
                label="Email"
                :rules="[rules.required, rules.email]"
                v-model="form.email"
                ></v-text-field>
            </v-col> -->
            <v-col cols="12" class="py-0">
              <v-text-field
                label="Address "
                v-model="form.address"
              ></v-text-field>
            </v-col>
            <v-col cols="12" md="8" class="py-0">
              <v-text-field
                label="City"
                v-model="form.city"
                :disabled="editing"
              ></v-text-field>
            </v-col>
            <v-col cols="12" md="2" sm="6" class="py-0">
              <v-select
                :items="states"
                label="State"
                v-model="form.state"
                :disabled="editing"
              ></v-select>
            </v-col>
            <v-col cols="12" md="2" sm="6" class="py-0">
              <v-text-field
                label="Zip"
                :rules="[rules.required]"
                v-model="form.zip"
                :disabled="editing"
              ></v-text-field>
            </v-col>
            <v-col cols="12" md="12" sm="12" class="py-0">
              <v-text-field
                clearable
                label="Trial Expiration Date"
              ></v-text-field>
            </v-col>
          </v-row>
        </v-form>
      </v-card-text>
      <ModalButtons
        @cancel="resetForm"
        @save="editing ? saveStore() : createStore()"
        :saveText="editing ? 'Save' : 'Add Store'"
        :loading="crudStore"
      />
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
import ModalButtons from "@/components/utility/ModalButtons.vue";
import { formInputRules, stateAbbrs } from "@/utils/utils";
export default {
  components: {
    ModalButtons
  },
  props: {
    activator: String
  },
  data() {
    const defaultForm = Object.freeze({
      name: "",
      address: "",
      state: "",
      zip: ""
    });
    return {
      isOpen: false,
      editing: false,
      valid: true,
      form: Object.assign({}, defaultForm),
      rules: formInputRules,
      crudStore: false,
      snackbar: false,
      snackbarColor: null,
      timeout: 4000,
      createStatus: "",
      states: stateAbbrs
    };
  },
  methods: {
    open(editingManu) {
      if (editingManu) {
        this.editing = true;
        this.form = editingManu;
      }
      this.isOpen = true;
    },
    resetForm() {
      this.editing = false;
      this.isOpen = false;
      this.$refs.form.reset();
    },
    async createStore() {
      const vm = this;
      if (vm.$refs.form.validate()) {
        vm.crudStore = true;
        const options = {
          headers: {
            "Content-Type": "application/json"
          }
        };
        try {
          const resp = await vm.$http.post("/stores", vm.form, options);
          const obj = {
            message: "Store created",
            color: "info"
          };
          vm.$root.openSnackbar(obj);
          vm.$refs.form.reset();
          vm.isOpen = false;
          vm.$emit("storeCreated", resp.data);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: "error"
          };
          vm.$root.openSnackbar(obj);
        }
        vm.crudStore = false;
      }
    },
    async saveStore() {
      const vm = this;
      if (vm.$refs.form.validate()) {
        vm.crudStore = true;
        const options = {
          headers: {
            "Content-Type": "application/json"
          }
        };
        try {
          const formData = {
            id: vm.form.id,
            name: vm.form.name,
            address: vm.form.address,
            city: vm.form.city,
            state: vm.form.state,
            zip: vm.form.zip
          };
          const resp = await vm.$http.patch("/stores", formData, options);
          const obj = {
            message: "Store updated",
            color: "info"
          };
          vm.$root.openSnackbar(obj);
          vm.$refs.form.reset();
          vm.editing = false;
          vm.isOpen = false;
          vm.$emit("storeUpdated", resp.data);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: "error"
          };
          vm.$root.openSnackbar(obj);
        }
        vm.crudStore = false;
      }
    }
  }
};
</script>
<style scoped lang="scss"></style>
