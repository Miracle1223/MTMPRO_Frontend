<template>
  <v-chip
    v-if="currentStatus"
    class="px-0 status-chip"
    dark
    small
    label
    :color="currentStatus.color"
    @click="!canEditStatus ? openTimeline() : null"
  >
    <v-menu
      v-if="canEditStatus"
      offset-y
      eager
      content-class="elevation-3"
      transition="slide-y-transition"
      nudge-left="8"
      @input="handleMenuOpen"
      min-width="190"
    >
      <template v-slot:activator="{ on: onMenu }">
        <div class="d-flex align-center wrapper">
          <div class="status-dropdown" v-on="onMenu">
            <v-icon color="white" size="15">mdi-menu-down</v-icon>
          </div>

          <div
            class="status-button d-flex align-center"
            @click.stop="openTimeline"
          >
            {{ currentStatus.name }}
            <div
              :style="{ background: currentStatus.color }"
              class="status-hover-icon pl-2 pr-2"
            >
              <v-icon dark size="17">mdi-history</v-icon>
            </div>
          </div>
        </div>
      </template>

      <GarmentStatusList
        ref="garmentStatusList"
        :garmentId="item.garmentId"
        :curGarmentStatus="item.status"
        :statuses="statuses"
        @fetch-data="$emit('fetch-data', item.garmentId)"
        @prompt="onPrompt"
        @prompt-cancelled="onPromptCancelled"
      />
    </v-menu>

    <div v-else class="status-button d-flex align-center">
      <div class="status-factory">
        <v-icon color="white" size="14">mdi-factory</v-icon>
      </div>
      <span>{{ currentStatus.name }}</span>
      <div
        :style="{ background: currentStatus.color }"
        class="status-hover-icon pl-2 pr-2"
      >
        <v-icon dark size="17">mdi-history</v-icon>
      </div>
    </div>
  </v-chip>
</template>

<script lang="ts">
  import { mapGetters } from 'vuex';
  import {
    invalidStatus,
    orderStatuses,
    garmentStatuses,
    convertSpecialStatus,
  } from '@/utils/statusUtils';
  import GarmentStatusList from '@/components/store/status/GarmentStatusList.vue';

  export default {
    name: 'RetailerStatusChip',
    components: { GarmentStatusList },
    props: {
      item: { type: Object, required: true },
      garmentStatusTimeline: { type: Object, required: true },
      statuses: { type: Array, default: () => [] },
    },
    computed: {
      ...mapGetters(['storeStatuses']),

      // Determines which "Mode" the chip is in
      canEditStatus() {
        return this.item.statusId && !this.isPortalSubmitted;
      },

      currentStatus() {
        if (this.canEditStatus) {
          return (
            this.storeStatuses.find(
              (s) =>
                s.id === this.item.statusId ||
                s.name.toLowerCase() === this.item.status?.toLowerCase()
            ) || this.item.statuses
          );
        }
        return this.resolveWorkflowStatus(this.item.status);
      },

      isPortalSubmitted() {
        const mfr = this.item.form?.manufacturer;
        if (!mfr?.portal) return false;

        // Logic cleanup: if shipped or cancelled, it's not "portal submitted" for this UI logic
        if (
          this.hasStatusInHistory('Shipped from Mfr') ||
          this.hasStatusInHistory('Cancelled')
        ) {
          return false;
        }

        if (mfr.connectedDate) {
          const connDate = new Date(mfr.connectedDate);
          if (this.item.created?.getTime() <= connDate.getTime()) return false;
        }

        return !!this.item.submittedDate;
      },
    },
    methods: {
      resolveWorkflowStatus(workflowStatus) {
        const name = workflowStatus?.toUpperCase() || '';

        // Look in garment statuses
        let status = garmentStatuses.find((s) => s.name.toUpperCase() === name);

        // Look in order statuses if not found
        if (!status) {
          const orderStatus = orderStatuses.find(
            (o) => o.name.toUpperCase() === name
          );
          if (orderStatus) {
            return {
              ...orderStatus,
              name: convertSpecialStatus(orderStatus.name),
            };
          }
          return { ...invalidStatus };
        }
        return status;
      },

      hasStatusInHistory(statusName) {
        return this.item.garmentWorkflowStatusHistory?.some(
          (el) => el.statusWorkflow.toUpperCase() === statusName.toUpperCase()
        );
      },

      openTimeline() {
        this.garmentStatusTimeline.open(
          this.item.garmentId,
          this.item.submittedUser,
          this.item.createdBy,
          this.item.customer,
          this.item.garmentType,
          this.item.fabric?.fabricImage || this.item.garmentImage,
          this.item.garmentNumber,
          this.item.form?.manufacturer?.showName,
          this.item.garmentStatus
        );
      },

      handleMenuOpen(isOpen) {
        if (isOpen) {
          this.$refs.garmentStatusList?.reset();
        }
      },

      onPrompt(payload) {
        this.$emit('prompt', {
          item: this.item,
          ref: this.$refs.garmentStatusList,
        });
      },

      onPromptCancelled() {
        this.$emit('prompt-cancelled', {
          item: this.item,
          ref: this.$refs.garmentStatusList,
        });
      },
    },
  };
</script>

<style scoped lang="scss">
  .wrapper {
    height: inherit;
  }
  .status-hover-icon {
    display: none;
  }
  .status-button {
    width: 100%;
  }
  .status-chip:hover .status-hover-icon {
    display: flex;
    height: 100%;
    align-items: center;
  }
</style>
