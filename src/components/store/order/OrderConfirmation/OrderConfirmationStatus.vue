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
          size="16"
        />
        <div class="status-icon-blank" v-else></div>
      </div>
      <v-card-text
        class="pa-0"
        :class="
          status === STATUS.INITIAL
            ? 'grey--text'
            : status === STATUS.LOADING
            ? 'line-item-label shimmer-text'
            : 'line-item-label'
        "
      >
        {{ label }}
      </v-card-text>
    </div>
    <v-card-text class="pa-0">
      <v-slide-y-reverse-transition mode="out-in">
        <div
          v-if="successCount || failureCount"
          class="status-detail caption"
          key="1"
        >
          <span v-if="successCount" class="success-label">
            {{ successCount }} manufacturer{{ successCount === 1 ? '' : 's' }}
            successful
          </span>
          <span v-if="failureCount" class="failure-label">
            {{ failureCount }} manufacturer{{ failureCount === 1 ? '' : 's' }}
            failed
          </span>
        </div>
        <div
          v-else-if="showLoadingMessage && !successCount && !failureCount"
          class="status-detail"
          key="2"
        >
          <span class="grey--text shimmer-text">Processing...</span>
        </div>
      </v-slide-y-reverse-transition>
    </v-card-text>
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
  .line-item-label::v-deep {
    color: rgba(0, 0, 0, 0.8) !important;
  }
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
    margin-left: 48px;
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
