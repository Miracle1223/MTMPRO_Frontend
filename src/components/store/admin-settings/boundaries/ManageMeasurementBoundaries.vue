<template>
  <div>
    <v-card flat>
      <v-card-title class="headline pb-2">Measurement Boundaries</v-card-title>
      <v-card-text>
        Set upper and lower boundaries on measurements. If a measurement that is
        entered is outside of the boundaries, the system will notify the user in
        real-time.
      </v-card-text>
      <v-card-text class="pt-0">
        <v-card flat width="600">
          <v-data-table
            :headers="headers"
            :items="filteredForms"
            :loading="false"
            no-data-text="There are currently no form. Click 'Add Form' to get started."
            :search="search"
            :items-per-page="-1"
            hide-default-footer
            group-by="manufacturer.name"
            :group-desc="false"
            :sort-by="['garmentName', 'name']"
            :sort-desc="[false, false]"
            hide-default-header
          >
            <template v-slot:[`group.header`]="{ group }">
              <td>
                <v-card-title class="pt-7 pl-0 pr-0 pb-2">
                  {{ group }}
                </v-card-title>
              </td>
              <td></td>
              <td></td>
            </template>

            <template v-slot:[`item.action`]="{ item }">
              <v-btn
                small
                elevation="1"
                class="mr-2"
                @click="editBoundary(item)"
                :loading="btnloader === item.id"
              >
                <v-icon size="14" left color="primary">mdi-pencil</v-icon>
                Edit
              </v-btn>
            </template>
          </v-data-table>
        </v-card>
      </v-card-text>

      <!-- dialogue / modal for selecting garment-type -->
      <ManageMeasurementBoundariesModal
        @continue="() => {}"
        :filteredForms="filteredForms"
        ref="boundariesModal"
      />
    </v-card>
  </div>
</template>

<script>
  import { mapGetters } from 'vuex';
  import ManageMeasurementBoundariesModal from '@/components/store/admin-settings/boundaries/ManageMeasurementBoundariesModal';
  import mixin from '@/utils/mixin';

  export default {
    name: 'manageTemplates',
    mixins: [mixin],
    components: {
      ManageMeasurementBoundariesModal,
    },
    data() {
      return {
        headers: [
          { text: 'Garment', value: 'garmentType.name', width: '50%' },
          { value: 'action', sortable: false, align: 'right', width: '300px' },
        ],
        forms: [],
        search: '',
        btnloader: false,
      };
    },
    created() {
      this.fetchForms();
    },
    computed: {
      ...mapGetters(['storeId']),
      filteredForms() {
        this.forms.forEach((el) => {
          el.garmentName = el.garmentType.name;
        });
        return this.forms.filter((form) => form.manufacturer.active);
      },
    },
    methods: {
      async editBoundary(item) {
        this.$refs.boundariesModal.open(item);
      },
      async fetchForms() {
        const vm = this;
        try {
          const resp = await vm.$http.get(`/forms?storeId=${vm.storeId}`);
          resp.data = resp.data.filter((el) => el.garmentType);
          resp.data.forEach((el) => {
            el['action'] = false;
            if (
              el.manufacturer.displayName &&
              el.manufacturer.displayName.length
            ) {
              el.manufacturer.displayName.forEach((ele) => {
                if (ele.storeId === vm.storeId) {
                  el.manufacturer['showName'] = ele.displayName;
                }
              });
            } else {
              el.manufacturer['showName'] = el.manufacturer.name;
            }
            if (!el.manufacturer.showName) {
              el.manufacturer['showName'] = el.manufacturer.name;
            }

            const showObj = el.manufacturer.shows.find(
              (show) => show.storeId == vm.storeId
            );
            if (showObj) {
              el.manufacturer['active'] = showObj.isShow;
            } else {
              el.manufacturer['active'] = true;
            }
          });
          vm.forms = resp.data;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
    },
  };
</script>

<style lang="scss" scoped>
  .v-data-table::v-deep {
    background: transparent;

    th {
      visibility: hidden;
    }
  }
</style>
