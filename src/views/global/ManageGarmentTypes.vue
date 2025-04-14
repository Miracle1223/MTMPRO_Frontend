<template>
  <v-container>
    <v-card>
      <v-card-title class="headline">
        <v-row>
          <v-col>Manage Garment Types</v-col>
          <v-spacer></v-spacer>
          <v-col class="text-end">
            <v-btn id="new-garment-type" color="primary">
              <v-icon left>mdi-tshirt-v</v-icon>
              New Garment Type
            </v-btn>
          </v-col>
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
          <template v-slot:[`item.formAvailable`]="{ item }">
            <span v-if="item.length">
              <v-icon>mdi-check-circle</v-icon>
            </span>
          </template>
          <template v-slot:[`item.action`]="{ item }">
            <v-btn
              class="float-right"
              v-if="!item.garmentTypeData"
              @click.stop="manageDefaultTemplate(item)"
              depressed
              small
            >
              <v-icon left>mdi-pencil</v-icon>
              Default Form
            </v-btn>
          </template>
        </v-data-table>
      </v-card-text>
      <create-garment-type-modal
        activator="#new-garment-type"
        @gtCreated="addNewGT"
        :garmentTypes="garmentTypes"
      ></create-garment-type-modal>
    </v-card>
    <manage-template
      ref="mt"
      @field-update="updateGarment"
      @closed="$router.push('/garment-types')"
    ></manage-template>
  </v-container>
</template>

<script>
  import CreateGarmentTypeModal from '@/components/global/garmentTypes/CreateGarmentTypeModal';
  import ManageTemplate from '@/components/form-builder/DialogFormBuilder.vue';
  import { mapActions } from 'vuex';
  import { globalErrorShow } from '@/utils/utils';
  export default {
    props: {
      to: String,
    },
    components: {
      CreateGarmentTypeModal,
      ManageTemplate,
    },
    data() {
      return {
        headers: [
          { text: 'S No', value: 'sNo' },
          { text: 'Garment Type', value: 'name' },
          { text: 'Form Available', value: 'formAvailable' },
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
        globalErrorShow(this, error);
      }
    },
    methods: {
      ...mapActions(['setLoading']),
      manageDefaultTemplate(gt) {
        this.$router.push('/garment-types/edit');
        this.$refs.mt.open(gt);
      },
      addNewGT(gt) {
        this.garmentTypes.push(gt);
        this.getGarmentTypes();
      },
      async getGarmentTypes() {
        try {
          const resp = await this.$http.get('/garment-types');
          this.garmentTypes = resp.data;
          this.garmentTypes.forEach((element, index) => {
            element['sNo'] = ++index;
          });
        } catch (error) {
          throw error;
        }
      },
      updateGarment(updatedGarment) {
        if (!updatedGarment.id) return;
        const garment = this.garmentTypes.find(
          (gar) => gar.id === updatedGarment.id
        );
        if (garment) Object.assign(garment, updatedGarment);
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
