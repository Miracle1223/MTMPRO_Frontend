<template>
  <v-dialog
    v-model="dialog"
    persistent
    :activator="activator"
    content-class="modal"
  >
    <v-card>
      <v-card-title class="headline">New Garment Form</v-card-title>
      <v-card-text>
        content
      </v-card-text>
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
          <template>
            Submit
          </template>
        </v-btn>
      </v-card-actions>

      <v-snackbar v-model="snackbar" :timeout="timeout" :color="snackbarColor">
        {{ createStatus }}
      </v-snackbar>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
import { mapActions, mapGetters } from "vuex";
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
      creatingGarmentType: false,
      snackbar: false,
      snackbarColor: null,
      timeout: 4000,
      createStatus: ""
    };
  },
  computed: {
    ...mapGetters(["storeId"])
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
      if (vm.$refs.form.validate()) {
        vm.creatingGarmentType = true;
        const options = {
          headers: {
            "Content-Type": "multipart/form-data"
          }
        };
        try {
          const formData = new FormData();
          formData.append("name", vm.form.name);
          formData.append("image", vm.form.image);
          const resp = await vm.$http.post("/garment-types", formData, options);

          if (resp.status === 201) {
            const obj = {
              message: "Store created!",
              color: "success"
            };
            vm.$root.openSnackbar(obj);
            vm.$refs.form.reset();
          }
          // wont ever happen ?
          else {
            const obj = {
              message: resp.statusText,
              color: "error"
            };
          }
        } catch (err) {
          const obj = {
            message: err,
            color: "error"
          };
        }

        vm.snackbar = true;
        vm.creatingGarmentType = false;
      }
    }
  },
  watch: {
    dialog: {
      async handler(open) {
        const vm = this;
        if (open) {
          vm.loading = true;
          const gtResp = await this.$http.get(`/garment-types`);
          console.log("garmenttypes", gtResp.data);
          if (gtResp.status === 200) {
            vm.garmentTypes = gtResp.data;
          }
          const manuResp = await this.$http.get(
            `/manufacturers/new-form-manufacturers?storeId=${this.storeId}`
          );
          console.log("manufacturers", manuResp.data);
          if (manuResp.status === 200) {
            vm.manufacturers = manuResp.data;
          }
          vm.loading = false;
        }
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
