<template>
  <DialogDatePicker ref="dialogDatePicker" @update="updateEstShippingDate" />
</template>

<script lang="ts">
import { mapGetters } from "vuex";
import DialogDatePicker from "@/components/store/garments/DialogDatePicker.vue";

export default {
  components: {
    DialogDatePicker,
  },
  props: {
    activator: String,
    selectedGarments: Array,
  },
  data() {
    return {};
  },
  computed: {
    ...mapGetters(["storeId"]),
  },
  methods: {
    open() {
      this.$refs.dialogDatePicker.open();
    },
    async updateEstShippingDate(date) {
      const vm = this;
      try {
        const ids = vm.selectedGarments.map((item) => item.id);
        if (!ids.length) {
          return;
        }
        await vm.$http.post("/garment/update-est-shipping-date", {
          ids,
          date,
        });

        const obj = {
          message: "Garment Info Updated",
          color: "info",
        };
        vm.$root.openSnackbar(obj);
        this.$emit("update-garments", ids);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
  },
};
</script>
<style scoped lang="scss"></style>
