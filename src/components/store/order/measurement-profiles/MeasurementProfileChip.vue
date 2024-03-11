<template>
  <div>
    <v-menu right offset-y transition="slide-y-transition" max-width="300px">
      <template v-slot:activator="{ on, attrs }">
        <v-btn
          v-if="defaultName === ''"
          depressed
          small
          class="profile-button"
          v-bind="attrs"
          v-on="on"
        >
          <v-icon left color="grey darken-1"> mdi-menu-down </v-icon>
          Default Profile
        </v-btn>
        <v-btn
          v-else
          depressed
          small
          class="profile-button"
          v-bind="attrs"
          v-on="on"
        >
          <v-icon left color="grey darken-1"> mdi-menu-down </v-icon>
          {{ defaultName }}
        </v-btn>
      </template>
      <v-card flat>
        <v-list dense class="padded">
          <v-list-item selectable class="px-2">
            <v-list-item-icon>
              <v-icon>mdi-check</v-icon>
            </v-list-item-icon>
            <v-list-item-content>
              <v-list-item-title>{{
                defaultName || "Default Profile"
              }}</v-list-item-title>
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
      :manufacturerId="manufacturerId"
      :garmentTypeId="garmentTypeId"
      ref="renameModal"
    />
  </div>
</template>

<script lang="ts">
import SelectProfileName from "@/components/store/order/measurement-profiles/SelectProfileName.vue";

export default {
  components: { SelectProfileName },
  props: {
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
  },
  data() {
    return {};
  },

  methods: {
    handleClickRenameDefaultProfile(isNewProfile) {
      this.$refs.renameModal.open(isNewProfile);
    },
  },
};
</script>
<style scoped lang="scss">
.profile-button {
  max-width: fit-content;
  background: rgba(88, 146, 150, 0.04) !important;
  border: 1px solid rgba(88, 146, 150, 0.28);
  border-radius: 7px;
  color: #6a8b8d !important;
}
</style>
