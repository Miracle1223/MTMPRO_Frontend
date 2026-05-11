<template>
  <DialogDatePicker ref="dialogDatePicker" @update="updateEstShippingDate" />
</template>

<script lang="ts">
import { getErrorMessage } from '@/utils/utils';
  import DialogDatePicker from '@/components/store/garments/DialogDatePicker.vue';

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
    methods: {
      open() {
        this.$refs.dialogDatePicker.open();
      },
      async updateEstShippingDate(date) {
        try {
          const ids = this.selectedGarments.map((item) => item.id);

          if (ids.length === 0) {
            return;
          }

          await this.$http.post('/garment/update-est-shipping-date', {
            ids,
            date,
          });

          this.$root.openSnackbar({
            message: 'Est. Shipping Date updated',
            color: 'info',
          });

          this.$emit('update-garments', ids);
        } catch (error) {
          this.$root.openSnackbar({
            message: getErrorMessage(error),
            color: 'error',
          });
        }
      },
    },
  };
</script>
<style scoped lang="scss"></style>
