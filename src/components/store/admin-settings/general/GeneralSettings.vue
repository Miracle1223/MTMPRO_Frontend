<template>
  <div>
    <v-card flat>
      <v-card-title class="pb-2">Account Name</v-card-title>
      <v-card-text class="pt-0 pb-8">
        <div class="d-flex align-start">
          <form autocomplete="off">
            <v-text-field
              v-model="name"
              style="width: 250px !important"
              outlined
              name="name"
              placeholder="Store Name"
              :rules="[rules.required]"
              clearable
              v-on:keydown.enter.prevent
            ></v-text-field>
          </form>
          <v-btn
            depressed
            @click="updateStoreName"
            elevation="0"
            class="ml-3"
            style="margin-top: 5px"
            :disabled="!name"
          >
            Save
          </v-btn>
        </div>
      </v-card-text>
    </v-card>

    <v-divider class="my-8"></v-divider>

    <v-row>
      <v-col class="col-md-6">
        <v-card-title class="pb-2">Date Format</v-card-title>

        <v-card-text class="pt-0 pb-8">
          Set the date format for your account. This format applies everywhere
          in MTMPRO, including on submitted order forms.
        </v-card-text>
      </v-col>
      <v-col class="col-md-6">
        <v-card-text class="pb-10">
          <div>
            <v-radio-group
              v-model="dateFormat"
              dense
              hide-details
              class="pt-0 mt-2"
            >
              <v-radio
                v-for="dateFormat in dateFormats"
                :key="dateFormat.value"
                :value="dateFormat.value"
                :label="dateFormat.label"
                color="primary"
              ></v-radio>
            </v-radio-group>
          </div>
          <div class="mt-8">
            <v-btn depressed @click="updateDateFormat" :loading="isSaving">
              Save
            </v-btn>
          </div>
        </v-card-text>
      </v-col>
    </v-row>

    <v-divider class="my-8"></v-divider>

    <v-row>
      <v-col class="col-md-6">
        <v-card-title class="pb-2">Primary Timezone</v-card-title>

        <v-card-text class="pt-0 pb-8">
          Set your account's primary timezone. Automated and scheduled emails,
          like campaign follow-ups, send in this timezone. Defaults to Eastern
          Time when not set.
        </v-card-text>
      </v-col>
      <v-col class="col-md-6">
        <v-card-text class="pb-10">
          <v-autocomplete
            v-model="timezone"
            :items="timezoneItems"
            :filter="filterTimezone"
            :menu-props="{ maxHeight: 380, contentClass: 'timezone-menu' }"
            item-text="city"
            item-value="value"
            placeholder="Search a city or timezone"
            :prepend-inner-icon="timezone ? '' : 'mdi-magnify'"
            outlined
            hide-details
            clearable
            auto-select-first
            class="timezone-field"
            style="max-width: 460px"
            @focus="startTimezoneClock"
            @blur="stopTimezoneClock"
          >
            <template v-slot:selection="{ item }">
              <span class="v-select__selection v-select__selection--comma">
                {{ item.city }}
                <span v-if="item.zone" class="grey--text text--darken-1">
                  · {{ item.zone }}
                </span>
              </span>
            </template>
            <template v-slot:item="{ item }">
              <v-list-item-content>
                <v-list-item-title class="d-flex align-center">
                  <span>{{ item.city }}</span>
                  <span class="ml-auto pl-4">{{ item.time }}</span>
                </v-list-item-title>
                <v-list-item-subtitle class="d-flex align-center caption">
                  <span>
                    {{ item.zone }}
                    <template v-if="item.country">
                      · {{ item.country }}
                    </template>
                  </span>
                  <span class="ml-auto pl-4">{{ item.offset }}</span>
                </v-list-item-subtitle>
              </v-list-item-content>
            </template>
          </v-autocomplete>
          <div class="mt-8">
            <v-btn
              depressed
              @click="updateTimezone"
              :loading="isSavingTimezone"
            >
              Save
            </v-btn>
          </div>
        </v-card-text>
      </v-col>
    </v-row>

    <v-divider class="my-8"></v-divider>

    <v-card flat>
      <v-card-title class="pb-2">Account Logo</v-card-title>
      <upload-logo
        v-if="store"
        :item="store"
        class="mx-5 mt-2"
        style="max-width: 500px"
      ></upload-logo>
      <v-btn depressed @click="updateLogo" class="mt-5 ml-5 mb-4">Save</v-btn>
    </v-card>

    <v-divider class="ml-6"></v-divider>
  </div>
</template>

