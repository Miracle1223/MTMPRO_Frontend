<template>
  <div>
    <v-menu
      right
      offset-y
      transition="slide-y-transition"
      max-width="300px"
      :disabled="!garmentId"
    >
      <template v-slot:activator="{ on, attrs }">
        <template v-if="activeProfile.id === 0">
          <v-btn
            v-if="defaultName === ''"
            depressed
            small
            class="profile-button"
            :class="{ 'cursor-default': !garmentId }"
            v-bind="attrs"
            v-on="on"
          >
            <v-icon v-if="garmentId" left color="grey darken-1">
              mdi-menu-down
            </v-icon>
            Default Profile
          </v-btn>
          <v-btn
            v-else
            depressed
            small
            class="profile-button"
            :class="{ 'cursor-default': !garmentId }"
            v-bind="attrs"
            v-on="on"
          >
            <v-icon v-if="garmentId" left color="grey darken-1">
              mdi-menu-down
            </v-icon>
            {{ defaultName }}
          </v-btn>
        </template>
        <template v-else>
          <v-btn
            depressed
            small
            class="profile-button not-default"
            :class="{ 'cursor-default': !garmentId }"
            v-bind="attrs"
            v-on="on"
          >
            <v-icon v-if="garmentId" left color="grey darken-1">
              mdi-menu-down
            </v-icon>
            {{ activeProfile.name }}
          </v-btn>
        </template>
      </template>
      <v-card flat>
        <v-list dense class="padded">
          <v-list-item
            v-for="profile in profiles"
            :key="profile.id"
            @click="switchProfile(profile)"
            class="px-2"
          >
            <v-list-item-icon
              :style="{
                visibility: profile.isActiveProfile ? 'visible' : 'hidden',
              }"
            >
              <v-icon color="#5ea2ad">mdi-check</v-icon>
            </v-list-item-icon>
            <v-list-item-content>
              <v-list-item-title>{{ profile.name }}</v-list-item-title>
            </v-list-item-content>
          </v-list-item>
        </v-list>
        <v-divider></v-divider>

        <v-list class="padded" dense>
          <v-list-item
            :disabled="!profileCompleted"
            selectable
            class="px-2"
            @click="handleClickRenameDefaultProfile(true)"
          >
            <!-- <v-list-item-icon>
                                <v-icon>mdi-plus</v-icon>
                              </v-list-item-icon> -->
            <v-list-item-content>
              <v-list-item-title>Add New Profile</v-list-item-title>
            </v-list-item-content>
          </v-list-item>
          <v-list-item
            selectable
            class="px-2"
            @click="handleClickRenameDefaultProfile(false)"
          >
            <!-- <v-list-item-icon>
                                <v-icon>mdi-form-textbox</v-icon>
                              </v-list-item-icon> -->
            <v-list-item-content>
              <v-list-item-title>Rename Default Profile</v-list-item-title>
            </v-list-item-content>
          </v-list-item>
        </v-list>
      </v-card>
    </v-menu>
    <select-profile-name
      @update="$emit('update')"
      @update-profile="$emit('update-profile')"
      :manufacturerId="manufacturerId"
      :garmentTypeId="garmentTypeId"
      :garmentId="garmentId"
      ref="renameModal"
    />
  </div>
</template>

<script lang="ts">
import SelectProfileName from "@/components/store/order/measurement-profiles/SelectProfileName.vue";
import { mapGetters } from "vuex";

export default {
  components: { SelectProfileName },
  props: {
    customerProfiles: {
      type: Array,
      default: () => [],
    },
    defaultName: {
      type: String,
      default: "",
    },
    manufacturerId: {
      type: Number,
      default: 0,
    },
    garmentTypeId: {
      type: Number,
      default: 0,
    },
    profileCompleted: {
      type: Boolean,
      default: false,
    },
    garmentId: {
      type: Number,
      default: 0,
    },
    activeProfileIds: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {};
  },
  computed: {
    ...mapGetters(["ongoingCustomer"]),
    profiles() {
      const preSelectedActiveProfile = this.customerProfiles.find(
        (el) => this.activeProfileIds.indexOf(el.id) > -1
      );
      return [
        {
          id: 0,
          name: this.defaultName || "Default Profile",
          isActiveProfile: !preSelectedActiveProfile,
        },
        ...this.customerProfiles.map((el) => ({
          ...el,
          isActiveProfile:
            preSelectedActiveProfile && preSelectedActiveProfile.id === el.id,
        })),
      ];
    },
    activeProfile() {
      const preSelectedActiveProfile = this.profiles.find(
        (el) => this.activeProfileIds.indexOf(el.id) > -1
      );
      return preSelectedActiveProfile || this.profiles[0];
    },
  },

  methods: {
    handleClickRenameDefaultProfile(isNewProfile) {
      this.$refs.renameModal.open(isNewProfile);
    },
    async switchProfile(profile) {
      const vm = this;
      try {
        await vm.$http.post(
          `/measurement-profile/profile/${vm.ongoingCustomer.id}/${vm.manufacturerId}/${vm.garmentTypeId}/${vm.garmentId}/${profile.id}`
        );
        const obj = {
          message: `Switched to ${profile.name}`,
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
    },
  },
};
</script>
<style scoped lang="scss">
.profile-button::v-deep {
  max-width: fit-content;
  background: rgba(88, 146, 150, 0.04);
  border: 1px solid rgba(88, 146, 150, 0.28);
  border-radius: 7px;
  color: #6a8b8d !important;

  &.not-default {
    // outline: 3px solid rgb(232, 250, 255) !important;
    border-width: 0px !important;
    border-color: #d2eef3 !important;
    color: rgb(70, 140, 152) !important;
    background: #e8faff !important;
  }
}
</style>
