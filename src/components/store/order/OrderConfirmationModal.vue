<template>
  <v-dialog v-model="isOpen" persistent :activator="activator" :max-width="450" :fullscreen="$vuetify.breakpoint.smAndDown">
    <v-card v-if="orderStatus" class="order-confirmation-card">
      <v-scroll-y-transition>
        <!-- Instead of orderStatus.checkingSystem, use localCheckingSystem -->
        <template v-if="localCheckingSystem === STATUS.SUCCESS">
          <div class="d-flex align-center flex-column">
            <div class="success-wrapper">
              <img class="success-check" src="/success_check.webp" alt="Success" />
              <img class="success-plane" src="/success_plane.webp" alt="Success" />
            </div>
            <v-card-text class="text-center py-0 mt-6">Your order has been submitted successfully</v-card-text>
            <v-card-text class="grey--text text-center py-0">
              {{ successText }}
            </v-card-text>
          </div>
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
            <!-- Also use localCheckingSystem here to stay consistent -->
            <order-confirmation-status v-if="orderStatus.checkingSystem !== STATUS.NOT_AVAILABLE" :status="localCheckingSystem" label="Checking system" />
          </div>
          <v-card-text v-if="localCheckingSystem === STATUS.FAILURE" class="notice-error error--text text-center mt-2">
            There was a problem submitting your order.
            <br />
            Please contact technical support.
          </v-card-text>
        </template>
      </v-scroll-y-transition>
      <v-fade-transition>
        <!-- Use localCheckingSystem for controlling the "Close" button display -->
        <v-btn v-if="localCheckingSystem === STATUS.SUCCESS || localCheckingSystem === STATUS.FAILURE" @click="handleClose">Close</v-btn>
      </v-fade-transition>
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
      // Keep our own local copy of checkingSystem
      localCheckingSystem: this.orderStatus?.checkingSystem || null,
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
        text += `${this.fabricCount} fabric${this.fabricCount > 1 ? 's' : ''} pending in PO`;
      }
      return text;
    },
  },
  watch: {
    // Watch for changes in orderStatus.checkingSystem
    'orderStatus.checkingSystem': {
      immediate: true,
      handler(newVal) {
        if (newVal === this.STATUS.SUCCESS) {
          // Delay the transition to SUCCESS by 3 seconds
          setTimeout(() => {
            this.localCheckingSystem = this.STATUS.SUCCESS;
          }, 3000);
        } else {
          // For any other status, update immediately
          this.localCheckingSystem = newVal;
        }
      },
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
