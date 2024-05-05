<template>
  <div>
    <v-menu
      right
      offset-y
      transition="slide-y-transition"
      min-width="250px"
      :disabled="!garmentId"
      v-model="menuOpen"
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
            <v-icon size="18" class="ml-1 mr-1"
              >mdi-account-box-multiple-outline</v-icon
            >
            {{ activeProfile.name }}
          </v-btn>
        </template>
      </template>
      <v-card flat>
        <v-card-subtitle class="caps px-5 pt-4 pb-0"
          >Fit Profile</v-card-subtitle
        >
        <v-list dense class="padded pt-1 pb-2">
          <v-list-item
            v-for="profile in profiles"
            :key="profile.id"
            @click="switchProfile(profile)"
            class="px-2 profile-item"
            :class="{ 'profile-item': !isIos && !isMobile }"
          >
            <v-list-item-icon>
              <v-icon color="primary" v-if="profile.isActiveProfile"
                >mdi-radiobox-marked</v-icon
              >
              <v-icon v-else color="grey">mdi-radiobox-blank</v-icon>
            </v-list-item-icon>
            <v-list-item-content>
              <v-list-item-title>{{ profile.name }}</v-list-item-title>
            </v-list-item-content>
            <v-list-item-action @click.stop class="ml-8">
              <v-tooltip bottom max-width="250">
                <template v-slot:activator="{ on }">
                  <v-btn
                    v-on="on"
                    small
                    @click="handleClickRename(profile)"
                    min-width="34"
                    icon
                    class="hover-toggle"
                  >
                    <v-icon size="16">mdi-form-textbox</v-icon>
                  </v-btn></template
                ><span>Rename</span></v-tooltip
              ></v-list-item-action
            >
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
            <v-list-item-icon>
              <v-icon>mdi-plus</v-icon>
            </v-list-item-icon>
            <v-list-item-content>
              <v-list-item-title>Add New Fit Profile</v-list-item-title>
            </v-list-item-content>
          </v-list-item>
          <v-card-text
            v-if="!profileCompleted"
            class="explainer py-0 px-2 mb-2"
          >
            All required fields must be complete before adding a new fit profile
            <div @click="handleCheckFields" class="mt-1">
              <a href="#" class="underline">Check missing fields</a>
            </div>
          </v-card-text>
        </v-list>
      </v-card>
    </v-menu>
    <select-profile-name
      @update="$emit('update')"
      @update-profile="$emit('update-profile')"
      :manufacturerId="manufacturerId"
      :garmentTypeId="garmentTypeId"
      :garmentId="garmentId"
      :isDefault="isDefault"
      :customerProfileId="customerProfileId"
      ref="renameModal"
    />
  </div>
</template>

<script lang="ts">
import SelectProfileName from "@/components/store/order/measurement-profiles/SelectProfileName.vue";
import checkApp from "@/utils/checkApp";
import { mapGetters } from "vuex";

export default {
  mixins: [checkApp],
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
    return {
      menuOpen: null,
      isDefault: true,
      customerProfileId: null,
    };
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
      this.isDefault = true;
      this.customerProfileId = null;
      this.$refs.renameModal.open(isNewProfile);
      this.menuOpen = false;
    },
    handleClickRename(profile) {
      this.isDefault = !profile.id;
      this.customerProfileId = profile.id ? profile.id : null;
      this.$refs.renameModal.open(false);
    },
    async switchProfile(profile) {
      const vm = this;
      try {
        await vm.$http.post(
          `/measurement-profile/profile/${vm.ongoingCustomer.id}/${vm.manufacturerId}/${vm.garmentTypeId}/${vm.garmentId}/${profile.id}`
        );
        const obj = {
          message: `The '${profile.name}' profile is now applied`,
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
    handleCheckFields() {
      this.$emit("checkFieldsClicked");
    },
  },
};
</script>
<style scoped lang="scss">
.profile-item {
  transition: all 0 !important;
  .hover-toggle {
    opacity: 0;
    transition: all 0 !important;
  }
  &:hover .hover-toggle {
    opacity: 1;
  }
}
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
    i {
      color: rgb(70, 140, 152) !important;
    }
  }
}
</style>
