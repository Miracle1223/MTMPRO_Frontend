<template>
  <v-card-text class="fabric-text pa-0">
    <div v-if="fabricStatus && isPOEnabled">
      <v-tooltip bottom nudge-top="5" v-if="fabricStatus == 'Pending'">
        <template v-slot:activator="{ on: onTooltip }">
          <v-icon
            v-on="{ ...onTooltip }"
            size="18"
            color="orange"
            style="margin: 0 2px 4px 0"
          >
            mdi-clock
          </v-icon>
        </template>
        Order Pending
      </v-tooltip>
      <v-tooltip bottom nudge-top="5" v-if="fabricStatus == 'Sent'">
        <template v-slot:activator="{ on: onTooltip }">
          <v-icon
            v-on="{ ...onTooltip }"
            size="18"
            color="green"
            style="margin: 0 2px 4px 0"
          >
            mdi-check
          </v-icon>
        </template>
        Submitted
        {{ sendDate | filteredDate }}
      </v-tooltip>
      <v-tooltip bottom nudge-top="5" v-if="fabricStatus == 'Hold'">
        <template v-slot:activator="{ on: onTooltip }">
          <v-icon
            v-on="{ ...onTooltip }"
            size="18"
            color="grey darken-1"
            style="margin: 0 2px 4px 0"
          >
            mdi-pause-circle
          </v-icon>
        </template>
        On Hold
      </v-tooltip>
      <v-tooltip bottom nudge-top="5" v-if="fabricStatus == 'Confirmed'">
        <template v-slot:activator="{ on: onTooltip }">
          <v-icon
            v-on="{ ...onTooltip }"
            size="18"
            color="green"
            style="margin: 0 2px 4px 0"
          >
            mdi-check-all
          </v-icon>
        </template>
        Submitted
        {{ sendDate | filteredDate }}
        (Confirmed)
      </v-tooltip>
    </div>
    <!-- <div v-else>
      <v-tooltip bottom nudge-top="5">
        <template v-slot:activator="{ on: onTooltip }">
          <v-icon
            v-on="{ ...onTooltip }"
            size="18"
            color="green"
            style="margin: 0 2px 4px 0"
          >
            mdi-check
          </v-icon>
        </template>
        In-stock sent with garment order
      </v-tooltip>
    </div> -->
  </v-card-text>
</template>

<script lang="ts">
  import { filters } from '@/utils/filters';

  export default {
    props: {
      activator: String,
      isPOEnabled: {
        type: Boolean,
        default: false,
      },
      fabricStatus: {
        type: String,
        default: '',
      },
      sendDate: {
        type: String,
        default: '',
      },
    },
    data() {
      return {};
    },
    filters,
  };
</script>
<style scoped lang="scss"></style>
