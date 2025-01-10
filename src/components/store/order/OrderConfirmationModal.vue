<template>
  <v-dialog v-model="isOpen" persistent :activator="activator" :max-width="450" :fullscreen="$vuetify.breakpoint.smAndDown">
    <v-card v-if="orderStatus" class="order-confirmation-card">
      <template v-if="orderStatus.checkingSystem === STATUS.SUCCESS">
        <img class="success-img" :src="require('@/assets/imgs/order_success.png')" alt="Success" />
        <v-card-text class="text-center font-weight-bold py-0">Your order has successfully been submitted</v-card-text>
        <v-card-text class="grey--text text-center py-0">{{ successText }}</v-card-text>
      </template>
      <template v-else>
        <div class="order-confirmation-statuses">
          <order-confirmation-status
            v-if="orderStatus.compilingAndEmailing !== STATUS.NOT_AVAILABLE"
            :status="orderStatus.compilingAndEmailing"
            label="Compiling and sending email"
            :success-count="orderStatus.compilingAndEmailingSuccessCount"
            :failure-count="orderStatus.compilingAndEmailingFailureCount"
          />
          <order-confirmation-status
            v-if="orderStatus.updatingStatuses !== STATUS.NOT_AVAILABLE"
            :status="orderStatus.updatingStatuses"
            label="Updating garment status"
          />
          <order-confirmation-status
            v-if="orderStatus.lockingGarmentData !== STATUS.NOT_AVAILABLE"
            :status="orderStatus.lockingGarmentData"
            label="Locking garment data"
          />
          <order-confirmation-status
            v-if="orderStatus.addingFabrics !== STATUS.NOT_AVAILABLE"
            :status="orderStatus.addingFabrics"
            label="Adding fabric to Purchase Order"
          />
          <order-confirmation-status v-if="orderStatus.checkingSystem !== STATUS.NOT_AVAILABLE" :status="orderStatus.checkingSystem" label="Checking system" />
        </div>
        <v-card-text v-if="orderStatus.checkingSystem === STATUS.FAILURE" class="notice-error error--text text-center">
          There was a problem submitting you order.
          <br />
          Please contact technical support.
        </v-card-text>
      </template>
      <v-btn v-if="orderStatus.checkingSystem === STATUS.SUCCESS || orderStatus.checkingSystem === STATUS.FAILURE" @click="handleClose">Close</v-btn>
    </v-card>
  </v-dialog>
</template>

<script>
import { STATUS } from '@/utils/constant';
import OrderConfirmationStatus from './OrderConfirmation/OrderConfirmationStatus.vue';

export default {
  components: {
    OrderConfirmationStatus,
  },
  props: {
    activator: String,
    orderStatus: {
      type: Object,
      default: () => {},
    },
    garmentCount: {
      type: Number,
      default: 0,
    },
    fabricCount: {
      type: Number,
      default: 0,
    },
  },
  data() {
    return {
      isOpen: false,
      STATUS,
    };
  },
  computed: {
    successText() {
      let text = '';
      if (this.garmentCount) {
        text += `${this.garmentCount} garment${this.garmentCount > 1 ? 's' : ''} sent`;
      }
      if (this.garmentCount && this.fabricCount) {
        text += ' and ';
      }
      if (this.fabricCount) {
        text += `${this.fabricCount} fabric${this.fabricCount > 1 ? 's' : ''} pending`;
      }
      return text;
    },
  },
  methods: {
    open() {
      this.isOpen = true;
    },
    handleClose() {
      this.isOpen = false;
      this.$emit('close');
    },
  },
};
</script>

<style lang="scss">
.order-confirmation-card {
  max-width: 450px;
  height: 400px;
  padding: 20px;

  display: flex;
  flex-direction: column;
  gap: 20px;
  justify-content: center;
  align-items: center;

  .success-img {
    max-width: 300px;
  }

  .order-confirmation-statuses {
    display: flex;
    flex-direction: column;
    gap: 15px;
  }
}
</style>
