<template>
  <v-dialog v-model="isOpen" :activator="activator" persistent max-width="400">
    <v-card>
      <v-card-title class="pb-2">
        {{
          isNewProfile
            ? 'Add New Fit Profile'
            : `Rename ${isDefault ? 'Default' : 'Custom'} Profile`
        }}
      </v-card-title>
      <v-card-text v-if="!presets.length">
        <!-- info notice -->
        <v-card-text class="pl-5 notice-info notice-info-text d-flex flex-row">
          <div>
            <v-icon size="16" class="mr-2">mdi-information-outline</v-icon>
          </div>
          <div>
            Add preset profile names for fast, consistent naming.
            <div class="mt-4" v-if="$auth.isStoreUser">
              Ask your administrator to create naming presets to select from.
            </div>
            <div class="mt-4" v-else>
              <router-link
                to="/settings?tab=fitProfiles#namingPreset"
                class="underline"
                target="_blank"
              >
                Click here to add a preset (Admin)
              </router-link>
              <v-icon size="14" color="grey" class="ml-1">
                mdi-open-in-new
              </v-icon>
            </div>
          </div>
        </v-card-text>
      </v-card-text>
      <v-card-text class="pt-0">
        <div class="mb-4">
          {{
            isNewProfile
              ? 'What would you like to name the new profile?'
              : `What would you rename this profile?`
          }}
        </div>
        <div v-if="!presets.length">
          <v-form autoComplete="nope" ref="form">
            <v-text-field
              autofocus
              clearable
              v-model="customName"
              label="Custom Profile Name"
              :rules="[rules.required]"
              @keydown.enter.prevent
            ></v-text-field>
          </v-form>
        </div>
        <v-card v-if="presets.length" outlined class="pt-2 pb-1">
          <div>
            <div>
              <v-list dense class="pt-0 pb-2 padded">
                <v-list-item-group v-model="profileNameIndex" color="primary">
                  <v-list-item
                    @click="handleHideCustomNameField"
                    selectable
                    v-for="(item, i) in presets"
                    :key="i"
                  >
                    <v-list-item-content class="py-0">
                      <v-list-item-title v-text="item.name"></v-list-item-title>
                    </v-list-item-content>
                  </v-list-item>
                </v-list-item-group>
              </v-list>
            </div>
            <v-divider></v-divider>
            <v-list v-if="!this.showTextField" class="padded" dense>
              <v-list-item selectable @click="handleShowCustomNameField">
                <v-list-item-content class="py-0">
                  <v-list-item-title>
                    Use a custom profile name
                  </v-list-item-title>
                </v-list-item-content>
              </v-list-item>
            </v-list>
          </div>
          <div
            v-if="showTextField && profileNameIndex === -1"
            class="px-6 mt-4"
          >
            <v-form autoComplete="nope" ref="form">
              <v-text-field
                autofocus
                clearable
                v-model="customName"
                label="Custom Profile Name"
                :rules="[rules.required]"
                @keydown.enter.prevent
              ></v-text-field>
            </v-form>
          </div>
        </v-card>
        <div v-if="presets.length" class="mt-2 d-flex justify-end">
          <router-link
            to="/settings?tab=fitProfiles#namingPreset"
            target="_blank"
          >
            Customize this list
          </router-link>
          <v-icon size="14" color="grey" class="ml-1">mdi-open-in-new</v-icon>
        </div>
      </v-card-text>
      <modal-buttons
        @cancel="close()"
        :saveText="'Save and Continue'"
        :loading="updating"
        :disable-btn="
          (presets.length && profileNameIndex === undefined) ||
          (showTextField && !customName) ||
          (!presets.length && !customName)
        "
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
  import ModalButtons from '@/components/utility/ModalButtons.vue';
  import { formInputRules } from '@/utils/utils';
  import { mapGetters } from 'vuex';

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
        customName: '',
      };
    },
    computed: {
      ...mapGetters(['storeId', 'ongoingCustomer']),
    },
    methods: {
      open(isNewProfile) {
        this.profileNameIndex = undefined;
        this.isOpen = true;
        this.isNewProfile = isNewProfile;
        this.updating = false;
        this.showTextField = false;
        this.customName = '';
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
            color: 'error',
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
              message: 'Default Name updated',
              color: 'success',
            };
            vm.$emit('update');
            vm.$root.openSnackbar(obj);
          } catch (error) {
            const obj = {
              message: `${error.response.statusText}`,
              color: 'error',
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
              message: 'New profile added',
              color: 'success',
            };
            vm.$root.openSnackbar(obj);
            vm.$emit('update-profile');
          } catch (error) {
            const obj = {
              message: `${error.response.statusText}`,
              color: 'error',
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
              message: 'Profile Name updated',
              color: 'success',
            };
            vm.$emit('update');
            vm.$root.openSnackbar(obj);
          } catch (error) {
            const obj = {
              message: `${error.response.statusText}`,
              color: 'error',
            };
            vm.$root.openSnackbar(obj);
          }
          vm.updating = false;
          vm.close();
        }
      },
      handleShowCustomNameField() {
        this.showTextField = true;
        this.customName = '';
        if (this.$refs.form) {
          this.$refs.form.reset();
        }
        this.profileNameIndex = -1;
      },
      handleHideCustomNameField() {
        this.showTextField = false;
        if (this.$refs.form) {
          this.$refs.form.reset();
        }
      },
    },
  };
</script>
<style scoped lang="scss"></style>
