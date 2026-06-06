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
          // garment.created may arrive as a Date OR an ISO string (it's
          // serialized over HTTP), so coerce before comparing.
          const createdDate = garment.created
            ? new Date(garment.created)
            : null;
          if (
            createdDate &&
            !isNaN(createdDate.getTime()) &&
            createdDate.getTime() <= connDate.getTime()
          ) {
            return false;
          }
        }
        if (garment.submittedDate && manufacturer.portal) {
          return true;
        }
        return false;
      },
      isShippedGarment(garment) {
        const history = garment.garmentWorkflowStatusHistory || [];
        return history.some(
          (el) =>
            (el.statusWorkflow || '').toUpperCase() ===
            'Shipped from Mfr'.toUpperCase()
        );
      },
      isCancelledGarment(garment) {
        const history = garment.garmentWorkflowStatusHistory || [];
        return history.some(
          (el) =>
            (el.statusWorkflow || '').toUpperCase() ===
            'Cancelled'.toUpperCase()
        );
      },
      handleMenuOpen(v) {
        if (v) {
          this.$refs['garmentStatusList'] &&
            this.$refs['garmentStatusList'].reset();
        }
      },
      getGarmentStatus() {
        if (this.item.statusId) {
          const status = (this.storeStatuses || []).find(
            (status) =>
              status.id === this.item.statusId ||
              (status.name || '').toLowerCase() ==
                (this.item.status || '').toLowerCase()
          );

          // If status not found in store, create a fallback object from item data
          if (!status) {
            return {
              id: this.item.statusId,
              name: this.item.status,
              color: '#999999', // Gray color as fallback
              _isFallback: true,
            };
          }

          return status;
        } else {
          return this.item.statuses;
        }
      },
    },
    computed: {
      ...mapGetters(['storeStatuses']),
      canChangeStatus() {
        const garmentId = this.item.id || this.item.garmentId;
        const garmentStatus = this.getGarmentStatus();
        const isPortalSubmitted = this.isPortalSubmittedGarment(this.item);
        const editableStatuses = ['Draft', 'Ready for Review', 'New'];
        const isEditableStatus =
          garmentStatus && editableStatuses.includes(garmentStatus.name);
        const canChange =
          garmentStatus && (!isPortalSubmitted || isEditableStatus);

        if (!canChange) {
          // Provide specific reasons why the status cannot be changed
          if (!garmentStatus) {
            console.warn(
              `❌ STATUS CHANGE BLOCKED: Garment status not found for ID: ${garmentId}`
            );
          } else if (isPortalSubmitted && !isEditableStatus) {
            console.warn(
              `❌ STATUS CHANGE BLOCKED: Garment (ID: ${garmentId}) is portal-submitted ` +
                `with status "${garmentStatus.name}" which is not editable. ` +
                `Only the following statuses can be edited for portal submissions: [${editableStatuses.join(
                  ', '
                )}]`
            );
          }
        }

        return canChange;
      },
    },
  };
</script>
