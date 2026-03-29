<template>
  <v-chip
    v-if="canChangeStatus"
    class="px-0 status-chip"
    dark
    small
    label
    :color="getGarmentStatus().color"
  >
    <v-menu
      offset-y
      eager
      content-class="elevation-3"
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
          {{ getGarmentStatus().name }}
          <div
            :style="'background:' + getGarmentStatus().color"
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
        {{ getStatus(item.status).name }}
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
  import { mapActions, mapGetters } from 'vuex';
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
        return status;
      },
      isPortalSubmittedGarment(garment) {
        console.log(
          'isPortalSubmittedGarment called for garment:',
          garment.id || garment.garmentId
        );
        if (!garment.form || !garment.form.manufacturer) {
          console.log('No form or manufacturer, returning false');
          return false;
        }
        if (
          this.isShippedGarment(garment) ||
          this.isCancelledGarment(garment)
        ) {
          console.log('Garment is shipped or cancelled, returning false');
          return false;
        }
        const manufacturer = garment.form.manufacturer;
        console.log('Manufacturer:', manufacturer);
        if (manufacturer.portal && manufacturer.connectedDate) {
          const connDate = new Date(manufacturer.connectedDate);
          const createdDate = garment.created;
          console.log(
            'Connected date:',
            connDate,
            'Created date:',
            createdDate
          );
          if (createdDate.getTime() <= connDate.getTime()) {
            console.log('Created before connected, returning false');
            return false;
          }
        }
        if (garment.submittedDate && manufacturer.portal) {
          console.log('Has submittedDate and portal, returning true');
          return true;
        }
        console.log('No conditions met, returning false');
        return false;
      },
      isShippedGarment(garment) {
        const { garmentWorkflowStatusHistory } = garment;
        const result = garmentWorkflowStatusHistory.some(
          (el) =>
            el.statusWorkflow.toUpperCase() === 'Shipped from Mfr'.toUpperCase()
        );
        console.log(
          'isShippedGarment result:',
          result,
          'for history:',
          garmentWorkflowStatusHistory
        );
        return result;
      },
      isCancelledGarment(garment) {
        const { garmentWorkflowStatusHistory } = garment;
        const result = garmentWorkflowStatusHistory.some(
          (el) => el.statusWorkflow.toUpperCase() === 'Cancelled'.toUpperCase()
        );
        console.log(
          'isCancelledGarment result:',
          result,
          'for history:',
          garmentWorkflowStatusHistory
        );
        return result;
      },
      handleMenuOpen(v) {
        if (v) {
          this.$refs['garmentStatusList'] &&
            this.$refs['garmentStatusList'].reset();
        }
      },
      getGarmentStatus() {
        console.log(
          'getGarmentStatus called, item.statusId:',
          this.item.statusId,
          'item.status:',
          this.item.status
        );
        if (this.item.statusId) {
          const status = this.storeStatuses.find(
            (status) =>
              status.id === this.item.statusId ||
              status.name.toLowerCase() == this.item.status.toLowerCase()
          );
          console.log('Found status by statusId:', status);
          return status;
        } else {
          console.log(
            'No statusId, returning item.statuses:',
            this.item.statuses
          );
          return this.item.statuses;
        }
      },
    },
    computed: {
      ...mapGetters(['storeStatuses']),
      canChangeStatus() {
        const garmentStatus = this.getGarmentStatus();
        const isPortalSubmitted = this.isPortalSubmittedGarment(this.item);
        const editableStatuses = ['Draft', 'Ready for Review', 'New'];
        const isEditableStatus =
          garmentStatus && editableStatuses.includes(garmentStatus.name);
        console.log(
          'RetailerStatusChip Debug - Item ID:',
          this.item.id || this.item.garmentId
        );
        console.log(
          'RetailerStatusChip Debug - getGarmentStatus():',
          garmentStatus
        );
        console.log(
          'RetailerStatusChip Debug - isPortalSubmittedGarment():',
          isPortalSubmitted
        );
        console.log(
          'RetailerStatusChip Debug - isEditableStatus:',
          isEditableStatus
        );
        console.log(
          'RetailerStatusChip Debug - canChangeStatus result:',
          garmentStatus && (!isPortalSubmitted || isEditableStatus)
        );
        return garmentStatus && (!isPortalSubmitted || isEditableStatus);
      },
    },
  };
</script>
