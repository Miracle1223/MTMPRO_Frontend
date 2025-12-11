<template>
  <v-dialog v-model="dialog" persistent :activator="activator" max-width="500">
    <v-card>
      <v-card-title>
        Shipping Address for {{ fabricSourceName }} and {{ manufName }}
      </v-card-title>
      <v-card-text class="pt-0">
        <div class="mb-4">
          Enter the complete shipping address to ship fabrics to
          {{ fabricSourceName }}. Include line breaks using the Enter key.
        </div>
        <v-form ref="form" autocomplete="off" v-model="valid" lazy-validation>
          <div>
            <v-textarea
              outlined
              autofocus
              hide-details
              auto-grow
              v-model="shippingAddress"
              rows="8"
            ></v-textarea>
          </div>
        </v-form>
      </v-card-text>
      <v-card-actions class="pt-0">
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          depressed
          @click="updateShippingAddress()"
          :loading="updatingAddress"
        >
          Save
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
        updatingAddress: false,
        specialShipping: null,
        manuShippingId: null,
        manuId: null,
        fabricSourceName: '',
        shippingAddress: '',
        manufName: '',
        isGroup: false,
        ids: [],
        specialShippingId: null,
      };
    },
    computed: {
      ...mapGetters(['storeId']),
    },
    methods: {
      open(item) {
        this.resetForm();
        this.dialog = true;
        this.specialShipping = item;
        this.shippingAddress = item.shippingAddress;
        this.specialShippingId = item.id;
        this.manufName = item.manu.name;
        this.manuId = item.manu.id;
        this.isGroup = item.isGroup;
        this.ids = item.ids;
        this.fabricSourceName = this.isGroup
          ? item.fabricSourceNames.join(', ')
          : item.fabricSourceNames[0];
      },
      resetForm() {
        this.updatingAddress = false;
        this.fabricSourceName = '';
        this.shippingAddress = '';
        this.specialShipping = null;
        this.manuShippingId = null;
        this.fabricSourceId = null;
        this.manufName = '';
        this.manuId = null;
      },
      async updateShippingAddress() {
        const vm = this;
        try {
          vm.updatingAddress = true;
          let payload;
          if (vm.isGroup) {
            payload = {
              specialShippingId: vm.ids,
              shippingAddress: vm.shippingAddress,
            };
          } else {
            payload = {
              specialShippingId: vm.ids[0],
              shippingAddress: vm.shippingAddress,
            };
          }
          const resp = await vm.$http.put(
            `/fabric-sources/special-shipping`,
            payload
          );
          this.$emit('address-updated');
          const obj = {
            message: 'Shipping address updated!',
            color: 'success',
          };
          vm.updatingAddress = false;
          vm.$root.openSnackbar(obj);
          vm.dialog = false;
          vm.specialShipping.shippingAddress = resp.data;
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
<style scoped lang="scss">
  .v-input::v-deep textarea {
    white-space: nowrap;
  }
</style>
