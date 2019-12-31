<template>
  <v-dialog
    v-model="dialog"
    persistent
    :activator="activator"
    content-class="modal"
  >
    <v-card>
      <v-card-title class="headline">New Garment Type</v-card-title>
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
                v-model="form.field"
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
            @click="createGarmentType"
            :disabled="creatingGarmentType"
            :class="{
              'w-20': $vuetify.breakpoint.mdAndUp,
              'w-30': $vuetify.breakpoint.smAndDown
            }"
          >
            <template v-if="!creatingGarmentType">
              Submit
            </template>
            <v-progress-circular
              v-if="creatingGarmentType"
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
      field: null
    });
    return {
      dialog: false,

      valid: true,
      form: Object.assign({}, defaultForm),
      rules: {
        required: val => (val || "").length > 0 || "This field is required"
      },
      creatingGarmentType: false,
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
    async createGarmentType() {
      const vm = this;
      // this.snackbar = true
      if (vm.$refs.form.validate()) {
        vm.creatingGarmentType = true;
        const options = {
          headers: {
            "Content-Type": "multipart/form-data"
          }
        };
        try {
          const formData = new FormData();
          formData.append("name", this.form.name);
          formData.append("image", this.$refs.img.value);
          const resp = await vm.$http.post(
            "/global/garmenttypes",
            formData,
            options
          );

          if (resp.status === 201) {
            vm.snackbarColor = this.$vuetify.theme.themes.light.success;
            vm.createStatus = "Garment type created";
            vm.$refs.form.reset();
          }
          // wont ever happen ?
          else {
            vm.snackbarColor = this.$vuetify.theme.themes.light.error;
            vm.createStatus = resp.statusText;
          }
        } catch (err) {
          vm.snackbarColor = this.$vuetify.theme.themes.light.error;
          vm.createStatus = err;
        }

        vm.snackbar = true;
        vm.creatingGarmentType = false;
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
