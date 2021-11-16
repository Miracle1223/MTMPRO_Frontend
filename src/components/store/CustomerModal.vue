<template>
  <v-navigation-drawer
    v-model="isOpen"
    width="600"
    class="elevation-10 custom-scroll rounded-0"
    app
    temporary
    stateless
    left
  >
    <div ref="scrolldiv" tabindex="-1" style="outline: none !important">
      <v-card
        flat
        class="scrollable"
        :class="$vuetify.breakpoint.xs ? 'pa-2' : 'pa-4'"
        tile
      >
        <v-card-title class="headline pt-0">
          {{ editing ? "Edit" : "Add" }} Customer
        </v-card-title>
        <v-card-text>
          <v-form autocomplete="off" ref="form" v-model="valid">
            <v-row class="py-6">
              <!--Name-->
              <v-col class="py-0" cols="12" sm="6" md="6">
                <v-text-field
                  hide-details
                  autocomplete="new-password"
                  dense
                  :autofocus="!editing"
                  v-model="form.firstName"
                  label="First Name*"
                  :rules="[rules.required]"
                  class="pb-5"
                ></v-text-field>
              </v-col>
              <v-col class="py-0" cols="12" sm="6" md="6">
                <v-text-field
                  autocomplete="new-password"
                  dense
                  data-private
                  v-model="form.middleName"
                  label="Middle Name or Initial"
                  hide-details
                  class="pb-5"
                ></v-text-field>
              </v-col>
              <v-col class="py-0" cols="12" sm="12" md="12">
                <v-text-field
                  hide-details
                  class="pb-5"
                  dense
                  autocomplete="new-password"
                  v-model="form.lastName"
                  label="Last Name*"
                  :rules="[rules.required]"
                ></v-text-field>
              </v-col>
              <!--Company-->
              <v-col class="py-0" cols="12" md="6">
                <v-text-field
                  dense
                  autocomplete="new-password"
                  data-private
                  label="Title"
                  v-model="form.title"
                ></v-text-field>
              </v-col>
              <v-col class="py-0" cols="12" md="6">
                <v-text-field
                  dense
                  autocomplete="new-password"
                  data-private
                  label="Company"
                  v-model="form.company"
                ></v-text-field>
              </v-col>
              <!--DOB-->
              <v-col class="py-0 col-12 col-md-6">
                <v-text-field
                  id="date"
                  v-model="form.dob"
                  @input="checkDateValue($event)"
                  @blur="splitDateValues($event)"
                  dense
                  label="DoB (MM/DD/YYYY)"
                ></v-text-field>
                <!-- <v-menu
                  clearable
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
                      dense
                      autocomplete="new-password"
                      data-private
                      v-model="form.dob"
                      label="Date of Birth"
                      prepend-icon="mdi-calendar-star"
                      readonly
                      v-on="on"
                      clearable
                    ></v-text-field>
                  </template> -->
                <!-- <v-date-picker
                    ref="picker"
                    v-model="defaultFormatDate"
                    color="accent"
                    no-title
                    scrollable
                  >
                    <v-spacer></v-spacer>
                    <v-btn text color="primary" @click="dobmenu = false"
                      >Cancel</v-btn
                    >
                    <v-btn
                      depressed
                      color="primary"
                      @click="$refs.dobmenu.save(form.dob)"
                      >OK</v-btn
                    >
                  </v-date-picker> -->
                <!-- </v-menu> -->
              </v-col>

              <!-- Contact Info -->
              <v-col cols="12">
                <v-card-title class="pl-0 pb-0">Contact Info</v-card-title>
              </v-col>

              <!--Primary No.-->
              <v-col class="py-0" cols="12" md="6">
                <v-text-field
                  dense
                  data-private
                  autocomplete="new-password"
                  prepend-icon="phone"
                  label="Primary Phone"
                  v-model="form.phonePrimary"
                  @change="
                    updatePhoneType(form.phonePrimary, 'phonePrimaryType')
                  "
                ></v-text-field>
              </v-col>
              <v-col class="py-0" cols="12" md="6">
                <v-select
                  dense
                  clearable
                  :items="phoneType"
                  label="Type"
                  v-model="form.phonePrimaryType"
                ></v-select>
              </v-col>
              <!-- <v-col class="py-0" cols="12" md="6" sm="0"></v-col> -->

              <!--Secondary No.-->
              <v-col class="py-0" cols="12" md="6">
                <v-text-field
                  dense
                  data-private
                  autocomplete="new-password"
                  prepend-icon="phone"
                  label="Secondary Phone"
                  v-model="form.phoneSecondary"
                  @change="
                    updatePhoneType(form.phonePrimary, 'phonePrimaryType')
                  "
                ></v-text-field>
              </v-col>
              <v-col class="py-0" cols="12" md="6">
                <v-select
                  dense
                  clearable
                  :items="phoneType"
                  label="Type"
                  v-model="form.phoneSecondaryType"
                ></v-select>
              </v-col>
              <v-col class="py-0" cols="12" md="6" sm="0"></v-col>

              <!--Email-->
              <v-col class="py-0" cols="12">
                <v-text-field
                  dense
                  data-private
                  autocomplete="new-password"
                  prepend-icon="email"
                  label="Email"
                  v-model="form.email"
                  :rules="[rules.email]"
                ></v-text-field>
              </v-col>

              <!--Web presence-->
              <v-col class="py-0" cols="12" md="12">
                <v-text-field
                  dense
                  data-private
                  autocomplete="new-password"
                  prepend-icon="mdi-earth"
                  label="Website"
                  v-model="form.websiteUrl"
                ></v-text-field>
              </v-col>
              <v-col class="py-0" cols="12" md="12">
                <v-text-field
                  dense
                  data-private
                  autocomplete="new-password"
                  prepend-icon="mdi-linkedin"
                  label="LinkedIn"
                  v-model="form.linkedinUrl"
                ></v-text-field>
              </v-col>
              <!--Address-->
              <!-- Third address line not needed
                <v-col class="py-0" cols="12">
                  <v-text-field
                    
                    label="Address"
                    v-model="form.address"
                  ></v-text-field>
                </v-col>-->

              <v-col cols="12">
                <v-card-title class="pl-0 pb-0">Address</v-card-title>
              </v-col>
              <v-col class="py-0" cols="12">
                <v-text-field
                  dense
                  data-private
                  autocomplete="new-password"
                  label="Address Line 1"
                  v-model="form.streetl1"
                ></v-text-field>
              </v-col>
              <v-col class="py-0" cols="12">
                <v-text-field
                  dense
                  data-private
                  autocomplete="new-password"
                  label="Address Line 2"
                  v-model="form.streetl2"
                ></v-text-field>
              </v-col>
              <v-col class="py-0" cols="12" md="6">
                <v-text-field
                  dense
                  data-private
                  autocomplete="new-password"
                  label="City"
                  v-model="form.city"
                ></v-text-field>
              </v-col>
              <v-col class="py-0" cols="6" sm="6" md="3">
                <v-text-field
                  dense
                  data-private
                  autocomplete="new-password"
                  label="State"
                  v-model="form.state"
                ></v-text-field>
              </v-col>
              <v-col class="py-0" cols="6" sm="6" md="3">
                <v-text-field
                  dense
                  data-private
                  autocomplete="new-password"
                  label="ZIP"
                  v-model="form.zip"
                  :rules="[rules.zip]"
                ></v-text-field>
              </v-col>

              <v-col cols="12">
                <v-card-title class="pl-0">Notes</v-card-title>
                <tiptap-vuetify
                  data-private
                  placeholder="Add notes..."
                  v-model="form.notes"
                  @focus="isFocused = true"
                  @blur="isFocused = false"
                  :extensions="extensions"
                  :class="{ 'tiptap-focus': isFocused }"
                />
              </v-col>
            </v-row>

            <small class="py-2">*indicates required field</small>
          </v-form>
          <!-- <v-btn
          v-if="!$auth.isStoreUser"
          color="error"
          text
          class="right d-flex ml-auto mt-10"
          @click="$refs.deletecustomer.open()"
        >
          <v-icon left>mdi-delete</v-icon>
          Delete Customer (Admin)
        </v-btn> -->
        </v-card-text>
      </v-card>
    </div>
    <template v-slot:append>
      <v-sheet
        class="w-100 py-2"
        style="z-index: 1; background: #f7f7f7"
        :class="$vuetify.breakpoint.xs ? 'px-6' : ''"
      >
        <v-card-actions
          :class="
            $vuetify.breakpoint.xs
              ? 'd-flex justify-end'
              : 'd-flex justify-end pr-8'
          "
        >
          <v-btn
            text
            @click="editing ? (isOpen = false) : resetForm()"
            :class="$vuetify.breakpoint.xs ? 'px-4 mr-2 d-flex' : 'mr-3'"
          >
            Cancel
          </v-btn>
          <v-btn
            color="primary"
            @click="saveCustomer"
            :loading="saving"
            :class="$vuetify.breakpoint.xs ? 'px-4 d-flex' : ''"
          >
            Save
          </v-btn>
        </v-card-actions>
      </v-sheet>
      <customer-delete-prompt-modal
        @delete="deleteCustomer()"
        ref="deletecustomer"
      />
    </template>
  </v-navigation-drawer>
