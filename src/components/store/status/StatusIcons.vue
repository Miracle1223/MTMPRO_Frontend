<template>
  <div v-if="isRush || isRemake || shipToClient" class="status-icons-container">
    <v-tooltip bottom>
      <template v-slot:activator="{ on }">
        <v-chip
          v-if="isRush"
          v-on="on"
          small
          label
          class="ml-1 px-1 icon-chip rush"
        >
          <v-icon color="error" size="18">mdi-timer-outline</v-icon>
        </v-chip>
      </template>
      <span>Rush Order</span>
    </v-tooltip>
    <v-tooltip bottom>
      <template v-slot:activator="{ on }">
        <v-chip
          v-if="isRemake"
          v-on="on"
          small
          label
          class="ml-1 px-1 icon-chip remake"
        >
          <v-icon color="warning" size="19">mdi-reload-alert</v-icon>
        </v-chip>
      </template>
      <span>Remake</span>
    </v-tooltip>

    <v-tooltip bottom>
      <template v-slot:activator="{ on }">
        <v-chip
          v-if="shipToClient"
          v-on="on"
          small
          label
          class="ml-1 px-1 icon-chip ship"
        >
          <v-icon color="#3772b5" size="18">mdi-package-variant-closed</v-icon>
        </v-chip>
      </template>
      <span>Ship to Customer</span>
    </v-tooltip>
  </div>
</template>

<script>
  export default {
    name: 'StatusIcons', // Renamed to StatusIcons
    props: {
      garment: {
        type: Object,
        required: true,
      },
    },
    computed: {
      isRush() {
        return this.garment.priority === 'rush';
      },
      isRemake() {
        return this.garment.remake;
      },
      shipToClient() {
        return this.garment.shipToClient;
      },
    },
  };
</script>

<style lang="scss" scoped>
  .status-icons-container {
    width: max-content;
  }
  .icon-chip::v-deep {
    height: 26px;
    &.rush {
      background: #fdf2f2;
    }
    &.remake {
      background: #fef6eb;
    }
    &.ship {
      background: #f2f6ff;
    }
  }
  /* Add any specific styling for the component here */
</style>
