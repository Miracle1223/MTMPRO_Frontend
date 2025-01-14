<template>
  <v-dialog
    v-model="dialog"
    persistent
    :activator="activator"
    max-width="400"
    @keydown.enter="updateDefaultQuantity()"
  >
    <v-card>
      <v-card-title>Edit Default Length</v-card-title>
      <v-card-text class="pt-0">
        <v-form ref="form" autocomplete="off" v-model="valid" lazy-validation>
          <div>
            <v-text-field
              autofocus
              hide-details
              dense
              outlined
              v-on:keypress="isNumber($event)"
              inputmode="decimal"
              pattern="[0-9]*"
              placeholder="Default Length"
              v-model="defaultQuantity"
              @keydown.enter.prevent="handleEnter"
            ></v-text-field>
          </div>
        </v-form>
      </v-card-text>
      <v-card-actions class="pt-0">
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          depressed
          @click="updateDefaultQuantity()"
          :loading="updatingDefaultQuantity"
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
        formId: 0,
        updatingDefaultQuantity: false,
        defaultQuantity: 0,
      };
    },
    computed: {
      ...mapGetters(['storeId']),
    },
    methods: {
      open(item) {
        this.dialog = true;
        this.formId = item.id;
        this.defaultQuantity = item.default_quantity;
        this.unit = item.unit;
      },
      resetForm() {
        this.updatingDefaultQuantity = false;
        this.formId = 0;
        this.defaultQuantity = 0;
        this.unit = 1;
      },
      async updateDefaultQuantity() {
        const vm = this;
        if (this.formId) {
          const payload = {
            formId: this.formId,
            defaultQuantity: this.defaultQuantity,
          };
          try {
            this.updatingDefaultQuantity = true;
            const resp = await vm.$http.post(
              `/forms/default-quantity`,
              payload
            );
            if (resp.data == 'failed') {
              const obj = {
                message: 'Cannot update unit',
                color: 'error',
              };
              vm.$root.openSnackbar(obj);
              return;
            }
            const obj = {
              message: 'Unit selected',
              color: 'success',
            };
            vm.$root.openSnackbar(obj);
            vm.resetForm();
            this.$emit('updated');
            vm.dialog = false;
          } catch (error) {
            const obj = {
              message: `${error.response.statusText}`,
              color: 'error',
            };
            vm.$root.openSnackbar(obj);
          }

          vm.updatingDefaultQuantity = false;
        }
      },
      isNumber(evt) {
        if (this._isDestroyed) {
          return;
        }
        evt = evt ? evt : window.event;
        var charCode = evt.which ? evt.which : evt.keyCode;
        if (
          charCode > 31 &&
          (charCode < 48 || charCode > 57) &&
          charCode !== 46 &&
          charCode !== 45
        ) {
          evt.preventDefault();
        } else {
          return true;
        }
      },
      handleEnter() {},
    },
  };
</script>
<style scoped lang="scss"></style>
