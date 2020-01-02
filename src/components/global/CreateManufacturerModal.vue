<template>
  <v-dialog
    v-model="dialog"
    persistent
    :activator="activator"
    content-class="modal"
  >
    <v-card>
      <v-card-title class="headline">New Manufacturer</v-card-title>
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
          </v-row>
          <v-row>
            <v-col>
              <v-file-input
                ref="img"
                accept="image/*"
                label="Image"
                :rules="[rules.imgRequired]"
                v-model="form.image"
              ></v-file-input>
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
            @click="createManufacturer"
            :disabled="creatingManufacturer"
            :class="{
              'w-20': $vuetify.breakpoint.mdAndUp,
              'w-30': $vuetify.breakpoint.smAndDown
            }"
          >
            <template v-if="!creatingManufacturer">
              Submit
            </template>
            <v-progress-circular
              v-if="creatingManufacturer"
              indeterminate
              color="primary"
              size="20"
            ></v-progress-circular>
          </v-btn>
        </v-card-actions>
      </v-card-text>
      <v-snackbar v-model="snackbar" :timeout="timeout" :color="snackbarColor">
        {{ createStatus }}
      </v-snackbar>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
export default {
  props: {
    activator: String
  },
  data() {
    const defaultForm = Object.freeze({
      name: "",
      image: null
    });
    return {
      dialog: false,

      valid: true,
      form: Object.assign({}, defaultForm),
      rules: {
        required: val => (val || "").length > 0 || "This field is required",
        imgRequired: val => Boolean(val && val.name) || "Image required"
      },
      creatingManufacturer: false,
      snackbar: false,
      snackbarColor: null,
      timeout: 4000,
      createStatus: ""
    };
  },
  methods: {
    open() {
      this.dialog = true;
    },
    resetForm() {
      this.dialog = false;
      this.$refs.form.reset();
    },
    async createManufacturer() {
      const vm = this;
      if (vm.$refs.form.validate()) {
        vm.creatingManufacturer = true;
        const options = {
          headers: {
            "Content-Type": "multipart/form-data"
          }
        };
        try {
          const formData = new FormData();
          formData.append("name", vm.form.name);
          formData.append("image", vm.form.image);
          const resp = await vm.$http.post("/manufacturers", formData, options);

          if (resp.status === 201) {
            vm.snackbarColor = vm.$vuetify.theme.themes.light.success;
            vm.createStatus = "Manufacturer created";
            vm.$refs.form.reset();
            this.$emit("newManufacturerCreated", resp.data);
          }
          // wont ever happen ?
          else {
            vm.snackbarColor = vm.$vuetify.theme.themes.light.error;
            vm.createStatus = resp.statusText;
          }
        } catch (err) {
          vm.snackbarColor = vm.$vuetify.theme.themes.light.error;
          vm.createStatus = err;
        }

        vm.snackbar = true;
        vm.creatingManufacturer = false;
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
