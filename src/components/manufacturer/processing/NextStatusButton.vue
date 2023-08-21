<template>
  <v-btn
    v-if="nextStatus"
    small
    depressed
    @click="handleClickNextStatus"
    style="background: transparent"
  >
    <div
      style="filter: contrast(1.25) brightness(0.7)"
      :style="'color:' + item.statuses.color"
    >
      {{ nextStatus }}
    </div>
    <v-icon
      right
      size="20"
      :style="'color:' + item.statuses.color + '!important'"
      style="filter: contrast(1.25) brightness(0.7)"
      >mdi-arrow-right-thin</v-icon
    >
    <div
      :style="'background-color:' + item.statuses.color"
      style="position: absolute; opacity: 0.12; inset: 0"
    ></div>
  </v-btn>
</template>

<script lang="ts">
export default {
  props: {
    item: {
      type: Object,
      default: () => {},
    },
  },
  computed: {
    nextStatus() {
      const statuses = (this.item.statuses.name || "").toLowerCase();

      switch (statuses) {
        case "":
        case "new":
          return "Received";

        case "shipped":
        case "issue":
          return "";

        case "rush production":
        case "production":
          return "Shipped";

        case "awaiting fabric":
          if (this.item.priority === "rush") {
            return "Rush Production";
          }
          return "Production";

        case "received":
          if (
            (!this.item.isStockFabric && this.item.fabricSourceId) ||
            (this.item.isStockFabric &&
              this.item.fabricSourceId &&
              this.item.fabricName !== "In-Stock") ||
            (!this.item.isStockFabric2 && this.item.fabricSourceId2) ||
            (this.item.isStockFabric2 &&
              this.item.fabricSourceId2 &&
              this.item.fabricName2 !== "In-Stock")
          ) {
            return "Awaiting Fabric";
          }
          if (this.item.priority === "rush") {
            return "Rush Production";
          }
          return "Production";

        default:
          return "";
      }
    },
    // statusColor() {
    //   const statusName = this.nextStatus.toLowerCase();
    //   return this.item.statuses &&
    //     this.item.statuses.name.toLowerCase() === statusName
    //     ? this.item.statuses.color || ""
    //     : "";
    // },
  },
  methods: {
    handleClickNextStatus() {
      this.$emit("update-status", this.item, this.nextStatus);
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
}
</style>
