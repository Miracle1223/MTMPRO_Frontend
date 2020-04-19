<template>
  <v-dialog
    v-model="isOpen"
    persistent
    :activator="activator"
    content-class="modal"
  >
    <v-card>
      <v-card-title class="headline">New Store</v-card-title>
      <v-card-text>
        <v-form ref="form" v-model="valid" lazy-validation>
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
                :rules="[rules.required]"
                v-model="form.address"
                required
              ></v-text-field>
            </v-col>
            <v-col cols="12" md="8" class="py-0">
              <v-text-field
                label="City"
                :rules="[rules.required]"
                v-model="form.city"
                required
              ></v-text-field>
            </v-col>
            <v-col cols="12" md="2" sm="6" class="py-0">
              <v-select
                :items="states"
                label="State"
                v-model="form.state"
                :rules="[rules.required]"
                required
              ></v-select>
            </v-col>
            <v-col cols="12" md="2" sm="6" class="py-0">
              <v-text-field
                label="Zip"
                :rules="[rules.required]"
                v-model="form.zip"
                required
              ></v-text-field>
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
            @click="createStore"
            :disabled="creatingStore"
            :class="{
              'w-20': $vuetify.breakpoint.mdAndUp,
              'w-30': $vuetify.breakpoint.smAndDown
            }"
          >
            <template v-if="!creatingStore">
              Submit
            </template>
            <v-progress-circular
              v-if="creatingStore"
              indeterminate
              color="primary"
              size="20"
            ></v-progress-circular>
          </v-btn>
        </v-card-actions>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
import { formInputRules, stateAbbrs } from "@/utils/utils";
export default {
  props: {
    activator: String
  },
  data() {
    const defaultForm = Object.freeze({
      name: "",
      // email: "",
      address: "",
      state: "",
      zip: ""
    });
    return {
      isOpen: false,

      valid: true,
      form: Object.assign({}, defaultForm),
      rules: formInputRules,
      creatingStore: false,
      snackbar: false,
      snackbarColor: null,
      timeout: 4000,
      createStatus: "",

      states: stateAbbrs
    };
  },
  methods: {
    open() {
      this.isOpen = true;
    },
    resetForm() {
      this.isOpen = false;
      this.$refs.form.reset();
    },
    async createStore() {
      const vm = this;
      // this.snackbar = true
      if (vm.$refs.form.validate()) {
        vm.creatingStore = true;
        const options = {
          headers: {
            "Content-Type": "application/json"
          }
        };
        try {
          const resp = await vm.$http.post("/stores", vm.form, options);
          if (resp.status === 201) {
            const obj = {
              message: "Store created!",
              color: "success"
            };
            vm.$root.openSnackbar(obj);
            vm.$refs.form.reset();
            vm.isOpen = false;
            vm.$emit("storeCreated", resp.data);
          }
          // wont ever happen ?
          else {
            const obj = {
              message: resp.statusText,
              color: "error"
            };
            vm.$root.openSnackbar(obj);
          }
        } catch (err) {
          const obj = {
            message: err,
            color: "error"
          };
          vm.$root.openSnackbar(obj);
        }
        vm.creatingStore = false;
      }
    }
  }
};
</script>
<style lang="scss">
.modal {
  width: 50% !important;
  @media screen and (max-width: 600px) {
    width: 90% !important;
  }
  @media screen and (min-width: 1904px) {
    width: 30% !important;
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
