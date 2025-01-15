<template>
  <v-dialog
    v-model="isOpen"
    persistent
    :activator="activator"
    :max-width="450"
    :fullscreen="$vuetify.breakpoint.smAndDown"
  >
    <v-card v-if="orderStatus" class="order-confirmation-card">
      <v-slide-y-reverse-transition mode="out-in">
        <div
          class="order-confirmation-card-content"
          v-if="!isLoading && orderStatus.checkingSystem === STATUS.SUCCESS"
          key="1"
        >
          <div class="d-flex align-center flex-column">
            <div class="success-wrapper">
              <img
                class="success-check"
                src="/success_check.webp"
                alt="Success"
              />
              <img
                class="success-plane"
                src="/success_plane.webp"
                alt="Success"
              />
            </div>
            <v-card-text class="text-center py-0 mt-2">
              Your order has been submitted successfully
            </v-card-text>
            <v-card-text class="grey--text text-center py-0">
              {{ successText }}
            </v-card-text>
          </div>
        </div>
        <div class="order-confirmation-card-content" v-else key="2">
          <div class="order-confirmation-statuses">
            <order-confirmation-status
              v-if="orderStatus.compilingAndEmailing !== STATUS.NOT_AVAILABLE"
              :status="orderStatus.compilingAndEmailing"
              label="Compiling and sending email"
              :success-count="orderStatus.compilingAndEmailingSuccessCount"
              :failure-count="orderStatus.compilingAndEmailingFailureCount"
              :show-loading-message="
                orderStatus.compilingAndEmailing === STATUS.LOADING
              "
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
            <order-confirmation-status
              v-if="orderStatus.checkingSystem !== STATUS.NOT_AVAILABLE"
              :status="orderStatus.checkingSystem"
              label="Checking system"
            />
          </div>
          <v-card-text
            v-if="orderStatus.checkingSystem === STATUS.FAILURE"
            class="notice-error error--text text-center mt-2"
          >
            There was a problem submitting your order.
            <br />
            Please contact technical support.
          </v-card-text>
        </div>
      </v-slide-y-reverse-transition>
      <v-fade-transition>
        <v-btn
          v-if="
            (orderStatus.checkingSystem === STATUS.SUCCESS && !isLoading) ||
            orderStatus.checkingSystem === STATUS.FAILURE
          "
          @click="handleClose"
        >
          Close
        </v-btn>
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
      isLoading: {
        type: Boolean,
        default: false,
      },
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
          text += `${this.garmentCount} garment${
            this.garmentCount > 1 ? 's' : ''
          } sent`;
        }
        if (this.garmentCount && this.fabricCount) {
          text += ' and ';
        }
        if (this.fabricCount) {
          text += `${this.fabricCount} fabric${
            this.fabricCount > 1 ? 's' : ''
          } pending in PO`;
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
    min-height: 320px;
    padding: 36px 24px;
    display: flex;
    flex-direction: column;
    gap: 16px;
    justify-content: center;
    align-items: center;

    .order-confirmation-card-content {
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
  }
</style>
