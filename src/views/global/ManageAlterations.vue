<template>
  <v-container>
    <v-card>
      <v-card-title class="headline">
        <v-row>
          <v-col>Manage Alterations</v-col>
        </v-row>
      </v-card-title>
      <v-card-text>
        <v-data-table
          :headers="headers"
          :items="garmentTypes ? garmentTypes : []"
          :items-per-page="-1"
          item-key="name"
          :loading="garmentTypes === null"
          no-data-text="No Garment Types exist"
          :search="search"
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
          <template v-slot:[`item.name`]="{ item }">
            <span v-if="!item.garmentTypeData">{{ item.name }}</span>
            <span v-else>
              {{ item.name }}
              <span>
                (
                <span v-for="(gar, index) in item.garmentTypeData" :key="index">
                  {{ gar.name }}
                  <span v-if="index !== item.garmentTypeData.length - 1">
                    ,&nbsp;
                  </span>
                </span>
                )
              </span>
            </span>
          </template>
          <template v-slot:[`item.action`]="{ item }">
            <v-btn
              class="float-right primary--text"
              v-if="!item.garmentTypeData"
              @click.stop="manageDefaultTemplate(item)"
              elevation="1"
              small
            >
              <v-icon left size="13">mdi-cog</v-icon>
              Manage
            </v-btn>
          </template>
        </v-data-table>
      </v-card-text>
    </v-card>
    <edit-alteration-modal ref="editAlterationModal"></edit-alteration-modal>
  </v-container>
</template>

<script>
  import EditAlterationModal from '@/components/global/alterations/EditAlterationModal.vue';
  import { mapActions } from 'vuex';

  export default {
    props: {
      to: String,
    },
    components: {
      EditAlterationModal,
    },
    data() {
      return {
        headers: [
          { text: 'S No', value: 'sNo' },
          { text: 'Garment Type', value: 'name' },
          { text: '', value: 'action' },
        ],
        search: '',
        garmentTypes: null,
        manufacturer: null,
        garmentType: null,
      };
    },
    async created() {
      this.setLoading(true);
      try {
        await this.getGarmentTypes();
        this.setLoading(false);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: 'error',
        };
        vm.$root.openSnackbar(obj);
      }
    },
    methods: {
      ...mapActions(['setLoading']),
      manageDefaultTemplate(gt) {
        this.$refs.editAlterationModal.open(gt);
      },
      addNewGT(gt) {
        this.garmentTypes.push(gt);
        this.getGarmentTypes();
      },
      async getGarmentTypes() {
        const resp = await this.$http.get('/garment-types');
        this.garmentTypes = resp.data.filter((item) => {
          return !item.garmentTypeData;
        });
        this.garmentTypes.forEach((element, index) => {
          element['sNo'] = ++index;
        });
      },
    },
  };
</script>

<style scoped lang="scss">
  .new-gt-card {
    height: 100%;
    display: flex;
    flex-direction: column;
  }

  // ::v-deep .icon-card-icon {
  //   flex-grow: 1;
  // }
</style>
