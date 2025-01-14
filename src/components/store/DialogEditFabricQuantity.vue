<template>
  <v-dialog v-model="dialog" persistent :activator="activator" max-width="300">
    <v-card class="pa-1">
      <v-card-title>Adjust Quantity</v-card-title>
      <v-card-text class="pt-0">
        <v-form ref="form" autocomplete="off" v-model="valid" lazy-validation>
          <div class="d-flex align-end">
            <v-text-field
              hide-details
              tabindex="4"
              v-model="quantity"
              v-on:keypress="isNumber($event)"
              inputmode="decimal"
              pattern="[0-9]*"
              :suffix="unit ? 'meters' : 'yards'"
            ></v-text-field>
            <!-- :suffix="unit ? 'meters' : 'yards'" -->
            <v-btn
              x-small
              icon
              depressed
              class="ml-4 my-1"
              @click="handleClickMinus"
              tabindex="5"
              outlined
            >
              <v-icon>mdi-minus</v-icon>
            </v-btn>
            <v-btn
              x-small
              icon
              depressed
              class="ml-2 my-1"
              @click="handleClickPlus"
              tabindex="6"
              outlined
            >
              <v-icon>mdi-plus</v-icon>
            </v-btn>
          </div>
        </v-form>
        <!-- v-if has convsersion -->
        <div v-if="targetUnit != -1 && unit != targetUnit" class="mt-3">
          To be ordered as {{ convertedValue }}
          {{ targetUnit ? 'meters' : 'yards' }}
        </div>
      </v-card-text>
      <v-card-actions class="pt-3">
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          depressed
          @click="updateQuantity()"
          :loading="savingQuantity"
        >
          Update
        </v-btn>
        <v-btn
          text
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
  import { formatFabricLength } from '@/utils/utils';

  export default {
    props: {
      activator: String,
      fsUnits: {
        type: Array,
        default: () => [],
      },
    },
    data() {
      return {
        dialog: false,
        unit: 0,
        targetUnit: -1,
        quantity: '',
        purchasedFabricId: null,
        valid: false,
        savingQuantity: false,
        item: null,
      };
    },
    computed: {
      ...mapGetters(['storeId']),
      convertedValue() {
        let quantity1: any = this.quantity;
        if (this.targetUnit == -1) {
          return quantity1;
        }
        if (this.unit != this.targetUnit) {
          if (!this.unit) {
            quantity1 = quantity1 * 0.9144;
          } else {
            quantity1 = quantity1 * 1.09361;
          }
        }
        quantity1 = +quantity1;
        if (isNaN(quantity1)) {
          quantity1 = 0;
        }
        if (this.targetUnit) {
          quantity1 = `${quantity1.toFixed(1)}`;
        } else {
          quantity1 = `${quantity1.toFixed(2)}`;
        }
        return quantity1;
      },
    },
    methods: {
      open(item) {
        this.dialog = true;
        this.quantity = item.quantity;
        this.purchasedFabricId = item.id;
        this.item = item;
        const data = this.fsUnits.find((el) => el.id == item.fabricSourceId);
        if (data) {
          this.unit = data.unit;
        }
        this.resetForm();
        if (item.targetUnit !== undefined) {
          this.targetUnit = item.targetUnit;
        }
      },
      resetForm() {
        this.savingQuantity = false;
        this.targetUnit = -1;
      },
      async updateQuantity() {
        const vm = this;
        try {
          vm.savingQuantity = true;
          await vm.$http.put(`/fabric-po/quantity/${vm.purchasedFabricId}`, {
            quantity: vm.quantity,
          });
          const obj = {
            message: 'Quantity updated!',
            color: 'success',
          };
          vm.$root.openSnackbar(obj);
          vm.item.quantity = vm.quantity;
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
      handleEnter() {
        this.createTag();
      },
      handleClickPlus() {
        this.quantity = formatFabricLength(this.quantity, this.unit, false);
      },
      handleClickMinus() {
        this.quantity = formatFabricLength(this.quantity, this.unit, true);
      },
    },
  };
</script>
<style scoped lang="scss"></style>
