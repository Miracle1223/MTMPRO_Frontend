<template>
  <div>
    <v-card flat>
      <v-card-title class="headline pb-2">Alterations</v-card-title>
      <v-card-text v-if="isAltsEnabled">
        Customize alteration options for different garment types.
      </v-card-text>
      <v-card-text
        class="pa-3 mx-6 mt-3 mb-8"
        style="background: #eff9ff; border-bottom: #4b9ed6 2px solid"
        v-if="!isAltsEnabled"
      >
        <div>
          <v-btn
            dark
            color="#4b9ed6"
            depressed
            class="mb-1"
            @click="$refs.upgradeModal.open()"
          >
            <v-icon size="18" left>mdi-arrow-up-bold-circle</v-icon>
            Upgrade
          </v-btn>
        </div>
        <div class="mt-3">
          <ul>
            <li>Easily create alteration tickets for any garment in MTMPRO</li>
            <li>Customize the way alteration items print on your tickets</li>
            <li>Add photographs and notes to your alteration records</li>
            <li>Instatly print alteration ticket PDFs</li>
            <li>
              Set due dates and rush statuses to track alteration using the
              Calendar feature
            </li>
          </ul>
          <!-- <div class="mt-3">
            <router-link :to="'/help/3'">Learn more</router-link>
          </div> -->
        </div>
      </v-card-text>

      <v-card flat :disabled="!isAltsEnabled">
        <v-card-text class="pt-2">
          <v-data-table
            :headers="headers"
            hide-default-header
            :items="garmentTypes ? garmentTypes : []"
            :items-per-page="-1"
            sort-by="name"
            :loading="garmentTypes === null"
            no-data-text="Add an Order Form to view garment types here."
            :mobile-breakpoint="200"
            hide-default-footer
          >
            <template v-slot:[`item.action`]="{ item }">
              <v-btn
                small
                elevation="1"
                id="manage-manufacturer-displayName"
                @click="editAlteration(item)"
                class="float-right"
              >
                <v-icon size="14" left>mdi-tools</v-icon>
                <!-- <v-icon size="23" v-else>mdi-file-multiple</v-icon> -->
                Customize
              </v-btn>
            </template>
          </v-data-table>
        </v-card-text>
      </v-card>
    </v-card>
    <edit-alteration-modal ref="editAlterationModal"></edit-alteration-modal>
    <upgrade-modal ref="upgradeModal" />
  </div>
</template>
<script>
  import { mapGetters } from 'vuex';
  import mixin from '@/utils/mixin';
  import EditAlterationModal from '@/components/store/admin-settings/alterations/EditAlterationModal.vue';
  import UpgradeModal from '@/components/store/UpgradeModal';

  export default {
    name: 'manageAlterations',
    components: {
      EditAlterationModal,
      UpgradeModal,
    },
    mixins: [mixin],
    data() {
      return {
        stores: null,
        headers: [
          { text: 'Garment Type', value: 'garmentType' },
          { value: 'action', sortable: false, align: 'right' },
        ],
        loadingModal: false,
        forms: [],
        items: [],
        search: '',
        fields: null,
        btnloader: false,
        loadingRemove: false,
        garmentTypes: null,
        manufacturers: [],
      };
    },
    created() {
      this.getGarmentTypes();
    },
    computed: {
      ...mapGetters(['storeId', 'isAltsEnabled']),
    },
    methods: {
      async getGarmentTypes() {
        const vm = this;
        try {
          const resp = await vm.$http.get(`/forms?storeId=${vm.storeId}`);
          const respManu = await vm.$http.get('/manufacturers');

          this.manufacturers = respManu.data;
          let singleGarment = [];

          this.manufacturers.forEach((el) => {
            el['showName'] = '';
            if (el.displayName && el.displayName.length) {
              el.displayName.forEach((ele) => {
                if (ele.storeId === this.storeId) {
                  el.showName = ele.displayName;
                }
              });
            } else {
              el.showName = el.name;
            }
            if (!el.showName) {
              el.showName = el.name;
            }
          });
          resp.data.forEach((el) => {
            const manus = this.manufacturers.filter(
              (ele) =>
                ele.id === el.manufacturer.id &&
                ele.name === el.manufacturer.name
            );
            el.manufacturer = manus[0];
          });
          resp.data.forEach((element) => {
            if (element.garmentType) {
              let obj = {};
              obj['garmentType'] = element.garmentType.name;
              obj['garmentTypeId'] = element.garmentType.id;
              obj['manufacturer'] = element.manufacturer.showName;
              obj['manufacturerIsGlobal'] = element.manufacturer.isGlobal;
              obj['formId'] = element.id;
              singleGarment.push(obj);
            }
          });
          let output = [];
          singleGarment.forEach(function (item) {
            let existing = output.filter(function (v, i) {
              return v.garmentType == item.garmentType;
            });
            if (existing.length) {
              let existingIndex = output.indexOf(existing[0]);
              if (existingIndex == -1) {
                return;
              }
              output[existingIndex].manufacturer = output[
                existingIndex
              ].manufacturer.concat({
                manufacturer: item.manufacturer,
                formId: item.formId,
                isGlobal: item.manufacturerIsGlobal,
                quantity: 0,
              });
            } else {
              if (typeof item.manufacturer == 'string')
                item.manufacturer = [
                  {
                    manufacturer: item.manufacturer,
                    formId: item.formId,
                    isGlobal: item.manufacturerIsGlobal,
                    quantity: 0,
                  },
                ];
              delete item.formId;
              delete item.manufacturerIsGlobal;
              output.push(item);
            }
          });
          vm.garmentTypes = output;
          vm.garmentTypes = [...vm.garmentTypes];
          vm.garmentTypes.sort(function (a, b) {
            if (a.garmentType < b.garmentType) {
              return -1;
            }
            if (a.garmentType > b.garmentType) {
              return 1;
            }
            return 0;
          });
        } catch (error) {
          console.error(error);
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      editAlteration(item) {
        this.$refs.editAlterationModal.open(item);
      },
    },
  };
</script>

<style lang="scss" scoped></style>
