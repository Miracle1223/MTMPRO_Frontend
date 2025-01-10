<template>
  <v-dialog v-model="isOpen" persistent :activator="activator" :max-width="450" :fullscreen="$vuetify.breakpoint.smAndDown">
    <v-card v-if="orderStatus" class="order-confirmation-card">
      <template v-if="orderStatus.checkingSystem === STATUS.SUCCESS">
        <div class="mt-2">
          <div style="width: 200px; height: 131px">
            <img style="position: absolute; height: 100px; width: auto; top: 20px; right: 0; z-index: 2" src="/success_check.webp" alt="Success" />
            <img style="position: absolute; height: 131px; width: auto; left: 0; top: 0; z-index: 1" src="/success_plane.webp" alt="Success" />
          </div>
          <v-card-text class="text-center py-0">Your order has been submitted successfully</v-card-text>
        </div>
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
            label="Adding fabric to purchase order"
          />
          <order-confirmation-status v-if="orderStatus.checkingSystem !== STATUS.NOT_AVAILABLE" :status="orderStatus.checkingSystem" label="Checking system" />
        </div>
        <v-card-text v-if="orderStatus.checkingSystem === STATUS.FAILURE" class="notice-error error--text text-center mt-2">
          There was a problem submitting your order.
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
      isOpen: true,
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
        text += `${this.fabricCount} fabric${this.fabricCount > 1 ? 's' : ''} batched to PO`;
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
  min-height: 330px;
  padding: 36px 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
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
