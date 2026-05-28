<template>
  <v-card>
    <div class="d-flex align-center">
      <v-card-title class="headline w-100">Domains</v-card-title>
      <div class="ml-auto pt-4 pr-6">
        <v-btn color="primary" @click="$refs.addDomainModal.open()">
          <v-icon left size="16">mdi-plus</v-icon>
          Add Domain
        </v-btn>
      </div>
    </div>
    <v-card-text>
      <v-data-table
        :headers="headers"
        :items="domains || []"
        :options.sync="tableOptions"
        :server-items-length="totalDomains"
        :loading="loading"
        no-data-text="No business domains found"
        :mobile-breakpoint="200"
        :footer-props="{ 'items-per-page-options': [10, 25, 50] }"
      >
        <template v-slot:top>
          <v-toolbar flat color="white">
            <v-text-field
              v-model="search"
              prepend-inner-icon="mdi-magnify"
              label="Search domains"
              single-line
              hide-details
              outlined
              dense
              clearable
              @input="onSearchInput"
            ></v-text-field>
          </v-toolbar>
        </template>

        <template v-slot:[`item.classification`]="{ item }">
          <v-menu offset-y>
            <template v-slot:activator="{ on, attrs }">
              <v-chip
                :color="getClassificationColor(item.classification)"
                dark
                small
                v-bind="attrs"
                v-on="on"
                :disabled="updatingId === item.id"
                style="cursor: pointer"
              >
                {{ getClassificationLabel(item.classification) }}
                <v-icon right small>mdi-menu-down</v-icon>
              </v-chip>
            </template>
            <v-list dense>
              <v-list-item
                v-for="option in classificationOptions"
                :key="option.value"
                @click="updateClassification(item, option.value)"
              >
                <v-list-item-title>{{ option.text }}</v-list-item-title>
              </v-list-item>
            </v-list>
          </v-menu>
        </template>

        <template v-slot:[`item.createdAt`]="{ item }">
          {{ formatDate(item.createdAt) }}
        </template>
      </v-data-table>
    </v-card-text>

    <add-domain-modal
      ref="addDomainModal"
      :classification-options="classificationOptions"
      @created="getData"
    />
  </v-card>
</template>

<script lang="ts">
  import { globalErrorShow } from '@/utils/utils';
  import AddDomainModal from './AddDomainModal.vue';

  export default {
    components: { AddDomainModal },
    data() {
      return {
        domains: null,
        totalDomains: 0,
        loading: false,
        search: '',
        updatingId: null,
        searchTimeout: null,
        tableOptions: {
          page: 1,
          itemsPerPage: 25,
          sortBy: [],
          sortDesc: [],
          groupBy: [],
          groupDesc: [],
          multiSort: false,
          mustSort: false,
        },
        headers: [
          { text: 'Domain', value: 'domain' },
          { text: 'Status', value: 'classification', sortable: false },
          { text: 'Created', value: 'createdAt', sortable: false },
        ],
        classificationOptions: [
          { text: 'Clothing Retailer', value: 0 },
          { text: 'Garment Manufacturer', value: 1 },
          { text: 'Fabric/Textile Supplier', value: 2 },
          { text: '404/Error', value: 3 },
          { text: 'Coming Soon/Parked', value: 4 },
          { text: 'None of the Above', value: 5 },
          { text: 'Admin Blocked', value: 6 },
          { text: 'Admin Validated', value: 7 },
        ],
      };
    },
    watch: {
      tableOptions() {
        this.getData();
      },
    },
    beforeDestroy() {
      clearTimeout(this.searchTimeout);
    },
    methods: {
      getClassificationColor(value) {
        if (value === 0 || value === 7) return 'success';
        if (value === 6) return 'error';
        return 'grey';
      },
      getClassificationLabel(value) {
        const option = this.classificationOptions.find(
          (o) => o.value === value
        );
        return option ? option.text : 'Unknown';
      },
      formatDate(isoString) {
        if (!isoString) return '';
        const parts = new Intl.DateTimeFormat('en-US', {
          timeZone: 'America/New_York',
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        }).formatToParts(new Date(isoString));
        const get = (type) => parts.find((p) => p.type === type)?.value ?? '';
        return `${get('month')}/${get('day')}/${get('year')} ${get(
          'hour'
        )}:${get('minute')} ${get('dayPeriod')}`;
      },
      onSearchInput() {
        clearTimeout(this.searchTimeout);
        this.searchTimeout = setTimeout(() => {
          this.tableOptions.page = 1;
          this.getData();
        }, 400);
      },
      async getData() {
        this.loading = true;
        try {
          const params: any = {
            page: this.tableOptions.page,
            limit: this.tableOptions.itemsPerPage,
          };
          if (this.search) {
            params.search = this.search;
          }
          const resp = await this.$http.get('/business-domains', { params });
          this.domains = resp.data.data;
          this.totalDomains = resp.data.total;
        } catch (error) {
          globalErrorShow(this, error);
        } finally {
          this.loading = false;
        }
      },
      async updateClassification(item, newClassification) {
        this.updatingId = item.id;
        try {
          await this.$http.patch(
            `/business-domains/${item.id}/classification`,
            { classification: newClassification }
          );
          item.classification = newClassification;
          const obj = {
            message: `Domain "${
              item.domain
            }" updated to ${this.getClassificationLabel(newClassification)}`,
            color: 'info',
          };
          this.$root.openSnackbar(obj);
        } catch (error) {
          globalErrorShow(this, error);
        } finally {
          this.updatingId = null;
        }
      },
    },
  };
</script>

<style scoped lang="scss"></style>
