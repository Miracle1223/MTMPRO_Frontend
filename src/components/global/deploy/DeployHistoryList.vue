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
    <v-card-text>
      <v-data-table
        :headers="headers"
        :items="deployHistories ? deployHistories : []"
        :items-per-page="-1"
        sort-by="name"
        :loading="deployHistories === null"
        no-data-text="No supplier exist"
        :search="search"
        :mobile-breakpoint="200"
      >
        <template v-slot:top>
          <v-toolbar flat color="white">
            <v-col class="pa-0">
              <v-text-field
                v-model="search"
                label="Search"
                hide-details
                outlined
                single-line
                dense
              ></v-text-field>
            </v-col>
          </v-toolbar>
        </template>

        <!-- <template v-slot:[`item.name`]="{ item }">
        <v-avatar size="36px">
          <img alt="Avatar" :src="item.imgUrl" />
        </v-avatar>
        <div class="ml-5 d-inline-block">{{ item.name }}</div>
      </template> -->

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
          { text: 'Name', value: 'name' },
          { text: '', value: 'action', align: 'right' },
        ],
        search: '',
        editedIndex: -1,
        allStores: null,
      };
    },
    async created() {
      await this.getData();
    },
    methods: {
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
