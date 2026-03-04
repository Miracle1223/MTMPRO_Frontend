<template>
  <div>
    <v-row>
      <v-col class="col-md-6">
        <v-card-title class="pb-2">Import Customers</v-card-title>
        <v-card-text class="pt-3">
          <div class="d-flex align-center mb-6">
            <v-btn @click="$refs.importModal.open()" color="primary">
              Start Import
            </v-btn>
          </div>
        </v-card-text>
      </v-col>
    </v-row>

    <!-- Previous Imports Section -->
    <v-row>
      <v-col class="col-md-12">
        <div v-if="!loading && importDetails.length === 0" class="pl-6">
          <p class="text-subtitle-1 font-italic">No customers imported yet.</p>
        </div>

        <div v-else>
          <v-card-title class="pb-2">Previous Imports</v-card-title>

          <v-data-table
            :headers="headers"
            :items="importDetails"
            :loading="loading"
            sort-by="createdDate"
            class="elevation-1 pl-6"
          >
            <template v-slot:item.createdDate="{ item }">
              <DateSpan :date="item.createdDate" />
            </template>

            <template v-slot:item.importedCustomersCount="{ item }">
              {{ item.importedCustomersCount }}
            </template>
            <template v-slot:item.duplicateCount="{ item }">
              {{
                item.skippedDuplicateEmailCount + item.skippedDuplicateNameCount
              }}
            </template>
            <template v-slot:item.failedCount="{ item }">
              {{ item.failedCount }}
            </template>

            <template v-slot:item.user="{ item }">
              {{ item.user }}
            </template>
          </v-data-table>
        </div>
      </v-col>
    </v-row>

    <import-modal
      ref="importModal"
      @import-finished="fetchImportDetails"
    ></import-modal>
  </div>
</template>

<script lang="ts">
  import { mapGetters } from 'vuex';
  import ImportModal from './ImportModal.vue';
  import DateSpan from '@/components/utility/DateSpan.vue';

  export default {
    components: {
      ImportModal,
      DateSpan,
    },
    computed: {
      ...mapGetters(['storeId']),
    },
    data() {
      return {
        importDetails: [],
        loading: false,
        headers: [
          { text: 'Date', value: 'createdDate', sortable: true },
          {
            text: 'Successful Records',
            value: 'importedCustomersCount',
            sortable: false,
          },
          {
            text: 'Duplicates Rejected',
            value: 'duplicateCount',
            sortable: false,
          },
          { text: 'Failed Records', value: 'failedCount', sortable: false },
          { text: 'User', value: 'user', sortable: false },
        ],
      };
    },
    methods: {
      async fetchImportDetails() {
        try {
          this.loading = true;
          const storeId = this.storeId;
          const response = await this.$http.get(`/import-details/${storeId}`);
          this.importDetails = response.data || [];
        } catch (error) {
          console.error('Error fetching import details:', error);
        } finally {
          this.loading = false;
        }
      },
    },

    mounted() {
      this.fetchImportDetails();
    },
  };
</script>
