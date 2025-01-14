<template>
  <v-container>
    <v-card flat>
      <v-card-title class="headline">Manufacturer Portals</v-card-title>
      <v-card-text class="pt-5">
        <v-data-table
          :headers="headers"
          :items="portals ? portals : []"
          :items-per-page="-1"
          sort-by="id"
          :sort-desc="true"
          :loading="portals === null"
          no-data-text="No Manufacturer portals exist"
          :search="search"
          hide-default-footer
        >
          <template v-slot:top>
            <div class="d-flex flex-row">
              <div class="d-flex">
                <v-text-field
                  autofocus
                  v-model="search"
                  prepend-inner-icon="mdi-magnify"
                  style="width: 280px"
                  outlined
                  dense
                ></v-text-field>
              </div>
              <v-btn
                color="success"
                class="d-flex ml-auto"
                depressed
                @click="$refs.modal.open()"
                dark
              >
                <v-icon left size="18">mdi-rocket-launch</v-icon>
                Create Portal
              </v-btn>
            </div>
          </template>

          <template v-slot:[`item.action`]="{ item }">
            <div class="float-right">
              <v-btn
                small
                depressed
                class="mr-2"
                @click="handleClickSetting(item)"
              >
                <v-icon left size="15" color="grey darken-1">mdi-cog</v-icon>
                Settings
              </v-btn>
              <v-btn small depressed @click="navToPortal(item)">
                <v-icon small left color="grey darken-1">mdi-login</v-icon>
                Manage
              </v-btn>
            </div>
          </template>
        </v-data-table>

        <add-portal-modal @created="getPortals" ref="modal"></add-portal-modal>
      </v-card-text>
    </v-card>
  </v-container>
</template>

<script lang="ts">
  import AddPortalModal from '@/components/global/manufacturer-portals/AddPortalModal.vue';
  import { mapActions } from 'vuex';
  import mixin from '@/utils/mixin';

  export default {
    mixins: [mixin],
    components: {
      AddPortalModal,
    },
    data() {
      return {
        portals: null,
        headers: [
          { text: 'ID', value: 'id' },
          { text: 'Name', value: 'name' },
          { text: '', value: 'action', align: 'right' },
        ],
        manufacturers: [],
        search: '',
        editedIndex: -1,
        allStores: null,
      };
    },
    created() {
      this.getPortals();
      this.getManufacturers();
    },
    methods: {
      ...mapActions(['setPortalId']),
      async getPortals() {
        this.portals = null;
        const vm = this;
        try {
          const resp = await vm.$http.get('/m/portals');
          vm.portals = resp.data;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async getManufacturers() {
        const vm = this;
        try {
          const resp = await vm.$http.get('/manufacturers?fromGlobal=1');
          vm.manufacturers = resp.data;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      navToPortal(portal) {
        this.setPortalId(portal.id);
        localStorage.removeItem('storeIdLocal');
        localStorage.setItem('portalIdLocal', portal.id);
        this.$router.push('/m/dashboard');
      },
      handleClickSetting(item) {
        this.$refs.modal.open(item);
      },
    },
  };
</script>

<style scoped lang="scss"></style>
