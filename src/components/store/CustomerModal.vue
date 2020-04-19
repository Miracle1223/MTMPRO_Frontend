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
        </v-card-text>
        <modal-buttons
          @cancel="dialog = false"
          @save="dialog = false"
          :saveText="editing ? 'Save' : 'Create'"
        />
      </v-card>
    </v-dialog>
  </v-row>
</template>

<script>
import ModalButtons from "@/components/utility/ModalButtons.vue";
import { formInputRules, stateAbbrs } from "../../utils/utils";

const defaultForm = Object.freeze({
  firstName: "",
  middleName: "",
  lastName: "",
  address: "",
  city: "",
  state: "",
  zip: "",
  phonePrimary: "",
  phoneSecondary: "",
  email: "",
  notes: "",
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
    form: defaultForm
  }),
  methods: {
    open(cust = null) {
      const vm = this;
      if (cust) {
        vm.editing = true;
        vm.form = cust;
      }
      this.dialog = true;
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
