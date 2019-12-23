<template>
  <v-container>
    <v-row>
      <v-col>
        <v-btn id="create-store-button">Create Store</v-btn>
      </v-col>
      <v-row justify="center">
        <v-dialog
          v-model="dialog"
          persistent
          activator="#create-store-button"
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
                <v-btn color="error" @click="resetForm">Cancel</v-btn>
                <v-btn
                  color="success"
                  class="float-right mr-6 w-25"
                  @click="createStore"
                  :disabled="sendingEmail"
                >
                  <template v-if="!sendingEmail">
                    Submit
                  </template>
                  <v-progress-circular
                    v-if="sendingEmail"
                    indeterminate
                    color="primary"
                    size="20"
                  ></v-progress-circular>
                </v-btn>
              </v-card-actions>
            </v-card-text>
          </v-card>
        </v-dialog>
      </v-row>
    </v-row>
  </v-container>
</template>

<script lang="ts">
export default {
  data() {
    const defaultForm = Object.freeze({
      name: "",
      // email: "",
      address: "",
      state: "",
      zip: ""
    });
    return {
      dialog: false,

      valid: true,
      form: Object.assign({}, defaultForm),
      rules: {
        required: val => (val || "").length > 0 || "This field is required"
        // phone: value => {
        //   const pattern = /^\D?(\d{3})\D?\D?(\d{3})\D?(\d{4})$/;
        //   return pattern.test(value) || "Invalid phone number";
        // },
        // email: value => {
        //   if (value === "" || !value) return true;
        //   const pattern = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
        //   return pattern.test(value) || "Invalid e-mail.";
        // }
      },
      // sendingEmail: false,
      // snackbar: false,
      // snackbarColor: null,
      // timeout: 3000,
      // emailStatus: "",

      states: [
        "AL",
        "AK",
        "AS",
        "AZ",
        "AR",
        "CA",
        "CO",
        "CT",
        "DE",
        "DC",
        "FM",
        "FL",
        "GA",
        "GU",
        "HI",
        "ID",
        "IL",
        "IN",
        "IA",
        "KS",
        "KY",
        "LA",
        "ME",
        "MH",
        "MD",
        "MA",
        "MI",
        "MN",
        "MS",
        "MO",
        "MT",
        "NE",
        "NV",
        "NH",
        "NJ",
        "NM",
        "NY",
        "NC",
        "ND",
        "MP",
        "OH",
        "OK",
        "OR",
        "PW",
        "PA",
        "PR",
        "RI",
        "SC",
        "SD",
        "TN",
        "TX",
        "UT",
        "VT",
        "VI",
        "VA",
        "WA",
        "WV",
        "WI",
        "WY"
      ]
    };
  },
  methods: {
    resetForm() {
      this.dialog = false;
      this.$refs.form.reset();
    },
    createStore() {
      const vm = this;
      // this.snackbar = true
      if (vm.$refs.form.validate()) {
        // vm.sendingEmail = true;
        // fetch(
        //   "https://emailer-dhzqfnfuxa-uc.a.run.app/sendemail?key=AIzaSyC0ENkeGbg_1QeFtYZwI0cMtTiyoXK3OOU",
        //   {
        //     method: "POST",
        //     headers: { "Content-Type": "application/json" },
        //     body: JSON.stringify(formData)
        //   }
        // )
        // .then(resp => {
        //   if (resp.status === 200) {
        //     vm.snackbarColor = this.$vuetify.theme.themes.light.success;
        //     vm.emailStatus = "Message sent!";
        //     vm.$refs.form.reset();
        //   } else {
        //     vm.snackbarColor = this.$vuetify.theme.themes.light.error;
        //     vm.emailStatus = "Something went wrong! Try again";
        //   }
        //   vm.snackbar = true;
        //   this.sendingEmail = false;
        // })
        // .catch(err => {
        //   vm.snackbarColor = this.$vuetify.theme.themes.light.error;
        //   vm.emailStatus = "Something went wrong! Try again";
        //   vm.snackbar = true;
        //   this.sendingEmail = false;
        // });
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

<style scoped lang="scss"></style>
