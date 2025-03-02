<template>
  <v-chip
    v-if="item.statuses && !isPortalSubmittedGarment(item)"
    class="px-0 status-chip"
    dark
    small
    label
    :color="getStatus(item.status).color"
  >
    <v-menu
      offset-y
      eager
      content-class="elevation-2"
      transition="slide-y-transition"
      nudge-left="8"
      @input="(v) => handleMenuOpen(v, item.id)"
    >
      <template v-slot:activator="{ on: onMenu }">
        <div class="status-dropdown" v-on="onMenu">
          <v-icon color="white" size="15">mdi-menu-down</v-icon>
        </div>
        <!-- timeline menu -->
        <div
          class="status-button d-flex align-center"
          @click="
            garmentStatusTimeline.open(
              item.garmentId,
              item.submittedUser,
              item.createdBy,
              item.customer,
              item.garmentType,
              item.fabric ? item.fabric.fabricImage : item.garmentImage,
              item.garmentNumber,
              item.form &&
                item.form.manufacturer &&
                item.form.manufacturer.showName,
              item.garmentStatus
            )
          "
        >
          {{ getStatus(item.status).name | status }}
          <div
            :style="'background:' + item.statuses.color"
            class="status-hover-icon pl-2 pr-2"
          >
            <v-icon dark size="17">mdi-history</v-icon>
          </div>
        </div>
      </template>

      <GarmentStatusList
        ref="garmentStatusList"
        :garmentId="item.garmentId"
        :curGarmentStatus="item.status"
        :statuses="statuses"
        @fetch-data="$emit('fetch-data', item.garmentId)"
        @prompt="$emit('prompt', { item, ref: $refs.garmentStatusList })"
        @prompt-cancelled="
          $emit('prompt-cancelled', { item, ref: $refs.garmentStatusList })
        "
      />
    </v-menu>
  </v-chip>
  <v-chip
    v-else
    class="px-0 status-chip"
    dark
    small
    label
    :color="getStatus(item.status).color"
    @click="
      garmentStatusTimeline.open(
        item.garmentId,
        item.submittedUser,
        item.createdBy,
        item.customer,
        item.garmentType,
        item.fabric ? item.fabric.fabricImage : item.garmentImage,
        item.garmentNumber,
        item.form && item.form.manufacturer && item.form.manufacturer.showName,
        item.garmentStatus
      )
    "
  >
    <div class="status-button d-flex align-center">
      <div class="status-factory">
        <v-icon color="white" size="14">mdi-factory</v-icon>
      </div>
      <span>
        {{ getStatus(item.status).name | status }}
      </span>
      <div
        :style="'background:' + getStatus(item.status).color"
        class="status-hover-icon pl-2 pr-2"
      >
        <v-icon dark size="17">mdi-history</v-icon>
      </div>
    </div>
  </v-chip>
</template>

<script lang="ts">
  import {
    invalidStatus,
    orderStatuses,
    garmentStatuses,
    convertSpecialStatus,
  } from '@/utils/statusUtils';
  import { filters } from '@/utils/filters';
  import GarmentStatusList from '@/components/store/status/GarmentStatusList.vue';

  export default {
    name: 'RetailerStatusChip',
    components: {
      GarmentStatusList,
    },
    props: {
      item: {
        type: Object,
        default: () => {},
      },
      garmentStatusTimeline: {
        type: Object,
        default: () => {},
      },
      statuses: {
        type: Array,
        default: () => [],
      },
    },
    filters,
    data() {
      return {
        showFraction: true,
      };
    },
    methods: {
      getStatus(workflowStatus) {
        let statusName = workflowStatus || '';
        let status = garmentStatuses.find(
          (status) => status.name.toUpperCase() === statusName.toUpperCase()
        );
        if (!status) {
          const orderStatus = orderStatuses.find(
            (o) => o.name.toUpperCase() === statusName.toUpperCase()
          );
          if (orderStatus) {
            status = { ...orderStatus };
            status.name = convertSpecialStatus(status.name);
          } else {
            return { ...invalidStatus };
          }
        }
        const manuControlledStatues = [
          'RECEIVED',
          'AWAITING FABRIC',
          'PRODUCTION',
          'RUSH PRODUCTION',
          'ISSUE',
          'CANCELLED',
        ];
        if (
          this.isPortalDisconnectedGarment(this.item) &&
          manuControlledStatues.includes(statusName.toUpperCase())
        ) {
          status = { ...garmentStatuses[2] }; //Submitted
        }
        return status;
      },
      isPortalSubmittedGarment(garment) {
        if (!garment.form || !garment.form.manufacturer) {
          return false;
        }
        if (
          this.isShippedGarment(garment) ||
          this.isCancelledGarment(garment)
        ) {
          return false;
        }
        const manufacturer = garment.form.manufacturer;
        if (manufacturer.portal && manufacturer.connectedDate) {
          const connDate = new Date(manufacturer.connectedDate);
          const createdDate = garment.created;
          if (createdDate.getTime() <= connDate.getTime()) {
            return false;
          }
        }
        if (garment.submittedDate && manufacturer.portal) {
          return true;
        }
        return false;
      },
      isShippedGarment(garment) {
        const { garmentWorkflowStatusHistory } = garment;
        return garmentWorkflowStatusHistory.some(
          (el) =>
            el.statusWorkflow.toUpperCase() === 'Shipped from Mfr'.toUpperCase()
        );
      },
      isCancelledGarment(garment) {
        const { garmentWorkflowStatusHistory } = garment;
        return garmentWorkflowStatusHistory.some(
          (el) => el.statusWorkflow.toUpperCase() === 'Cancelled'.toUpperCase()
        );
      },
      isPortalDisconnectedGarment(garment) {
        if (!garment.form || !garment.form.manufacturer) {
          return true;
        }
        const manufacturer = garment.form.manufacturer;
        if (manufacturer.portal) {
          return false;
        }
        return true;
      },
      handleMenuOpen(v) {
        if (v) {
          this.$refs['garmentStatusList'] &&
            this.$refs['garmentStatusList'].reset();
        }
      },
    },
  };
</script>
