<template>
  <v-dialog v-model="isOpen" :activator="activator" persistent max-width="550">
    <v-card>
      <v-card-title>Rename Default Profile</v-card-title>
      <v-card-text>
        <v-card outlined class="pa-5">
          <v-text-field
            autofocus
            clearable
            v-model="profileName"
            label="Profile Name"
            :rules="[rules.required]"
          ></v-text-field>
        </v-card>
      </v-card-text>
      <modal-buttons
        @cancel="close()"
        :saveText="'Save'"
        :loading="updating"
        @save="saveProfileName"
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
  },
  data() {
    return {
      isOpen: false,
      editingData: null,
      profileName: "",
      rules: formInputRules,
      updating: false,
      presets: [],
    };
  },
  computed: {
    ...mapGetters(["storeId"]),
  },
  methods: {
    open(param) {
      this.profileName = param.name;
      this.editingData = param;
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
          `/measurement-profile/store/${vm.storeId}/${vm.manufacturerId}/${vm.garmentTypeId}`
        );
        vm.presets = resp.data;
        console.log(vm.presets);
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
      if (vm.profileName !== vm.editingData.name && vm.profileName) {
        const payload = {
          name: vm.profileName,
        };
        try {
          vm.updating = true;
          await vm.$http.put(
            `/measurement-profile/${vm.editingData.id}`,
            payload
          );
          const obj = {
            message: "Profile Name updated",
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
      }
      vm.updating = false;
      vm.close();
    },
  },
};
</script>
<style scoped lang="scss"></style>