</template>

<script>
import { mapGetters } from "vuex";
import { formInputRules } from "@/utils/utils";
import CustomerDeletePromptModal from "@/components/store/CustomerDeletePromptModal";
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
    TiptapVuetify,
    CustomerDeletePromptModal
  },
  data: () => ({
    disableBtn: false,
    loading: false,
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
    },
    "form.dob"(val) {
      if (!val) {
        this.defaultFormatDate = "";
      }
    }
  },
  methods: {
    async deleteCustomer() {
      //Rahul fix customer delete
      const vm = this;
      vm.loading = true;
      try {
        const resp = await vm.$http.delete("/customers/" + vm.id);
        const obj = {
          message: `Customer deleted`,
          color: "success"
        };
        vm.$root.openSnackbar(obj);
        vm.loading = false;
        vm.$refs.deletecustomer.cancel();
        vm.$router.push("/customers");
      } catch (error) {
        const obj = {
          message: `Customer record deleted`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
        vm.loading = false;
      }
    },
    open(cust = null) {
      const vm = this;
      if (cust) {
        vm.editing = true;
        vm.form = cust;
      }
      this.isOpen = true;
      setTimeout(() => {
        this.$refs.scrolldiv.focus();
      }, 200);
    },
    resetForm() {
      this.isOpen = false;
      this.$refs.form.reset();
    },

    async saveCustomer() {
      const vm = this;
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
              message: `${error.response.statusText}`,
              color: "error"
            };
            vm.$root.openSnackbar(obj);
          }
        } else {
          try {
            const resp = await vm.$http.post("/customers", vm.form, options);
            const obj = {
              message: "Customer added",
              color: "info"
            };
            vm.$root.openSnackbar(obj);
            vm.$refs.form.reset();
            vm.isOpen = false;
            vm.$emit("customerCreated", resp.data);
          } catch (error) {
            const obj = {
              message: `${error.response.statusText}`,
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
    },
    checkValue(str, max) {
      console.log(str.charAt(0), "dk");
      if (str.charAt(0) !== "0" || str == "00") {
        var num = parseInt(str);
        if (isNaN(num) || num <= 0 || num > max) num = 1;
        str =
          num > parseInt(max.toString().charAt(0)) && num.toString().length == 1
            ? "0" + num
            : num.toString();
      }
      return str;
    },
    checkDateValue(event) {
      if (/\D\/$/.test(event)) event = event.substr(0, event.length - 3);
      let values =
        event &&
        event.split("/").map(v => {
          return v.replace(/\D/g, "");
        });
      if (values[0]) values[0] = this.checkValue(values[0], 12);
      if (values[1]) values[1] = this.checkValue(values[1], 31);
      let output = values.map((v, i) => {
        return v.length == 2 && i < 2 ? v + " / " : v;
      });
      this.$nextTick(() => {
        this.form.dob = output.join("").substr(0, 14);
      });
    },
    splitDateValues(event) {
      let values =
        event &&
        event.split("/").map((v, i) => {
          return v.replace(/\D/g, "");
        });
      let output = "";

      if (values.length == 3) {
        let year =
          values[2].length !== 4
            ? parseInt(values[2]) + 2000
            : parseInt(values[2]);
        let month = parseInt(values[0]) - 1;
        let day = parseInt(values[1]);
        let d = new Date(year, month, day);
        if (!isNaN(d)) {
          // document.getElementById('result').innerText = d.toString();
          let dates = [d.getMonth() + 1, d.getDate(), d.getFullYear()];
          output = dates
            .map(v => {
              v = v.toString();
              return v.length == 1 ? "0" + v : v;
            })
            .join(" / ");
        }
      }
      this.form.dob = output;
    }
  }
};
</script>

<style scoped lang="scss">
nav::v-deep .v-navigation-drawer__append {
  z-index: 1 !important;
}
@media only screen and (max-width: 540px) {
  .v-dialog__content::v-deep .v-dialog {
    min-height: 100vh !important;
    min-width: 100% !important;
    .v-sheet.v-card {
      border-radius: 0px !important;
    }
  }
}
</style>
