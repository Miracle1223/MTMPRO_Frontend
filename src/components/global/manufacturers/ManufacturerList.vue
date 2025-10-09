<template>
  <v-container>
    <v-card flat>
      <v-card-title class="headline d-flex align-center">
        Manufacturers
        <v-btn
          v-if="this.$auth.isGlobalAdmin"
          @click="$refs.modal.open(null)"
          color="primary"
          class="ml-auto"
        >
          Add Manufacturer
        </v-btn>
      </v-card-title>
      <v-card-text class="pt-4">
        <v-data-table
          :headers="headers"
          :items="manufacturers ? manufacturers : []"
          :items-per-page="-1"
          sort-by="name"
          :loading="manufacturers === null"
          no-data-text="No manufacturers exist"
          :search="search"
          :mobile-breakpoint="200"
        >
          <template v-slot:top>
            <v-text-field
              v-model="search"
              label="Search"
              outlined
              single-line
              dense
              autofocus
              style="max-width: 280px"
              prepend-inner-icon="mdi-magnify"
            ></v-text-field>
          </template>
          <!-- <template v-slot:[`item.name`]="{ item }">
          <v-avatar size="36px">
            <img alt="Avatar" :src="item.imgUrl" />
          </v-avatar>
          <div class="ml-5 d-inline-block">{{ item.name }}</div>
        </template> -->
          <template v-slot:[`item.isSearchable`]="{ item }">
            <v-icon
              class="pr-2"
              size="20"
              color="grey lighten-1"
              v-if="item.isSearchable"
            >
              mdi-check-circle
            </v-icon>
          </template>
          <template v-slot:[`item.isGlobal`]="{ item }">
            <v-icon
              class="pr-2"
              size="20"
              color="grey lighten-1"
              v-if="item.isGlobal"
            >
              mdi-check-circle
            </v-icon>
          </template>
          <template v-slot:[`item.orderFormType`]="{ item }">
            <span>
              <span v-if="item.hasPreloadCustomForm">Preloaded Custom</span>
              <span v-else-if="item.hasManagedForms">Managed</span>
              <span v-else>Default</span>
            </span>
          </template>
          <template
            v-slot:[`item.action`]="{ item }"
            v-if="this.$auth.isGlobalAdmin"
          >
            <v-icon
              class="pr-2"
              size="20"
              color="grey lighten-1"
              v-if="item.ActiveStatus"
            >
              mdi-check-circle
            </v-icon>
            <v-icon size="20" v-else color="success" class="pr-2">
              mdi-checkbox-blank-circle-outline
            </v-icon>
            <v-btn
              @click="$router.push(`/manufacturers/${item.id}`)"
              small
              elevation="1"
            >
              <v-icon left size="13">mdi-cog</v-icon>
              Settings
            </v-btn>
          </template>
        </v-data-table>
        <manufacturer-modal
          :editingManu="editingManu"
          :emails="emails"
          :selectedStores="allStores"
          @newManufacturerCreated="newManufacturerCreated"
          @manufacturerUpdated="manufacturerUpdated"
          ref="modal"
        ></manufacturer-modal>
      </v-card-text>
    </v-card>
  </v-container>
</template>

<script lang="ts">
  import ManufacturerModal from '@/components/global/manufacturers/ManufacturerModal.vue';

  export default {
    components: {
      ManufacturerModal,
    },
    data() {
      return {
        manufacturers: null,
        headers: [
          { text: 'Name', value: 'name' },
          { text: 'Searchable', value: 'isSearchable', align: 'center' },
          { text: 'Global', value: 'isGlobal', align: 'center' },
          { text: 'Form Type', value: 'orderFormType', align: 'center' },
          { text: 'Portal', value: 'portalName', align: 'center' },
          { text: 'Retailers', value: 'storeCount', align: 'center' },
          { text: '', value: 'action', align: 'right' },
        ],
        search: '',
        editedIndex: -1,
        editingManu: null,
        emails: null,
        allStores: null,
      };
    },
    async created() {
      await this.getData();
    },
    methods: {
      async getData() {
        this.manufacturers = null;
        const vm = this;
        try {
          const resp = await vm.$http.get('/manufacturers?fromGlobal=1');
          resp.data.forEach((el) => {
            el.portalId = el.portal ? el.portal.id : null;
            el.portalName = el.portal ? el.portal.name : '';
          });
          this.manufacturers = resp.data;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      newManufacturerCreated(manu) {
        this.manufacturers.push(manu);
      },
      manufacturerUpdated(manu) {
        const manuObj = {
          id: manu.id,
          name: manu.name,
          displayName: manu.displayName,
          imgUrl: manu.imgUrl,
          isGlobal: manu.isGlobal,
          storeId: manu.store ? manu.store.id : null,
        };
        Object.assign(this.manufacturers[this.editedIndex], manuObj);
        this.getData();
      },
      async editManu(manu) {
        const storeId = manu.store ? manu.store.id : null;
        this.editedIndex = this.manufacturers.indexOf(manu);
        const editingManu = Object.assign({}, manu);
        await this.getEmails(storeId, manu.id);
        await this.getAllStores(manu.id);
        this.$refs.modal.open(editingManu);
      },
      async getAllStores(payload) {
        try {
          const resp = await this.$http.get(`manufacturers/stores/${payload}`);
          this.allStores = resp.data;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }
      },
      async getEmails(storeId, param) {
        try {
          const resp = await this.$http.get(
            `/manufacturers/email/${storeId}/${param}`
          );
          this.emails = resp.data;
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