<script>
  import { globalErrorShow } from '@/utils/utils';
  import { mapGetters, mapActions } from 'vuex';
  import { formInputRules } from '@/utils/utils';
  import { buildTimezoneItems, matchesTimezone } from '@/utils/timezoneOptions';
  import UploadLogo from '@/components/store/admin-settings/account-options/UploadLogo.vue';

  export default {
    components: {
      UploadLogo,
    },
    data() {
      return {
        name: '',
        store: null,
        rules: formInputRules,
        isSaving: false,
        timezone: '',
        isSavingTimezone: false,
        // Bumped on a timer while the picker is open so the listed local times
        // stay current.
        tzTick: Date.now(),
        tzTimer: null,
        dateFormat: '',
        dateFormats: [
          { value: '', label: 'Select' },
          { value: 'US', label: 'US (MM/DD/YY)' },
          { value: 'European', label: 'European (DD/MM/YY)' },
          { value: 'ISO', label: 'ISO (YYYY-MM-DD)' },
        ],
      };
    },
    computed: {
      ...mapGetters(['storeId', 'storeDateFormat']),
      timezoneItems() {
        return buildTimezoneItems(new Date(this.tzTick), this.timezone);
      },
    },
    methods: {
      ...mapActions(['setStore', 'setLoading']),
      async fetchStore() {
        const vm = this;
        try {
          const resp = await vm.$http.get(`/stores/${vm.storeId}`);
          vm.setStore(resp.data);
          if (resp.data) {
            vm.name = resp.data.name;
            vm.store = resp.data;
            vm.timezone = resp.data.timezone || '';
          }
        } catch (error) {
          globalErrorShow(vm, error);
          return null;
        }
      },
      async updateDateFormat() {
        const vm = this;
        vm.isSaving = true;
        try {
          await vm.$http.put(`/stores/date-format/${vm.storeId}`, {
            dateFormat: vm.dateFormat,
          });
          const obj = {
            message: 'Date Format updated',
            color: 'info',
          };
          await vm.fetchStore();
          vm.$root.openSnackbar(obj);
        } catch (error) {
          globalErrorShow(vm, error);
        }
        vm.isSaving = false;
      },
      filterTimezone(item, queryText) {
        return matchesTimezone(item, queryText);
      },
      startTimezoneClock() {
        if (this.tzTimer) return;
        this.tzTick = Date.now();
        this.tzTimer = setInterval(() => {
          this.tzTick = Date.now();
        }, 30000);
      },
      stopTimezoneClock() {
        if (!this.tzTimer) return;
        clearInterval(this.tzTimer);
        this.tzTimer = null;
      },
      async updateTimezone() {
        const vm = this;
        vm.isSavingTimezone = true;
        try {
          await vm.$http.put(`/stores/timezone/${vm.storeId}`, {
            timezone: vm.timezone || '',
          });
          await vm.fetchStore();
          vm.$root.openSnackbar({ message: 'Timezone updated', color: 'info' });
        } catch (error) {
          globalErrorShow(vm, error);
        }
        vm.isSavingTimezone = false;
      },
      async updateStoreName() {
        const vm = this;
        try {
          await vm.$http.put(`/stores/name/${vm.storeId}`, {
            name: vm.name,
          });
          const obj = {
            message: 'Store name updated',
            color: 'info',
          };
          vm.$root.openSnackbar(obj);
          vm.setLoading(true);
          localStorage.removeItem('storeName');
          location.reload();
        } catch (error) {
          globalErrorShow(vm, error);
        }
      },
      async updateLogo() {
        const vm = this;
        try {
          if (typeof vm.store.logo === 'object') {
            const resp = await vm.handleImgUpload(vm.store.logo);
            if (resp && resp.imgUrl) {
              vm.store.logo = resp.imgUrl;
            } else {
              vm.store.logo = '';
            }
          }
          await vm.$http.put(`/stores/logo/${vm.storeId}`, {
            logo: vm.store.logo,
          });
          const obj = {
            message: 'Store logo updated',
            color: 'info',
          };
          vm.$root.openSnackbar(obj);
          vm.setLoading(true);
          location.reload();
        } catch (error) {
          globalErrorShow(vm, error);
        }
      },
      async handleImgUpload(imagetobeuploaded) {
        const vm = this;
        const options = {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        };
        try {
          const formData = new FormData();
          formData.append('image', imagetobeuploaded);
          const resp = await vm.$http.post(
            '/garment/upload-image',
            formData,
            options
          );
          if (resp.status >= 200 && resp.status < 400 && resp.data.imgUrl) {
            const obj = {
              message: 'Image has been uploaded',
              color: 'info',
            };
            vm.$root.openSnackbar(obj);
            return resp.data;
          } else {
            const obj = {
              message: 'Error uploading image',
              color: 'error',
            };
            vm.$root.openSnackbar(obj);
            return false;
          }
        } catch (error) {
          const obj = {
            message:
              'Error: Image exceeds the maximum file size of 7 megabytes',
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
    },
    watch: {
      storeDateFormat() {
        this.dateFormat = this.storeDateFormat;
      },
    },
    async mounted() {
      await this.fetchStore();
      this.dateFormat = this.storeDateFormat;
    },
    beforeDestroy() {
      this.stopTimezoneClock();
    },
  };
</script>
