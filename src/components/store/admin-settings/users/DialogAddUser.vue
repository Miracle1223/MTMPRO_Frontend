<template>
  <v-dialog v-model="isOpen" persistent max-width="500">
    <v-card ref="options">
      <v-card-title class="title">Add User</v-card-title>
      <v-card-text>
        <v-row>
          <!-- <v-col class="col-12">
              Add a user to your MTMPRO account
              </v-col> -->
          <v-col class="col-12 col-md-6 py-0">
            <form autocomplete="off">
              <v-text-field
                label="First Name"
                dense
                v-model="userFirstName"
              ></v-text-field>
            </form>
          </v-col>
          <v-col class="col-12 col-md-6 py-0">
            <v-text-field
              label="Last Name"
              dense
              v-model="userLastName"
            ></v-text-field>
          </v-col>
          <v-col class="col-12 py-0">
            <v-text-field
              label="Email Address"
              dense
              v-model="userEmail"
            ></v-text-field>
          </v-col>
          <v-col class="col-12 py-0">
            <v-select
              v-model="accountTypePermission"
              :items="accountType"
              label="Account Type"
              dense
              :hint="
                !accountTypePermission
                  ? 'Select an Account Type to learn more'
                  : ''
              "
              persistent-hint
            ></v-select>

            <v-card-text
              v-if="accountTypePermission == 'owner'"
              class="pa-0 explainer mb-5"
            >
              <v-icon size="19" class="mr-1" style="margin-top: -3px"
                >mdi-information-outline</v-icon
              >Owners can change the account types of all other users including
              other owners, disable Admins and Sales reps, have access to
              billing, and access to all settings.
            </v-card-text>
            <!-- <div class="text-right mt-n2"><a href="https://my.mtmpro.com/support-site#/109" target="_blank">Learn more about account types and permissions</a></div> -->
          </v-col>
          <v-col class="col-12 py-0" v-if="accountTypePermission == 'nonAdmin'">
            Some info about sales reps
            <v-radio-group dense>
              <v-radio label="View all customers"></v-radio>
              <v-radio label="View assigned customers only"></v-radio>
            </v-radio-group>
          </v-col>
        </v-row>
      </v-card-text>
      <v-card-actions class="pt-9 pb-5">
        <v-spacer></v-spacer>
        <v-btn color="primary" elevation="0">
          <v-icon left>mdi-email-fast</v-icon>
          Send Invitation Email
        </v-btn>
        <v-btn text @click="cancel()"> Cancel </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
import { mapGetters } from "vuex";
import { formInputRules } from "@/utils/utils";
import { openSupportSite } from "@/utils/supportSite";
export default {
  props: {
    activator: String,
  },
  data() {
    return {
      rules: formInputRules,
      isOpen: false,
      userFirstName: null,
      userLastName: null,
      userEmail: null,
      accountTypePermission: null,
      accountType: [
        { text: "Owner", value: "owner" },
        { text: "Admin", value: "admin" },
        { text: "Sales Rep", value: "nonAdmin" },
      ],
    };
  },
  methods: {
    openSupportSite,
    open() {
      this.isOpen = true;
    },
    cancel() {
      this.userFirstName = null;
      this.userLastName = null;
      this.userEmail = null;
      this.accountTypePermission = null;
      this.isOpen = false;
    },
    sendInvitation() {
      //do something awesome here
    },
  },
  computed: {
    ...mapGetters({ storeId: "storeId" }),
  },
};
</script>
<style scoped lang="scss"></style>
