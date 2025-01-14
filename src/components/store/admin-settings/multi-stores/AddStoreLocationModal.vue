<template>
  <v-dialog v-model="dialog" persistent :activator="activator" max-width="400">
    <v-card>
      <v-card-title>{{ editing ? 'Edit' : 'Add' }} Location</v-card-title>
      <v-card-text class="pt-0 pb-8">
        <div class="mb-3">
          Add a new location to track users, customers, and orders.
        </div>
        <v-form ref="form" autocomplete="off" v-model="valid" lazy-validation>
          <div>
            <v-text-field
              autofocus
              hide-details
              placeholder="Example 'Los Angeles' or 'West Street'"
              v-model="location"
              @keydown.enter.prevent="handleEnter"
            ></v-text-field>
          </div>
        </v-form>
      </v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          depressed
          @click="editing ? updateLocation() : createLocation()"
          :loading="savingLocation"
          :disabled="!location"
        >
          {{ editing ? 'Update Location' : 'Add Location' }}
        </v-btn>
        <v-btn
          depressed
          @click="
            resetForm();
            dialog = false;
          "
        >
          Cancel
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
  import { mapGetters } from 'vuex';

  export default {
    props: {
      activator: String,
    },
    data() {
      return {
        dialog: false,
        valid: false,
        savingLocation: false,
        location: '',
        editing: false,
        locationId: null,
      };
    },
    computed: {
      ...mapGetters(['storeId']),
    },
    methods: {
      open(obj = null) {
        this.dialog = true;
        this.resetForm();
        if (obj) {
          this.editing = true;
          this.locationId = obj.id;
          this.location = obj.location;
        }
      },
      resetForm() {
        this.savingLocation = false;
        this.editing = false;
        this.location = '';
        this.locationId = null;
      },
      async createLocation() {
        const vm = this;
        if (vm.location) {
          const payload = {
            location: vm.location,
          };
          try {
            vm.savingLocation = true;

            await vm.$http.post(
              `/stores/store-location/${vm.storeId}`,
              payload
            );

            const obj = {
              message: 'Location created!',
              color: 'success',
            };
            vm.$root.openSnackbar(obj);
            vm.resetForm();
            vm.$emit('updated');
            vm.dialog = false;
          } catch (error) {
            const obj = {
              message: `${error.response.statusText}`,
              color: 'error',
            };
            vm.$root.openSnackbar(obj);
          }

          vm.savingLocation = false;
        }
      },
      async updateLocation() {
        const vm = this;
        if (vm.location) {
          const payload = {
            location: vm.location,
          };
          try {
            vm.savingLocation = true;

            await vm.$http.put(
              `/stores/store-location/${vm.locationId}`,
              payload
            );

            const obj = {
              message: 'Location updated!',
              color: 'success',
            };
            vm.$root.openSnackbar(obj);
            vm.resetForm();
            vm.$emit('updated');
            vm.dialog = false;
          } catch (error) {
            const obj = {
              message: `${error.response.statusText}`,
              color: 'error',
            };
            vm.$root.openSnackbar(obj);
          }

          vm.savingLocation = false;
        }
      },
      handleEnter() {
        if (this.editing) {
          this.updateLocation();
        } else {
          this.createLocation();
        }
      },
    },
  };
</script>
<style scoped lang="scss"></style>
