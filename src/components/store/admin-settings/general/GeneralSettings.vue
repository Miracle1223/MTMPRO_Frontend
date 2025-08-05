<template>
  <div>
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
    <v-divider class="ml-6"></v-divider>
  </div>
</template>

<script>
  import { mapGetters, mapActions } from 'vuex';

  export default {
    data() {
      return {
        isSaving: false,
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
    },
    methods: {
      ...mapActions(['setStore']),
      async fetchStore() {
        const vm = this;
        try {
          const resp = await vm.$http.get(`/stores/${vm.storeId}`);
          vm.setStore(resp.data);
        } catch (error) {
          return null;
        }
      },
      async updateDateFormat() {
        const vm = this;
        vm.isSaving = true;
        try {
          const resp = await vm.$http.put(`/stores/date-format/${vm.storeId}`, {
            dateFormat: vm.dateFormat,
          });
          const obj = {
            message: 'Date Format updated',
            color: 'info',
          };
          await vm.fetchStore();
          vm.$root.openSnackbar(obj);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
        vm.isSaving = false;
      },
    },
    watch: {
      storeDateFormat() {
        this.dateFormat = this.storeDateFormat;
      },
    },
    mounted() {
      const vm = this;
      vm.dateFormat = vm.storeDateFormat;
    },
  };
</script>
