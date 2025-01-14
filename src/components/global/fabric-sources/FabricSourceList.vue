<template>
  <v-card>
    <v-card-title class="headline">
      <v-row>
        <v-col>CMT Fabric Suppliers</v-col>
        <v-spacer></v-spacer>
        <v-col class="text-end" v-if="this.$auth.isGlobalAdmin">
          <v-btn
            id="create-fabric-source-button"
            color="primary"
            @click="allStores = []"
          >
            Add Supplier
          </v-btn>
        </v-col>
      </v-row>
    </v-card-title>
    <v-card-text>
      <v-data-table
        :headers="headers"
        :items="fabricSources ? fabricSources : []"
        :items-per-page="-1"
        sort-by="name"
        :loading="fabricSources === null"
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
          <v-btn @click="editFabricSource(item)" small depressed>
            <v-icon left>mdi-pencil</v-icon>
            Edit
          </v-btn>
        </template>
      </v-data-table>

      <fabric-source-modal
        activator="#create-fabric-source-button"
        :selectedStores="allStores"
        @newFabricSourceCreated="newFabricSourceCreated"
        @fabricSourceUpdated="fabricSourceUpdated"
        ref="modal"
      ></fabric-source-modal>
    </v-card-text>
  </v-card>
</template>

<script lang="ts">
  import FabricSourceModal from '@/components/global/fabric-sources/FabricSourceModal.vue';

  export default {
    components: {
      FabricSourceModal,
    },
    data() {
      return {
        fabricSources: null,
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
        this.fabricSources = null;
        const vm = this;
        try {
          const resp = await vm.$http.get('/fabric-sources?fromGlobal=1');
          this.fabricSources = resp.data;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      newFabricSourceCreated(fabricSource) {
        this.fabricSources.push(fabricSource);
      },
      fabricSourceUpdated(fabricSource) {
        const fabricSourceObj = {
          id: fabricSource.id,
          name: fabricSource.name,
          isGlobal: fabricSource.isGlobal,
        };
        Object.assign(this.fabricSources[this.editedIndex], fabricSourceObj);
        this.getData();
      },
      async editFabricSource(fabricSource) {
        this.editedIndex = this.fabricSources.indexOf(fabricSource);
        const editingFabricSource = Object.assign({}, fabricSource);
        await this.getAllStores(fabricSource.id);
        this.$refs.modal.open(editingFabricSource);
      },
      async getAllStores(fabricSourceId) {
        try {
          const resp = await this.$http.get(
            `fabric-sources/stores/${fabricSourceId}`
          );
          this.allStores = resp.data;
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
