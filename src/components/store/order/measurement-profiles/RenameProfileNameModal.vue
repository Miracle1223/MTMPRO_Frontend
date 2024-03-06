<template>
  <v-dialog v-model="isOpen" :activator="activator" persistent max-width="350">
    <v-card>
      <v-card-title>Rename Default Profile</v-card-title>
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
          <v-btn class="mt-4" depressed @click="handleShowOneTimeModal">
            Use a one-time custom name
          </v-btn>
        </v-card>
      </v-card-text>
      <modal-buttons
        @cancel="close()"
        :saveText="'Save'"
        :loading="updating"
        :disable-btn="profileNameIndex === undefined"
        @save="saveProfileName"
      />
    </v-card>
    <one-time-name-modal ref="oneTimeNameModal" />
  </v-dialog>
</template>

<script>
import ModalButtons from "@/components/utility/ModalButtons.vue";
import { formInputRules } from "@/utils/utils";
import { mapGetters } from "vuex";
import OneTimeNameModal from "@/components/store/order/measurement-profiles/OneTimeNameModal.vue";

export default {
  components: {
    OneTimeNameModal,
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
  },
  data() {
    return {
      isOpen: false,
      profileNameIndex: undefined,
      rules: formInputRules,
      updating: false,
      presets: [],
    };
  },
  computed: {
    ...mapGetters(["storeId", "ongoingCustomer"]),
  },
  methods: {
    open() {
      this.profileNameIndex = undefined;
      this.isOpen = true;
      this.updating = false;
      this.getPresetNames();
    },
    close() {
      this.isOpen = false;
    },
    async getPresetNames() {
      const vm = this;
      try {
        const resp = await vm.$http.get(
          `/measurement-profile/default/${vm.storeId}/${vm.manufacturerId}/${vm.garmentTypeId}`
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
    async saveProfileName() {
      const vm = this;
      if (vm.profileNameIndex !== undefined) {
        const profileName = vm.presets[vm.profileNameIndex].name;
        const payload = {
          name: profileName,
        };
        try {
          vm.updating = true;
          await vm.$http.put(
            `/measurement-profile/update/${vm.ongoingCustomer.id}/${vm.manufacturerId}/${vm.garmentTypeId}`,
            payload
          );
          const obj = {
            message: "Default Name updated",
            color: "success",
          };
          vm.$emit("updateData");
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
    handleShowOneTimeModal() {
      this.$refs.oneTimeNameModal.open({});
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
