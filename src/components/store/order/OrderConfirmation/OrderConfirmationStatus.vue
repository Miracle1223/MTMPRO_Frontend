<template>
  <div>
    <div class="order-confirm-line-item">
      <div class="status-icon-wrapper">
        <v-icon v-if="status === STATUS.SUCCESS" color="success" width="3">
          mdi-check-circle
        </v-icon>
        <v-icon v-else-if="status === STATUS.FAILURE" color="error" width="3">
          mdi-close
        </v-icon>
        <v-progress-circular
          v-else-if="status === STATUS.LOADING"
          indeterminate
          color="success"
          width="2"
          size="20"
        />
        <div class="status-icon-blank" v-else></div>
      </div>
      <v-card-text
        class="py-0 px-0"
        :class="{ 'grey--text': status === STATUS.INITIAL }"
      >
        {{ label }}
      </v-card-text>
    </div>
    <v-slide-x-transition>
      <div
        v-if="successCount || failureCount"
        class="status-detail caption"
        key="1"
      >
        <span v-if="successCount" class="success-label">
          {{ successCount }} successful
        </span>
        <span v-if="failureCount" class="failure-label">
          {{ failureCount }} failed
        </span>
      </div>
    </v-slide-x-transition>
    <v-slide-x-transition>
      <div
        v-if="showLoadingMessage && !successCount && !failureCount"
        class="status-detail caption"
        key="2"
      >
        <span class="grey--text text--lighten-1 font-italic ml-3">
          Processing...
        </span>
      </div>
    </v-slide-x-transition>
  </div>
</template>

<script>
  import { STATUS } from '@/utils/constant';

  export default {
    props: {
      status: {
        type: String,
        default: '',
      },
      label: {
        type: String,
        default: '',
      },
      successCount: {
        type: Number,
        default: 0,
      },
      failureCount: {
        type: Number,
        default: 0,
      },
      showLoadingMessage: {
        type: Boolean,
        default: false,
      },
    },
    data() {
      return {
        STATUS,
      };
    },
  };
</script>

<style lang="scss" scoped>
  .order-confirm-line-item {
    display: flex;
    align-items: center;
    gap: 16px;
    .status-icon-wrapper {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 36px;
      height: auto;
    }

    .status-icon-blank {
      width: 20px;
      height: 20px;
    }
  }
  .status-detail {
    margin-left: 36px;
    display: flex;
    gap: 16px;

    .success-label {
      color: var(--v-success-base);
    }
    .failure-label {
      color: var(--v-error-base);
    }
  }
</style>
