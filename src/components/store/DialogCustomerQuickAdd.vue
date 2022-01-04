<template>
  <v-dialog v-model="isOpen" persistent :activator="activator" max-width="500">
    <v-card>
      <v-card-title class="title pb-6">Quick Add Clients</v-card-title>
      <v-card-text>
        <v-row v-for="(client, index) in clientsList" :key="index">
          <v-col class="col-12 col-md-6 col-sm-6 col-xs-12 py-0">
            <form autocomplete="off">
              <v-text-field
                class="mt-0 pt-0"
                autofocus
                required
                label="First Name"
                v-model="client.firstName"
              ></v-text-field>
            </form>
          </v-col>
          <v-col class="col-12 col-md-6 col-sm-6 col-xs-12 py-0">
            <form autocomplete="off">
              <v-text-field
                class="mt-0 pt-0"
                label="Last Name"
                v-model="client.lastName"
                required
              ></v-text-field>
            </form>
          </v-col>
        </v-row>

        <!-- Add More Button -->
        <v-btn depressed @click="addAnotherClient" class="primary--text mt-2">
          <v-icon size="18" left color="primary">mdi-plus</v-icon>
          Add Another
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

<script lang="ts">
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
    };
  },
  methods: {
    open() {
      this.isOpen = true;
    },
    cancel() {
      this.isOpen = false;
      this.clientsList = [{ firstName: "", lastName: "" }];
    },
    addAnotherClient() {
      this.clientsList.push({ firstName: "", lastName: "" });
    },
    saveOption() {
      this.clientsList.forEach((element) => {
        let defaultForm = {
          id: null,
          firstName: null,
          middleName: null,
          lastName: null,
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
        defaultForm.firstName = element.firstName;
        defaultForm.lastName = element.lastName;

        this.saveClient(defaultForm);
      });
    },
    async saveClient(clientData) {
      const vm = this;
      vm.saving = true;
      const options = {
        headers: {
          "Content-Type": "application/json",
        },
      };
      try {
        const resp = await vm.$http.post("/customers", clientData, options);
        const obj = {
          message: "Client added",
          color: "info",
        };
        vm.$root.openSnackbar(obj);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
      vm.saving = false;
    },
  },
};
</script>
<style scoped lang="scss"></style>
