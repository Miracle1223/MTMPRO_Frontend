<template>
  <v-dialog v-model="dialog" max-width="600">
    <v-card>
      <v-card-title>Manage Account</v-card-title>
      <v-card-text>
        <div class="mb-3 d-flex align-center">
          <span>Visibility in filters</span>
          <v-switch
            :input-value="!hidden"
            @click="hidden = !hidden"
            dense
            inset
            :color="hidden ? 'primary' : 'success'"
            :label="!hidden ? 'Active' : 'Inactive'"
            class="pt-0 mt-0 ml-5"
            hide-details
          ></v-switch>
        </div>
        <div class="mb-3">
          <v-text-field
            v-model="prefix"
            label="Garment # Prefix"
            hide-details
            tabindex="1"
            input-class="notranslate"
          ></v-text-field>
        </div>
        <div class="mb-3">
          <v-autocomplete
            v-model="selectedAssignee"
            label="Assigned Service Rep"
            :items="reps"
            item-text="name"
            item-value="user_id"
            hide-details
            tabindex="2"
            input-class="notranslate"
          >
            <template v-slot:item="data">
              <v-list-item-content class="notranslate">
                <v-list-item-title>{{ data.item.name }}</v-list-item-title>
              </v-list-item-content>
            </template>

            <template v-slot:no-data>
              <v-list-item>
                <v-list-item-title>Supplier not found</v-list-item-title>
              </v-list-item>
            </template>
          </v-autocomplete>
        </div>
        <div class="mb-3">
          <v-autocomplete
            v-model="carrier"
            label="Default Shipping Carrier"
            :items="carriers"
            hide-details
            tabindex="3"
            input-class="notranslate"
          >
            <template v-slot:item="data">
              <v-list-item-content class="notranslate">
                <v-list-item-title>{{ data.item }}</v-list-item-title>
              </v-list-item-content>
            </template>

            <template v-slot:no-data>
              <v-list-item>
                <v-list-item-title>Supplier not found</v-list-item-title>
              </v-list-item>
            </template>
          </v-autocomplete>
        </div>
      </v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn color="primary" @click="handleSaveAccountDetail()">Save</v-btn>
        <v-btn text @click="close()">Cancel</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
  import { mapGetters } from 'vuex';
  import { Carriers } from '@/utils/utils';

  export default {
    data() {
      return {
        dialog: false,
        prefix: '',
        selectedAssignee: null,
        reps: [],
        carriers: Carriers,
        carrier: '',
        hidden: false,
        storeId: null,
      };
    },
    mounted() {
      this.fetchManufReps();
    },
    computed: {
      ...mapGetters(['portalId', 'portal']),
    },
    methods: {
      open(storeId) {
        this.storeId = storeId;
        this.selectedAssignee = null;
        this.carrier = '';
        this.hidden = false;
        this.prefix = '';
        this.dialog = true;
        this.getManufacturerPrefix();
        this.fetchManufRep();
      },
      close() {
        this.dialog = false;
      },
      async fetchManufRep() {
        const vm = this;
        try {
          const resp = await vm.$http.get(
            `/m/portals/manuf-reps/${vm.portalId}/${vm.storeId}`
          );
          vm.selectedAssignee = resp.data.userId;
          vm.carrier = resp.data.carrier;
          vm.hidden = resp.data.hidden;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async fetchManufReps() {
        const vm = this;
        try {
          const resp = await vm.$http.get(
            `/m/portals/manuf-reps/${vm.portalId}`
          );
          resp.data.forEach((el) => {
            el.name = `${el.user_metadata.firstName} ${el.user_metadata.lastName}`;
          });
          vm.reps = resp.data;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async getManufacturerPrefix() {
        const vm = this;
        try {
          const resp = await vm.$http.post(
            `/manufacturers/prefix/${vm.storeId}`,
            {
              manuIds: vm.portal.manufacturers.map((el) => el.id),
            }
          );
          if (resp.data.length) {
            vm.prefix = resp.data[0].prefix;
          }
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
        return null;
      },
      async handleSaveAccountDetail() {
        const vm = this;
        try {
          await vm.$http.post(
            `/m/portals/manuf-reps/${vm.portalId}/${vm.storeId}`,
            {
              userId: vm.selectedAssignee,
              carrier: vm.carrier,
              hidden: vm.hidden,
            }
          );
          await vm.$http.post(
            `/manufacturers/portal/prefix/${vm.portalId}/${vm.storeId}`,
            {
              prefix: vm.prefix,
            }
          );
          const obj = {
            message: 'Account detail is updated successfully',
            color: 'info',
          };
          vm.$root.openSnackbar(obj);
          vm.$emit('updated');
          vm.close();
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
