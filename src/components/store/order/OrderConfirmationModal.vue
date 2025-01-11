<template>
  <v-dialog v-model="isOpen" persistent :activator="activator" :max-width="450" :fullscreen="$vuetify.breakpoint.smAndDown">
    <v-card v-if="delayedOrderStatus" class="order-confirmation-card">
      <template v-if="delayedOrderStatus.checkingSystem === STATUS.SUCCESS">
        <div class="d-flex align-center flex-column">
          <div class="success-wrapper">
            <img class="success-check" src="/success_check.webp" alt="Success" />
            <img class="success-plane" src="/success_plane.webp" alt="Success" />
          </div>
          <v-card-text class="text-center py-0 mt-6">Your order has been submitted successfully</v-card-text>
          <v-card-text class="grey--text text-center py-0">{{ successText }}</v-card-text>
        </div>
      </template>
      <div>
        <div class="order-confirmation-statuses">
          <order-confirmation-status
            v-for="[key, status] in filteredStatuses"
            :key="key"
            :status="status"
            :label="statusLabels[key]"
            :success-count="orderStatus[`${key}SuccessCount`]"
            :failure-count="orderStatus[`${key}FailureCount`]"
          />
        </div>
        <v-card-text v-if="delayedOrderStatus.checkingSystem === STATUS.FAILURE" class="notice-error error--text text-center mt-2">
          There was a problem submitting your order.
          <br />
          Please contact technical support.
        </v-card-text>
      </div>
      <v-btn v-if="delayedOrderStatus.checkingSystem === STATUS.SUCCESS || delayedOrderStatus.checkingSystem === STATUS.FAILURE" @click="handleClose">Close</v-btn>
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
      default: () => ({}),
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
      delayedOrderStatus: {}, // To control the delayed display of statuses
      statusLabels: {
        compilingAndEmailing: 'Compiling and sending email',
        updatingStatuses: 'Updating garment status',
        lockingGarmentData: 'Locking garment data',
        addingFabrics: 'Adding fabric to purchase order',
        checkingSystem: 'Checking system',
      },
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
        text += `${this.fabricCount} fabric${this.fabricCount > 1 ? 's' : ''} pending in PO`;
      }
      return text;
    },
    filteredStatuses() {
      // Filter statuses to avoid mixing v-if with v-for
      return Object.entries(this.delayedOrderStatus).filter(([key, status]) => status !== STATUS.NOT_AVAILABLE && key !== 'checkingSystem');
    },
  },
  methods: {
    open() {
      this.isOpen = true;
      this.processStatuses();
    },
    handleClose() {
      this.isOpen = false;
      this.$emit('close');
    },
    processStatuses() {
      const keys = Object.keys(this.orderStatus);
      let index = 0;

      const processNext = () => {
        if (index < keys.length - 1) {
          const key = keys[index];
          const startTime = Date.now();

          // Show loader for 1 second minimum
          this.$set(this.delayedOrderStatus, key, STATUS.LOADING);
          setTimeout(() => {
            const elapsed = Date.now() - startTime;
            if (elapsed < 1000) {
              // Ensure loader stays visible for 1 second
              setTimeout(() => {
                this.$set(this.delayedOrderStatus, key, this.orderStatus[key]);
                index++;
                processNext();
              }, 1000 - elapsed);
            } else {
              this.$set(this.delayedOrderStatus, key, this.orderStatus[key]);
              index++;
              processNext();
            }
          }, 0);
        } else {
          // Final status logic
          this.handleFinalStatus(keys[index]);
        }
      };

      processNext();
    },
    handleFinalStatus(finalKey) {
      const startTime = Date.now();

      // Show loader for at least 1 second
      this.$set(this.delayedOrderStatus, finalKey, STATUS.LOADING);
      setTimeout(() => {
        const elapsed = Date.now() - startTime;

        if (elapsed < 1000) {
          // Ensure loader stays visible for 1 second
          setTimeout(() => {
            this.showFinalSuccessMessage(finalKey);
          }, 1000 - elapsed);
        } else {
          this.showFinalSuccessMessage(finalKey);
        }
      }, 0);
    },
    showFinalSuccessMessage(finalKey) {
      // Show final success message
      this.$set(this.delayedOrderStatus, finalKey, STATUS.SUCCESS);
    },
  },
};
</script>

<style lang="scss">
.order-confirmation-card {
  max-width: 450px;
  min-height: 320px;
  padding: 36px 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  justify-content: center;
  align-items: center;

  .success-wrapper {
    width: 184px;
    height: 130px;
    position: relative;
    .success-check {
      position: absolute;
      height: 56px;
      width: auto;
      top: 54px;
      right: 4px;
      z-index: 2;
    }
    .success-plane {
      position: absolute;
      height: 120px;
      width: auto;
      left: 0;
      top: 0;
      z-index: 1;
      animation: float 4s ease-in-out infinite;
    }
    @keyframes float {
      0% {
        transform: translateY(4px);
      }

      50% {
        transform: translateY(-4px);
      }

      100% {
        transform: translateY(4px);
      }
    }
  }

  .order-confirmation-statuses {
    display: flex;
    flex-direction: column;
    gap: 15px;
  }
}
</style>
