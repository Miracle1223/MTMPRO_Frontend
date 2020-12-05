<template>
  <v-row justify="center">
    <v-dialog v-model="isOpen" persistent max-width="1000px" scrollable>
      <v-card>
        <v-card-title class="secondary white--text">
          {{ editing ? "Editing" : "Add" }} Customer
        </v-card-title>
        <v-card-text>
          <v-form autocomplete="off" ref="form" v-model="valid">
            <v-row class="pt-10">
              <!--Name-->
              <v-col class="py-0" cols="12" sm="6" md="3">
                <v-text-field
                  filled
                  v-model="form.firstName"
                  label="First Name*"
                  :rules="[rules.required]"
                ></v-text-field>
              </v-col>
              <v-col class="py-0" cols="12" sm="6" md="3">
                <v-text-field
                  filled
                  v-model="form.middleName"
                  label="Middle Name or Initial"
                ></v-text-field>
              </v-col>
              <v-col class="py-0" cols="12" sm="12" md="6">
                <v-text-field
                  filled
                  v-model="form.lastName"
                  label="Last Name*"
                  :rules="[rules.required]"
                ></v-text-field>
              </v-col>
              <!--Company-->
              <v-col class="py-0" cols="12" md="6">
                <v-text-field
                  filled
                  label="Title"
                  v-model="form.title"
                ></v-text-field>
              </v-col>
              <v-col class="py-0" cols="12" md="6">
                <v-text-field
                  filled
                  label="Company"
                  v-model="form.company"
                ></v-text-field>
              </v-col>
              <!--DOB-->
              <v-col class="py-0 col-12 col-md-6">
                <v-menu
                  ref="dobmenu"
                  v-model="dobmenu"
                  :close-on-content-click="false"
                  :return-value.sync="form.dob"
                  transition="scale-transition"
                  offset-y
                  min-width="290px"
                >
                  <template v-slot:activator="{ on }">
                    <v-text-field
                      filled
                      v-model="form.dob"
                      label="Date of Birth"
                      prepend-inner-icon="event"
                      readonly
                      v-on="on"
                    ></v-text-field>
                  </template>
                  <v-date-picker
                    ref="picker"
                    v-model="defaultFormatDate"
                    no-title
                    scrollable
                  >
                    <v-spacer></v-spacer>
                    <v-btn text color="primary" @click="dobmenu = false"
                      >Cancel</v-btn
                    >
                    <v-btn color="primary" @click="$refs.dobmenu.save(form.dob)"
                      >OK</v-btn
                    >
                  </v-date-picker>
                </v-menu>
              </v-col>

              <!--								<v-col cols="12" class="no-gutters px-0 mx-0 mt-6"></v-col>	-->

              <v-col cols="12" class="title mt-3 mb-3">Contact Info</v-col>

              <!--Primary No.-->
              <v-col class="py-0" cols="12" md="3">
                <v-text-field
                  filled
                  prepend-inner-icon="phone"
                  label="Primary Phone"
                  v-model="form.phonePrimary"
                  :rules="[rules.phone]"
                  @change="
                    updatePhoneType(form.phonePrimary, 'phonePrimaryType')
                  "
                ></v-text-field>
              </v-col>
              <v-col class="py-0" cols="12" md="3">
                <v-select
                  filled
                  :items="phoneType"
                  label="Type"
                  v-model="form.phonePrimaryType"
                ></v-select>
              </v-col>
              <v-col class="py-0" cols="12" md="6" sm="0"></v-col>

              <!--Secondary No.-->
              <v-col class="py-0" cols="12" md="3">
                <v-text-field
                  filled
                  prepend-inner-icon="phone"
                  label="Secondary Phone"
                  v-model="form.phoneSecondary"
                  :rules="[rules.phone]"
                  @change="
                    updatePhoneType(form.phonePrimary, 'phonePrimaryType')
                  "
                ></v-text-field>
              </v-col>
              <v-col class="py-0" cols="12" md="3">
                <v-select
                  filled
                  :items="phoneType"
                  label="Type"
                  v-model="form.phoneSecondaryType"
                ></v-select>
              </v-col>
              <v-col class="py-0" cols="12" md="6" sm="0"></v-col>

              <!--Email-->
              <v-col class="py-0" cols="12">
                <v-text-field
                  prepend-inner-icon="email"
                  filled
                  label="Email"
                  v-model="form.email"
                  :rules="[rules.email]"
                ></v-text-field>
              </v-col>

              <!--Web presence-->
              <v-col class="py-0" cols="12" md="6">
                <v-text-field
                  filled
                  prepend-inner-icon="mdi-earth"
                  label="Website"
                  v-model="form.websiteUrl"
                ></v-text-field>
              </v-col>
              <v-col class="py-0" cols="12" md="6">
                <v-text-field
                  filled
                  prepend-inner-icon="mdi-linkedin"
                  label="LinkedIn"
                  v-model="form.linkedinUrl"
                  hint="linkedin.com/in/..."
                ></v-text-field>
              </v-col>
              <!--Address-->
              <!-- Third address line not needed
                <v-col class="py-0" cols="12">
                  <v-text-field
                    filled
                    label="Address"
                    v-model="form.address"
                  ></v-text-field>
                </v-col>-->

              <v-col cols="12" class="title mt-3 mb-3">Address</v-col>
              <v-col class="py-0" cols="12">
                <v-text-field
                  filled
                  label="Address Line 1"
                  v-model="form.streetl1"
                ></v-text-field>
              </v-col>
              <v-col class="py-0" cols="12">
                <v-text-field
                  filled
                  label="Address Line 2"
                  v-model="form.streetl2"
                ></v-text-field>
              </v-col>
              <v-col class="py-0" cols="12" md="6">
                <v-text-field
                  filled
                  label="City"
                  v-model="form.city"
                ></v-text-field>
              </v-col>
              <v-col class="py-0" cols="6" sm="6" md="3">
                <v-text-field
                  filled
                  label="State"
                  v-model="form.state"
                ></v-text-field>
              </v-col>
              <v-col class="py-0" cols="6" sm="6" md="3">
                <v-text-field
                  filled
                  label="ZIP"
                  v-model="form.zip"
                  :rules="[rules.zip]"
                ></v-text-field>
              </v-col>

              <v-col class="py-0" cols="12">
                <!-- <v-textarea
                    filled
                    label="Notes"
                    v-model="form.notes"
                    auto-grow
                    row-height="4px"
                  ></v-textarea> -->
                <v-col cols="12" class="title mt-3 mb-3">Notes</v-col>
                <tiptap-vuetify :extensions="extensions" />
                <tiptap-vuetify
                  placeholder="Add notes..."
                  v-model="form.notes"
                  @focus="isFocused = true"
                  @blur="isFocused = false"
                  :extensions="extensions"
                  :class="{ 'tiptap-focus': isFocused }"
                />
              </v-col>
            </v-row>

            <small class="pt-2">*indicates required field</small>
          </v-form>
        </v-card-text>
        <modal-buttons
          class="grey lighten-3"
          @cancel="editing ? (isOpen = false) : resetForm()"
          @save="saveCustomer"
          :saveText="editing ? 'Save' : 'Add Customer'"
          :loading="saving"
        />
      </v-card>
    </v-dialog>
  </v-row>
