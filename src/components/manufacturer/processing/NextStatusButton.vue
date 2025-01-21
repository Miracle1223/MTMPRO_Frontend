<template>
  <v-btn
    v-if="nextStatus"
    small
    depressed
    @click="handleClickNextStatus"
    style="background: transparent"
    :disabled="isButtonDisabled"
  >
    <div
      style="filter: contrast(1.25) brightness(0.7)"
      :style="`color: ${statusColor}; ${
        isButtonDisabled ? 'visibility: hidden;' : ''
      }`"
    >
      {{ nextStatus }}
    </div>
    <v-icon
      right
      size="20"
      :style="`color: ${statusColor} !important; ${
        isButtonDisabled ? 'visibility: hidden;' : ''
      }`"
      style="filter: contrast(1.25) brightness(0.7)"
    >
      mdi-arrow-right-thin
    </v-icon>

    <div
      style="
        width: 100%;
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
      "
    >
      <v-icon
        v-if="isButtonDisabled"
        size="18"
        width="2"
        indeterminate
        style="filter: contrast(1.25) brightness(0.7); margin-top: 4px"
        :style="`color: ${statusColor} !important`"
      >
        mdi-check
      </v-icon>
    </div>
    <div
      :style="'background-color:' + statusColor"
      style="position: absolute; opacity: 0.12; inset: 0"
    ></div>
  </v-btn>
</template>

<script lang="ts">
  import { orderStatuses } from '@/utils/statusUtils';

  export default {
    props: {
      item: {
        type: Object,
        default: () => {},
      },
    },
    data() {
      return {
        orderStatuses,
        isButtonDisabled: false,
      };
    },
    computed: {
      nextStatus() {
        const statuses = (this.item.statuses.name || '').toLowerCase();

        switch (statuses) {
          case '':
          case 'new':
            return 'Received';

          case 'shipped':
          case 'issue':
            return '';

          case 'rush production':
          case 'production':
            return 'Shipped';

          case 'awaiting fabric':
            if (this.item.priority === 'rush') {
              return 'Rush Production';
            }
            return 'Production';

          case 'received':
            if (
              (!this.item.isStockFabric && this.item.fabricSourceId) ||
              (this.item.isStockFabric &&
                this.item.fabricSourceId &&
                this.item.fabricName !== 'In-Stock') ||
              (!this.item.isStockFabric2 && this.item.fabricSourceId2) ||
              (this.item.isStockFabric2 &&
                this.item.fabricSourceId2 &&
                this.item.fabricName2 !== 'In-Stock')
            ) {
              return 'Awaiting Fabric';
            }
            if (this.item.priority === 'rush') {
              return 'Rush Production';
            }
            return 'Production';

          default:
            return '';
        }
      },
      statusColor() {
        const statusName = this.nextStatus.toLowerCase();
        const status = this.orderStatuses.find(
          (el) => el.name.toLowerCase() === statusName
        );
        if (status) {
          return status.color;
        }
        return '#000';
      },
    },
    methods: {
      handleClickNextStatus() {
        this.isButtonDisabled = true;
        this.$emit('update-status', this.item, this.nextStatus);
      },
    },
  };
</script>

<style scoped lang="scss">
  .v-btn::v-deep {
    overflow: hidden;
    .v-btn__content {
      position: initial;
    }
    &.v-btn--disabled .v-icon {
      color: initial !important;
    }
  }
</style>
