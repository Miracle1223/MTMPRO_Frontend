<template>
  <div>
    <v-btn v-if="nextStatus" small depressed @click="handleClickNextStatus">
      {{ nextStatus }}<v-icon right size="20">mdi-arrow-right-thin</v-icon>
    </v-btn>
  </div>
</template>

<script lang="ts">
export default {
  props: {
    item: {
      type: Object,
      default: () => {},
    },
  },
  data() {
    return {};
  },
  computed: {
    nextStatus() {
      if (!this.item.statuses) {
        return "";
      }
      const status = (this.item.statuses.name || "").toLowerCase();
      if (!status) {
        return "Received";
      }
      if (status === "new") {
        return "Received";
      }
      if (status === "shipped" || status === "issue") {
        return "";
      }
      if (status === "rush production" || status === "production") {
        return "Shipped";
      }
      if (status === "awaiting fabric") {
        if (this.item.priority === "rush") {
          return "Rush Production";
        } else {
          return "Production";
        }
      }
      if (status === "received") {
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
        } else {
          if (this.item.priority === "rush") {
            return "Rush Production";
          } else {
            return "Production";
          }
        }
      }
      return "";
    },
  },
  methods: {
    handleClickNextStatus() {
      this.$emit("update-status", this.item, this.nextStatus);
    },
  },
};
</script>
<style scoped lang="scss"></style>
