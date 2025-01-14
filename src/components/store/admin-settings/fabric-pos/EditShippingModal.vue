<template>
  <v-dialog v-model="dialog" persistent :activator="activator" max-width="500">
    <v-card>
      <v-card-title>Shipping Address for {{ fabricSourceName }}</v-card-title>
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
        manuShipping: null,
        manuShippingId: 0,
        manuId: 0,
        fabricSourceName: '',
        shippingAddress: '',
      };
    },
    computed: {
      ...mapGetters(['storeId']),
    },
    methods: {
      open(manuShipping) {
        this.resetForm();
        this.dialog = true;
        this.manuShipping = manuShipping;
        this.shippingAddress = manuShipping.shippingAddress;
        this.manuShippingId = manuShipping.shippingId;
        this.fabricSourceName = manuShipping.name;
        this.manuId = manuShipping.id;
      },
      resetForm() {
        this.updatingAddress = false;
        this.fabricSourceName = '';
        this.shippingAddress = '';
        this.manuShipping = null;
        this.manuShippingId = 0;
        this.manuId = 0;
      },
      async updateShippingAddress() {
        const vm = this;
        try {
          this.updatingAddress = true;
          const resp = await vm.$http.put(
            `/manufacturers/shipping-address/${this.manuShippingId}`,
            {
              shippingAddress: this.shippingAddress,
              manuId: this.manuId,
              storeId: this.storeId,
            }
          );
          if (resp.data == 'failed') {
            const obj = {
              message: 'Cannot update shipping address.',
              color: 'error',
            };
            vm.$root.openSnackbar(obj);
            return;
          }
          const obj = {
            message: 'Shipping address updated!',
            color: 'success',
          };
          vm.updatingAddress = false;
          vm.$root.openSnackbar(obj);
          vm.dialog = false;
          this.manuShipping.shippingAddress = resp.data;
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
