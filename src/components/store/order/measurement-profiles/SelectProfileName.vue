<template>
  <v-dialog v-model="isOpen" :activator="activator" persistent max-width="350">
    <v-card>
      <v-card-title>
        {{
          isNewProfile
            ? "Add New Profile"
            : `Rename ${isDefault ? "Default" : "Custom"} Profile`
        }}
      </v-card-title>
      <v-card-text>
        <v-card outlined class="pa-5">
          <v-list dense class="py-0 preset-list">
            <v-list-item-group v-model="profileNameIndex" color="primary">
              <v-list-item selectable v-for="(item, i) in presets" :key="i">
                <v-list-item-content class="py-0">
                  <v-list-item-title v-text="item.name"></v-list-item-title>
                </v-list-item-content>
              </v-list-item>
            </v-list-item-group>
          </v-list>
          <router-link to="/settings?tab=fitProfiles" class="hover-link"
            >Customize this list</router-link
          >
          <v-btn class="mt-4" depressed @click="handleShowCustomNameField">
            Use a one-time custom name
          </v-btn>
          <v-form
            v-if="showTextField"
            class="mt-3"
            autoComplete="nope"
            ref="form"
          >
            <v-text-field
              autofocus
              clearable
              v-model="customName"
              label="Custom Name"
              :rules="[rules.required]"
              @keydown.enter.prevent
            ></v-text-field>
          </v-form>
        </v-card>
      </v-card-text>
      <modal-buttons
        @cancel="close()"
        :saveText="'Save'"
        :loading="updating"
        :disable-btn="profileNameIndex === undefined && !customName"
        @save="
          customerProfileId
            ? saveCustomerProfileName()
            : isNewProfile
            ? addProfile()
            : saveDefaultProfileName()
        "
      />
    </v-card>
  </v-dialog>
</template>

<script>
import ModalButtons from "@/components/utility/ModalButtons.vue";
import { formInputRules } from "@/utils/utils";
import { mapGetters } from "vuex";

export default {
  components: {
    ModalButtons,
  },
  props: {
    activator: String,
    manufacturerId: {
      type: Number,
      default: 0,
    },
    garmentTypeId: {
      type: Number,
      default: 0,
    },
    garmentId: {
      type: Number,
      default: 0,
    },
    customerProfileId: {
      type: Number,
      default: 0,
    },
    isDefault: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      isNewProfile: false,
      isOpen: false,
      profileNameIndex: undefined,
      rules: formInputRules,
      updating: false,
      presets: [],
      showTextField: false,
      customName: "",
    };
  },
  computed: {
    ...mapGetters(["storeId", "ongoingCustomer"]),
  },
  methods: {
    open(isNewProfile) {
      this.profileNameIndex = undefined;
      this.isOpen = true;
      this.isNewProfile = isNewProfile;
      this.updating = false;
      this.showTextField = false;
      this.customName = "";
      this.getPresetNames();
    },
    close() {
      this.isOpen = false;
    },
    async getPresetNames() {
      const vm = this;
      try {
        const resp = await vm.$http.get(
          `/measurement-profile/store/${vm.storeId}/${vm.manufacturerId}/${vm.garmentTypeId}`
        );
        vm.presets = resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async saveDefaultProfileName() {
      const vm = this;
      if (vm.profileNameIndex !== undefined || vm.customName) {
        const profileName =
          vm.profileNameIndex === undefined
            ? vm.customName
            : vm.presets[vm.profileNameIndex].name;
        const payload = {
          name: profileName,
        };
        try {
          vm.updating = true;
          await vm.$http.put(
            `/measurement-profile/default/${vm.ongoingCustomer.id}/${vm.manufacturerId}/${vm.garmentTypeId}`,
            payload
          );
          const obj = {
            message: "Default Name updated",
            color: "success",
          };
          vm.$emit("update");
          vm.$root.openSnackbar(obj);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: "error",
          };
          vm.$root.openSnackbar(obj);
        }
        vm.updating = false;
        vm.close();
      }
    },
    async addProfile() {
      const vm = this;
      if (vm.profileNameIndex !== undefined || vm.customName) {
        const profileName =
          vm.profileNameIndex === undefined
            ? vm.customName
            : vm.presets[vm.profileNameIndex].name;
        const payload = {
          name: profileName,
        };
        try {
          vm.updating = true;
          await vm.$http.put(
            `/measurement-profile/profile/${vm.ongoingCustomer.id}/${vm.manufacturerId}/${vm.garmentTypeId}/${vm.garmentId}`,
            payload
          );
          const obj = {
            message: "New profile added",
            color: "success",
          };
          vm.$root.openSnackbar(obj);
          vm.$emit("update-profile");
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: "error",
          };
          vm.$root.openSnackbar(obj);
        }
        vm.updating = false;
        vm.close();
      }
    },
    async saveCustomerProfileName() {
      const vm = this;
      if (vm.profileNameIndex !== undefined || vm.customName) {
        const profileName =
          vm.profileNameIndex === undefined
            ? vm.customName
            : vm.presets[vm.profileNameIndex].name;
        const payload = {
          name: profileName,
        };
        try {
          vm.updating = true;
          await vm.$http.put(
            `/measurement-profile/profile/name/${vm.customerProfileId}`,
            payload
          );
          const obj = {
            message: "Profile Name updated",
            color: "success",
          };
          vm.$emit("update");
          vm.$root.openSnackbar(obj);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: "error",
          };
          vm.$root.openSnackbar(obj);
        }
        vm.updating = false;
        vm.close();
      }
    },
    handleShowCustomNameField() {
      this.showTextField = true;
      this.customName = "";
      if (this.$refs.form) {
        this.$refs.form.reset();
      }
    },
  },
};
</script>
<style scoped lang="scss">
.hover-link {
  border-bottom-left-radius: 0 !important;
  border-bottom-right-radius: 0 !important;
}
.preset-list {
  min-height: 300px;
}
</style>
