<template>
  <v-row justify="center">
    <v-dialog v-model="dialog" persistent max-width="800px" scrollable>
      <v-card>
        <v-card-title class="primary-card-title">
          <span class="headline"
            >{{ editing ? "Editing" : "New" }} Customer</span
          >
        </v-card-title>
        <v-card-text>
          <v-form ref="form" v-model="valid" lazy-validation>
            <v-container>
              <v-row>
                <v-col cols="12" sm="5" md="5">
                  <v-text-field
                    dense
                    v-model="form.firstName"
                    label="First Name*"
                    :rules="[rules.required]"
                  ></v-text-field>
                </v-col>
                <v-col cols="12" sm="2" md="2">
                  <v-text-field
                    dense
                    v-model="form.middleName"
                    label="Middle Initial"
                  ></v-text-field>
                </v-col>
                <v-col cols="12" sm="5" md="5">
                  <v-text-field
                    dense
                    v-model="form.lastName"
                    label="Last Name*"
                    :rules="[rules.required]"
                  ></v-text-field>
                </v-col>
                <v-col cols="12" md="4">
                  <v-text-field
                    dense
                    label="Email"
                    v-model="form.email"
                    :rules="[rules.email]"
                  ></v-text-field>
                </v-col>
                <v-col cols="12" md="4">
                  <v-text-field
                    dense
                    label="Primary Phone*"
                    v-model="form.phonePrimary"
                    :rules="[rules.required, rules.phone]"
                  ></v-text-field>
                </v-col>
                <v-col cols="12" md="4">
                  <v-text-field
                    dense
                    label="Secondary Phone"
                    v-model="form.phoneSecondary"
                    :rules="[rules.phone]"
                  ></v-text-field>
                </v-col>
                <!-- <v-col cols="12">
                <v-text-field label="Password" type="password" required></v-text-field>
              </v-col> -->
                <!-- <v-col cols="12" sm="6">
                <v-select
                  :items="['0-17', '18-29', '30-54', '54+']"
                  label="Age*"
                  required
                ></v-select>
              </v-col> -->

                <v-col cols="12">
                  <v-text-field
                    dense
                    label="Address"
                    v-model="form.address"
                  ></v-text-field>
                </v-col>
                <v-col cols="12" md="6">
                  <v-text-field
                    dense
                    label="City"
                    v-model="form.city"
                  ></v-text-field>
                </v-col>
                <v-col cols="6" sm="3">
                  <v-select
                    dense
                    :items="states"
                    label="State"
                    v-model="form.state"
                  ></v-select>
                </v-col>
                <v-col cols="6" md="3">
                  <v-text-field
                    dense
                    label="ZIP"
                    v-model="form.zip"
                    :rules="[rules.zip]"
                  ></v-text-field>
                </v-col>

                <v-col cols="12">
                  <v-textarea
                    dense
                    label="Notes"
                    v-model="form.notes"
                    auto-grow
                    row-height="4px"
                  ></v-textarea>
                </v-col>
              </v-row>
            </v-container>
            <small>*indicates required field</small>
          </v-form>
        </v-card-text>
        <modal-buttons
          @cancel="dialog = false"
          @save="saveCustomer"
          :saveText="editing ? 'Save' : 'Create'"
          :loading="saving"
        />
      </v-card>
    </v-dialog>
  </v-row>
</template>

<script>
import { mapGetters } from "vuex";

import ModalButtons from "@/components/utility/ModalButtons.vue";
import { formInputRules, stateAbbrs } from "../../utils/utils";

const defaultForm = Object.freeze({
  id: null,
  firstName: null,
  middleName: null,
  lastName: null,
  address: null,
  city: null,
  state: null,
  zip: null,
  phonePrimary: null,
  phoneSecondary: null,
  email: null,
  notes: null,
  storeId: null
});
export default {
  components: {
    ModalButtons
  },
  data: () => ({
    dialog: false,
    rules: formInputRules,
    states: stateAbbrs,
    editing: false,
    valid: true,
    form: Object.assign({}, defaultForm),
    saving: false
  }),
  computed: {
    ...mapGetters(["storeId"])
  },
  methods: {
    open(cust = null) {
      const vm = this;
      if (cust) {
        vm.editing = true;
        vm.form = cust;
      }
      this.dialog = true;
    },
    resetForm() {
      this.dialog = false;
      this.$refs.form.reset();
    },

    async saveCustomer() {
      const vm = this;
      // this.snackbar = true
      if (vm.$refs.form.validate()) {
        vm.saving = true;
        const options = {
          headers: {
            "Content-Type": "application/json"
          }
        };
        vm.form.storeId = vm.storeId;
        try {
          if (vm.editing) {
            const resp = await vm.$http.put(
              "/customers/" + vm.form.id,
              vm.form,
              options
            );
            if (resp.status === 200) {
              const obj = {
                message: "Customer saved",
                color: "success"
              };
              vm.$root.openSnackbar(obj);
              vm.$refs.form.reset();
              vm.isOpen = false;
              vm.$emit("customerSaved", resp.data);
            }
            // wont ever happen ?
            else {
              const obj = {
                message: resp.statusText,
                color: "error"
              };
              vm.$root.openSnackbar(obj);
            }
          } else {
            const resp = await vm.$http.post("/customers", vm.form, options);
            if (resp.status === 201) {
              const obj = {
                message: "Customer created!",
                color: "success"
              };
              vm.$root.openSnackbar(obj);
              vm.$refs.form.reset();
              vm.isOpen = false;
              vm.$emit("customerCreated", resp.data);
            }
            // wont ever happen ?
            else {
              const obj = {
                message: resp.statusText,
                color: "error"
              };
              vm.$root.openSnackbar(obj);
            }
          }
        } catch (err) {
          const obj = {
            message: err,
            color: "error"
          };
          vm.$root.openSnackbar(obj);
        }
        vm.saving = false;
        vm.dialog = fale;
      }
    }
  }
};
</script>

<style lang="scss">
.primary-card-title {
  background-color: var(--v-primary-base);
  color: white;
}
</style>
