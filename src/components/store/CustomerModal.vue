<template>
  <v-row justify="center">
    <v-dialog v-model="isOpen" persistent max-width="800px" scrollable>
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
                <!--Name-->
                <v-col cols="12" sm="8" md="3">
                  <v-text-field
                    filled
                    v-model="form.firstName"
                    label="First Name*"
                    :rules="[rules.required]"
                  ></v-text-field>
                </v-col>
                <v-col cols="12" sm="4" md="3">
                  <v-text-field
                    filled
                    v-model="form.middleName"
                    label="Middle Name or Initial"
                  ></v-text-field>
                </v-col>
                <v-col cols="12" sm="12" md="6">
                  <v-text-field
                    filled
                    v-model="form.lastName"
                    label="Last Name*"
                    :rules="[rules.required]"
                  ></v-text-field>
                </v-col>
                <!--Company-->
                <v-col cols="12" md="6">
                  <v-text-field
                    filled
                    label="Title"
                    v-model="form.title"
                  ></v-text-field>
                </v-col>
                <v-col cols="12" md="6">
                  <v-text-field
                    filled
                    label="Company"
                    v-model="form.company"
                  ></v-text-field>
                </v-col>

                <!--Web presence-->
                <v-col cols="12" md="6">
                  <v-text-field
                    filled
                    label="Website"
                    hint="http://www.example.com"
                    v-model="form.websiteUrl"
                    :rules="[rules.website]"
                  ></v-text-field>
                </v-col>
                <v-col cols="12" md="6">
                  <v-text-field
                    filled
                    label="LinkedIn"
                    v-model="form.linkedinUrl"
                    hint="http://www.linkedin.com/in/..."
                    :rules="[rules.website]"
                  ></v-text-field>
                </v-col>

                <!--Email-->
                <v-col cols="12">
                  <v-text-field
                    filled
                    label="Email"
                    v-model="form.email"
                    :rules="[rules.email]"
                  ></v-text-field>
                </v-col>

                <!--Primary No.-->
                <v-col cols="12" md="3">
                  <v-text-field
                    filled
                    label="Primary Phone"
                    v-model="form.phonePrimary"
                    :rules="[rules.phone]"
                    @change="
                      updatePhoneType(form.phonePrimary, 'phonePrimaryType')
                    "
                  ></v-text-field>
                </v-col>
                <v-col cols="12" md="3">
                  <v-select
                    filled
                    :items="phoneType"
                    label="Type"
                    v-model="form.phonePrimaryType"
                  ></v-select>
                </v-col>
                <v-col cols="12" md="6" sm="0"></v-col>

                <!--Secondary No.-->
                <v-col cols="12" md="3">
                  <v-text-field
                    filled
                    label="Secondary Phone"
                    v-model="form.phoneSecondary"
                    :rules="[rules.phone]"
                    @change="
                      updatePhoneType(form.phoneSecondary, 'phoneSecondaryType')
                    "
                  ></v-text-field>
                </v-col>
                <v-col cols="12" md="3">
                  <v-select
                    filled
                    :items="phoneType"
                    label="Type"
                    v-model="form.phoneSecondaryType"
                  ></v-select>
                </v-col>
                <v-col cols="12" md="6" sm="0"></v-col>

                <!--Address-->
                <!-- Third address line not needed
                <v-col cols="12">
                  <v-text-field
                    filled
                    label="Address"
                    v-model="form.address"
                  ></v-text-field>
                </v-col>-->
                <v-col cols="12">
                  <v-text-field
                    filled
                    label="Address Line 1"
                    v-model="form.streetl1"
                  ></v-text-field>
                </v-col>
                <v-col cols="12">
                  <v-text-field
                    filled
                    label="Address Line 2"
                    v-model="form.streetl2"
                  ></v-text-field>
                </v-col>
                <v-col cols="12" md="6">
                  <v-text-field
                    filled
                    label="City"
                    v-model="form.city"
                  ></v-text-field>
                </v-col>
                <v-col cols="6" sm="3">
                  <v-select
                    filled
                    :items="states"
                    label="State"
                    v-model="form.state"
                  ></v-select>
                </v-col>
                <v-col cols="6" md="3">
                  <v-text-field
                    filled
                    label="ZIP"
                    v-model="form.zip"
                    :rules="[rules.zip]"
                  ></v-text-field>
                </v-col>

                <!--DOB-->
                <v-col cols="12">
                  <v-menu
                    ref="menu"
                    v-model="dobmenu"
                    :close-on-content-click="false"
                    :return-value.sync="form.dob"
                    transition="scale-transition"
                    offset-y
                    min-width="290px"
                  >
                    <template v-slot:activator="{ on }">
                      <v-text-field
                        v-model="form.dob"
                        label="Date of Birth"
                        prepend-icon="event"
                        readonly
                        v-on="on"
                      ></v-text-field>
                    </template>
                    <v-date-picker v-model="form.dob" no-title scrollable>
                      <v-spacer></v-spacer>
                      <v-btn text color="primary" @click="dobmenu = false"
                        >Cancel</v-btn
                      >
                      <v-btn
                        text
                        color="primary"
                        @click="$refs.menu.save(form.dob)"
                        >OK</v-btn
                      >
                    </v-date-picker>
                  </v-menu>
                </v-col>

                <v-col cols="12">
                  <!-- <v-textarea
                    filled
                    label="Notes"
                    v-model="form.notes"
                    auto-grow
                    row-height="4px"
                  ></v-textarea> -->
                  <v-label>Notes</v-label>
                  <tiptap-vuetify
                    v-model="form.notes"
                    :extensions="extensions"
                  />
                </v-col>
              </v-row>
            </v-container>
            <small>*indicates required field</small>
          </v-form>
        </v-card-text>
        <modal-buttons
          @cancel="editing ? (isOpen = false) : resetForm()"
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
import {
  TiptapVuetify,
  Heading,
  Bold,
  Italic,
  Strike,
  Underline,
  Code,
  Paragraph,
  BulletList,
  OrderedList,
  ListItem,
  Link,
  Blockquote,
  HardBreak,
  HorizontalRule,
  History
} from "tiptap-vuetify";

