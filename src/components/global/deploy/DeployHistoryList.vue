<template>
  <v-card>
    <v-card-title class="headline">
      <v-row>
        <v-col>Deploy versions</v-col>
        <v-spacer></v-spacer>
        <v-col class="text-end" v-if="this.$auth.isGlobalAdmin">
          <v-btn color="primary" @click="addNewDeployVersion">
            Add New Deploy Version
          </v-btn>
        </v-col>
      </v-row>
    </v-card-title>
    <v-card-text class="pb-0">
      <v-alert dense text type="info" class="mb-0">
        All dates are displayed in Eastern Time (ET).
      </v-alert>
    </v-card-text>
    <v-card-text>
      <v-data-table
        :headers="headers"
        :items="filteredHistories"
        :items-per-page="-1"
        sort-by="name"
        :sort-desc="true"
        :loading="deployHistories === null"
        no-data-text="No deploy versions found"
        :mobile-breakpoint="200"
      >
        <template v-slot:top>
          <v-toolbar flat color="white">
            <v-row dense>
              <v-col cols="12" sm="5">
                <v-menu
                  v-model="fromMenu"
                  :close-on-content-click="false"
                  offset-y
                >
                  <template v-slot:activator="{ on, attrs }">
                    <v-text-field
                      :value="dateFrom"
                      label="From Date"
                      prepend-inner-icon="mdi-calendar"
                      readonly
                      clearable
                      outlined
                      dense
                      hide-details
                      v-bind="attrs"
                      v-on="on"
                      @click:clear="dateFrom = null"
                    ></v-text-field>
                  </template>
                  <v-date-picker
                    v-model="dateFrom"
                    no-title
                    @input="fromMenu = false"
                  ></v-date-picker>
                </v-menu>
              </v-col>
              <v-col cols="12" sm="5">
                <v-menu
                  v-model="toMenu"
                  :close-on-content-click="false"
                  offset-y
                >
                  <template v-slot:activator="{ on, attrs }">
                    <v-text-field
                      :value="dateTo"
                      label="To Date"
                      prepend-inner-icon="mdi-calendar"
                      readonly
                      clearable
                      outlined
                      dense
                      hide-details
                      v-bind="attrs"
                      v-on="on"
                      @click:clear="dateTo = null"
                    ></v-text-field>
                  </template>
                  <v-date-picker
                    v-model="dateTo"
                    no-title
                    @input="toMenu = false"
                  ></v-date-picker>
                </v-menu>
              </v-col>
              <v-col cols="12" sm="2" class="d-flex align-center">
                <v-btn
                  text
                  small
                  @click="
                    dateFrom = null;
                    dateTo = null;
                  "
                >
                  Clear
                </v-btn>
              </v-col>
            </v-row>
          </v-toolbar>
        </template>

        <template v-slot:[`item.name`]="{ item }">
          {{ formatDate(item.name) }}
        </template>

        <template
          v-slot:[`item.action`]="{ item }"
          v-if="this.$auth.isGlobalAdmin"
        >
          <!-- <v-btn @click="editFabricSource(item)" small depressed>
            <v-icon left> mdi-pencil </v-icon>
            Edit
          </v-btn> -->
        </template>
      </v-data-table>
    </v-card-text>
  </v-card>
</template>

<script lang="ts">
  export default {
    data() {
      return {
        deployHistories: null,
        headers: [
          { text: 'Date', value: 'name' },
          { text: 'Added By', value: 'addedBy' },
          { text: '', value: 'action', align: 'right' },
        ],
        dateFrom: null,
        dateTo: null,
        fromMenu: false,
        toMenu: false,
        editedIndex: -1,
        allStores: null,
      };
    },
    computed: {
      filteredHistories() {
        if (!this.deployHistories) return [];
        return this.deployHistories.filter((item) => {
          const itemDate = new Date(item.name);
          if (this.dateFrom) {
            const from = new Date(this.dateFrom + 'T00:00:00');
            if (itemDate < from) return false;
          }
          if (this.dateTo) {
            const to = new Date(this.dateTo + 'T23:59:59');
            if (itemDate > to) return false;
          }
          return true;
        });
      },
    },
    async created() {
      await this.getData();
    },
    methods: {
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
        return `${get('day')}/${get('month')}/${get('year')} ${get(
          'hour'
        )}:${get('minute')} ${get('dayPeriod')}`;
      },
      async getData() {
        this.deployHistories = null;
        const vm = this;
        try {
          const resp = await vm.$http.get('/deploy-history');
          this.deployHistories = resp.data;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async addNewDeployVersion() {
        try {
          await this.$http.post('/deploy-history/generate');
          const obj = {
            message: 'New version deployed.',
            color: 'info',
          };
          this.$root.openSnackbar(obj);
          this.getData();
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }
      },
    },
  };
</script>

<style scoped lang="scss"></style>
