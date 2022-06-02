<template>
  <v-dialog v-model="isOpen" persistent :activator="activator" max-width="500">
    <v-card>
      <v-card-title class="title pb-6">Add Mutliple Clients</v-card-title>
      <v-card-text>
        <v-row v-for="(client, index) in clientsList" :key="index" class="mr-7">
          <v-col class="col-12 col-md-6 col-sm-6 col-xs-12 py-0">
            <v-form ref="client" autocomplete="off">
              <v-text-field
                class="mt-0 pt-0"
                autofocus
                label="First Name"
                v-model="client.firstName"
                @keydown.enter.prevent
              ></v-text-field>
            </v-form>
          </v-col>
          <v-col class="col-12 col-md-6 col-sm-6 col-xs-12 py-0">
            <v-form ref="client" autocomplete="off">
              <v-text-field
                class="mt-0 pt-0"
                label="Last Name"
                v-model="client.lastName"
                required
                :rules="[rules.required]"
                @keydown.enter.prevent
              ></v-text-field>
            </v-form>
          </v-col>
        </v-row>
        <!-- Template -->
        <v-row class="mr-7">
          <v-col class="col-12 col-md-6 col-sm-6 col-xs-12 py-0">
            <v-form ref="client" autocomplete="off">
              <v-text-field
                class="mt-0 pt-0"
                label="First Name"
                @keydown.enter.prevent
              ></v-text-field>
            </v-form>
          </v-col>
          <v-col class="col-12 col-md-6 col-sm-6 col-xs-12 py-0">
            <v-form ref="client" autocomplete="off">
              <v-text-field
                class="mt-0 pt-0"
                label="Last Name"
                required
                @keydown.enter.prevent
              ></v-text-field>
            </v-form>
          </v-col>
          <div style="position: absolute; right: 28px; margin-top: 4px">
            <v-btn icon small>
              <v-icon color="error" size="16">mdi-trash-can-outline</v-icon>
            </v-btn>
          </div>
        </v-row>
        <!-- Template -->
        <v-row class="mr-7">
          <v-col class="col-12 col-md-6 col-sm-6 col-xs-12 py-0">
            <v-form ref="client" autocomplete="off">
              <v-text-field
                class="mt-0 pt-0"
                label="First Name"
                @keydown.enter.prevent
              ></v-text-field>
            </v-form>
          </v-col>
          <v-col class="col-12 col-md-6 col-sm-6 col-xs-12 py-0">
            <v-form ref="client" autocomplete="off">
              <v-text-field
                class="mt-0 pt-0"
                label="Last Name"
                required
                @keydown.enter.prevent
              ></v-text-field>
            </v-form>
          </v-col>
          <div style="position: absolute; right: 28px; margin-top: 4px">
            <v-btn icon small>
              <v-icon color="error" size="16">mdi-trash-can-outline</v-icon>
            </v-btn>
          </div>
        </v-row>
        <!-- Add More Button -->
        <v-btn depressed @click="addAnotherClient" class="primary--text mt-5">
          <v-icon size="18" left color="primary">mdi-plus</v-icon>
          Add More
        </v-btn>
      </v-card-text>
      <ModalButtons
        @cancel="cancel()"
        @save="saveOption"
        :saveText="'Save Clients'"
      />
    </v-card>
  </v-dialog>
</template>

<script>
import { formInputRules } from "@/utils/utils";
import ModalButtons from "@/components/utility/ModalButtons.vue";
export default {
  components: {
    ModalButtons,
  },
  props: {
    activator: String,
    storeId: Number,
  },
  data() {
    return {
      isOpen: false,
      saving: false,
      clientsList: [{ firstName: "", lastName: "" }],
      rules: formInputRules,
    };
  },
  methods: {
    open() {
      this.isOpen = true;
    },
    cancel() {
      this.isOpen = false;
      this.clientsList = [{ firstName: "", lastName: "" }];
      this.$refs.client[0].reset();
      this.$refs.client[1].reset();
    },
    addAnotherClient() {
      let disableButton = false;
      for (let i = 0; i < this.clientsList.length; i++) {
        if (!(this.clientsList[i].firstName && this.clientsList[i].lastName)) {
          disableButton = true;
        }
      }
      if (!disableButton) {
        this.clientsList.push({ firstName: "", lastName: "" });
      }
    },
    async saveOption() {
      let disableButton = false;
      for (let i = 0; i < this.clientsList.length; i++) {
        if (!(this.clientsList[i].firstName && this.clientsList[i].lastName)) {
          disableButton = true;
        }
      }
      if (!disableButton) {
        this.saving = true;
        for await (let element of this.clientsList) {
          let defaultForm = {
            id: null,
            firstName: element.firstName,
            middleName: null,
            lastName: element.lastName,
            title: null,
            company: null,
            address: null,
            city: null,
            state: null,
            zip: null,
            phonePrimary: null,
            phonePrimaryType: null,
            phoneSecondary: null,
            phoneSecondaryType: null,
            websiteUrl: null,
            linkedinUrl: null,
            dob: null,
            streetl1: null,
            streetl2: null,
            email: null,
            notes: null,
            storeId: this.storeId,
          };
          await this.saveClient(defaultForm);
        }
        const obj = {
          message: "Clients saved",
          color: "info",
        };
        this.$root.openSnackbar(obj);
        this.saving = false;
        this.$emit("reloadCustomers");
        this.cancel();
      }
    },
    async saveClient(clientData) {
      const vm = this;
      const options = {
        headers: {
          "Content-Type": "application/json",
        },
      };
      try {
        const resp = await vm.$http.post("/customers", clientData, options);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
  },
};
</script>
<style scoped lang="scss"></style>