const defaultForm = Object.freeze({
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
  storeId: null
});
export default {
  components: {
    ModalButtons,
    TiptapVuetify
  },
  data: () => ({
    rules: formInputRules,
    states: stateAbbrs,
    editing: false,
    valid: true,
    form: Object.assign({}, defaultForm),
    saving: false,
    isOpen: false,
    phoneType: ["Mobile", "Work", "Home", "Other"],
    extensions: [
      History,
      Blockquote,
      Link,
      Underline,
      Strike,
      Italic,
      ListItem,
      BulletList,
      OrderedList,
      [
        Heading,
        {
          options: {
            levels: [1, 2, 3]
          }
        }
      ],
      Bold,
      Code,
      HorizontalRule,
      Paragraph,
      HardBreak
    ],
    dobmenu: false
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
      this.isOpen = true;
    },
    resetForm() {
      this.isOpen = false;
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
        if (vm.editing) {
          try {
            const resp = await vm.$http.put(
              "/customers/" + vm.form.id,
              vm.form,
              options
            );
            const obj = {
              message: "Customer saved",
              color: "success"
            };
            vm.$root.openSnackbar(obj);
            vm.$refs.form.reset();
            vm.isOpen = false;
            vm.$emit("customerSaved", resp.data);
          } catch (error) {
            const obj = {
              message: `${error.response.status}: ${error.response.statusText}`,
              color: "error"
            };
            vm.$root.openSnackbar(obj);
          }
        } else {
          try {
            const resp = await vm.$http.post("/customers", vm.form, options);
            const obj = {
              message: "Customer created!",
              color: "success"
            };
            vm.$root.openSnackbar(obj);
            vm.$refs.form.reset();
            vm.isOpen = false;
            vm.$emit("customerCreated", resp.data);
          } catch (error) {
            const obj = {
              message: `${error.response.status}: ${error.response.statusText}`,
              color: "error"
            };
            vm.$root.openSnackbar(obj);
          }
        }
      }
      vm.saving = false;
    },
    updatePhoneType(val, item) {
      if (!val) {
        this.form[item] = null;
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
