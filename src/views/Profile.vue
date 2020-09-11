<template>
  <v-container>
    <v-card flat outlined class="pb-4 mb-6">
      <v-card-text>
        <v-row>
          <v-col class="col-md-2 text-md-right pr-8 pt-9">
            <v-hover v-slot:default="{ hover }">
              <v-avatar size="120" class="elevation-8" style="cursor:pointer"
                ><img :src="$auth.user.picture" />
                <v-expand-transition>
                  <div
                    v-if="hover"
                    class="transition-fast-in-fast-out white--text edit-tab"
                  >
                    <v-icon size="22" dark>mdi-pencil</v-icon>
                  </div>
                </v-expand-transition>
              </v-avatar>
            </v-hover>
          </v-col>
          <v-col class="col-md-10 pl-4">
            <v-card-title class="pl-0 black--text">
              My Profile
            </v-card-title>

            <v-row>
              <v-col class="col-md-4">
                <v-text-field
                  tabindex="1"
                  value="Michael"
                  outlined
                  hide-details
                  label="First Name"
                ></v-text-field>
              </v-col>
              <v-col class="col-md-4">
                <v-text-field
                  tabindex="2"
                  value="Barone"
                  outlined
                  hide-details
                  label="Last Name"
                ></v-text-field>
              </v-col>
            </v-row>
            <v-row
              ><v-col class="col-md-8">
                <v-text-field
                  tabindex="3"
                  value="user@email.com"
                  outlined
                  hide-details
                  label="Email"
                ></v-text-field> </v-col
            ></v-row>
            <v-row
              ><v-col class="col-md-8">
                <v-btn tabindex="4" color="primary" class="btn-xs-100">
                  Save
                </v-btn>
              </v-col></v-row
            ><v-divider class="mt-4"></v-divider>
            <v-card-title class="mt-5 pl-0 black--text">
              Update Password
            </v-card-title>
            <v-row
              ><v-col class="col-md-8">
                <v-text-field
                  tabindex="5"
                  outlined
                  hide-details
                  label="Old Password"
                ></v-text-field> </v-col
            ></v-row>
            <v-row
              ><v-col class="col-md-8">
                <!--New Password-->
                <v-text-field
                  tabindex="6"
                  outlined
                  v-model="password"
                  :append-icon="show1 ? 'mdi-eye' : 'mdi-eye-off'"
                  :rules="[rules.required, rules.min]"
                  :type="show1 ? 'text' : 'password'"
                  label="New Password"
                  hint="At least 6 characters"
                  counter
                  @click:append="show1 = !show1"
                  class="mb-n3"
                ></v-text-field> </v-col
            ></v-row>
            <v-row
              ><v-col class="col-md-8">
                <v-text-field
                  tabindex="7"
                  outlined
                  :append-icon="show2 ? 'mdi-eye' : 'mdi-eye-off'"
                  :rules="[rules.required, rules.emailMatch]"
                  :type="show2 ? 'text' : 'password'"
                  label="Retype New Password"
                  hint="At least 6 characters"
                  error
                  @click:append="show2 = !show2"
                ></v-text-field></v-col
            ></v-row>
            <v-row
              ><v-col class="col-md-6">
                <v-btn tabindex="8" color="primary" class="btn-xs-100">
                  Update Password
                </v-btn>
              </v-col></v-row
            >
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>
  </v-container>
</template>

<script lang="ts">
export default {
  data() {
    return {
      show1: false,
      show2: false,
      password: null,
      rules: {
        required: value => !!value || "Required.",
        min: v => v.length >= 6 || "Min 6 characters",
        emailMatch: () => "Passwords do not match"
      }
    };
  }
};
</script>

<style scoped lang="scss">
.edit-tab {
  height: 45px;
  position: absolute;
  bottom: 0;
  width: 130px;
  background: rgba(0, 0, 0, 0.3);
}
</style>
