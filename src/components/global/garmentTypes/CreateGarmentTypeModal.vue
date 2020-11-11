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
              <v-select
                class="text-capitalize"
                label="Garment type"
                :rules="[rules.required]"
                :items="form.gTypeItems"
                v-model="form.gType"
                @change="form.selected = []"
                required
              >
              </v-select>
            </v-col>
          </v-row>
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
          <!-- <v-row>
            <v-col>
              <v-file-input
                ref="img"
                accept="image/*"
                label="Image"
                v-model="form.image"
              ></v-file-input>
            </v-col>
          </v-row> -->
          <v-row v-if="form.gType === 'composite'">
            <v-col cols="12" class="py-0">
              <v-select
                v-model="form.selected"
                :items="items"
                attach
                label="Garment"
                multiple
                :rules="[rules.required]"
                required
                @input="limiter"
                :menu-props="{ top: true, offsetY: true }"
                item-text="name"
                item-value="id"
              >
                <template slot="selection" slot-scope="{ item }">
                  <v-chip>
                    {{ item.name }}
                  </v-chip>
                </template>
              </v-select>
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
import { formInputRules } from "@/utils/utils";

export default {
  props: {
    activator: String,
    garmentTypes: {
      type: Array,
      default: () => []
    }
  },
  data() {
    const defaultForm = Object.freeze({
      name: "",
      image: null,
      gType: "single",
      gTypeItems: ["single", "composite"],
      selected: []
    });
    return {
      dialog: false,
      valid: true,
      form: Object.assign({}, defaultForm),
      rules: formInputRules,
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
      if (vm.$refs.form.validate()) {
        vm.creatingGarmentType = true;
        const options = {
          headers: {
            "Content-Type": "multipart/form-data"
          }
        };
        var formData = new FormData();
        formData.append("name", vm.form.name);
        // formData.append("image", vm.form.image);
        var endpoint = "/garment-types";
        if (vm.form.gType === "composite") {
          if (vm.form.selected.length >= 2 && vm.form.selected.length <= 3) {
            for (var i = 0; i < vm.form.selected.length; i++) {
              formData.append("garmentTypeId[]", vm.form.selected[i]);
            }
            endpoint = "/garment-types/composite";
          } else {
            const obj = {
              message: "minimum two and maximum three should be selected",
              color: "blue"
            };
            this.$root.openSnackbar(obj);
            vm.creatingGarmentType = false;
            return;
          }
        }
        try {
          const resp = await vm.$http.post(`${endpoint}`, formData, options);
          const obj = {
            message: "Garment type created!",
            color: "success"
          };
          vm.$root.openSnackbar(obj);

          vm.$refs.form.reset();
          vm.dialog = false;
          vm.$emit("gtCreated", resp.data);
        } catch (error) {
          const { message } = error.response.data || { message: null };
          const obj = {
            message: message
              ? message
              : `${error.response.status}: ${error.response.statusText}`,
            color: "error"
          };
          vm.$root.openSnackbar(obj);
        }
        vm.creatingGarmentType = false;
      }
    },
    limiter(e) {
      if (e.length > 3) {
        const obj = {
          message: "minimum two and maximum three should be selected",
          color: "blue"
        };
        this.$root.openSnackbar(obj);
        e.pop();
      }
    }
  },
  computed: {
    items() {
      // return this.garmentTypes.filter(el => el.name).map(el => el.name)
      return this.garmentTypes.filter(el => el.name);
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