</template>

<script>
import { mapGetters } from "vuex";
import ModalButtons from "@/components/utility/ModalButtons.vue";
import { formInputRules, filters } from "../../utils/utils";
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
    isFocused: false,
    rules: formInputRules,
    editing: false,
    valid: true,
    form: Object.assign({}, defaultForm),
    saving: false,
    isOpen: false,
    phoneType: ["Mobile", "Work", "Home", "Other"],
    extensions: [
      Link,
      Bold,
      Underline,
      Strike,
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
      HorizontalRule,
      HardBreak
    ],
    dobmenu: false,
    defaultFormatDate: ""
  }),
  computed: {
    ...mapGetters(["storeId"])
  },
  watch: {
    defaultFormatDate(value) {
      this.form.dob = this.formatDate(value);
    },
    dobmenu(val) {
      val && setTimeout(() => (this.$refs.picker.activePicker = "YEAR"));
    }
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
              color: "info"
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
              message: "New customer created",
              color: "info"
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
    },
    formatDate(date) {
      if (!date) return null;
      const [year, month, day] = date.split("-");
      return `${month}/${day}/${year}`;
    }
  }
};
</script>

<style scoped lang="scss">
.v-card__text {
  overflow-x: hidden;
  overflow-y: scroll;
}
.v-input::v-deep .v-input__prepend-inner {
  padding-right: 10px !important;
  margin-top: 16px;
}
.v-input::v-deep .v-input__icon--prepend-inner > .theme--light.v-icon {
  color: rgba(0, 0, 0, 0.65);
}
@media only screen and (max-width: 1260px) {
  .v-dialog__content::v-deep .v-dialog {
    min-height: 100vh !important;
    min-width: 100% !important;
    .v-sheet.v-card {
      border-radius: 0px !important;
    }
  }
}
</style>
