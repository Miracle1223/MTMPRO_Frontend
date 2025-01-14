<template>
  <v-dialog v-model="dialog" persistent :activator="activator" max-width="400">
    <v-card>
      <v-card-title>Mfr Reference #</v-card-title>
      <v-card-text class="pt-0">
        <v-form ref="form" autocomplete="off">
          <div>
            <v-text-field
              autofocus
              hide-details
              dense
              outlined
              placeholder="Mfr Reference #"
              v-model="mfrRef"
              @keydown.enter.prevent="handleEnter"
            ></v-text-field>
          </div>
        </v-form>
      </v-card-text>
      <v-card-actions class="pt-0">
        <v-spacer></v-spacer>
        <v-btn color="primary" depressed @click="updateMfrRef">Save</v-btn>
        <v-btn depressed @click="cancel">Cancel</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
  export default {
    props: {
      activator: String,
      selectedGarments: Array,
    },
    data() {
      return {
        dialog: false,
        mfrRef: false,
        savingTag: false,
      };
    },
    methods: {
      open() {
        this.dialog = true;
        this.mfrRef = '';
      },
      cancel() {
        this.dialog = false;
      },
      async updateMfrRef() {
        const vm = this;
        try {
          if (!vm.mfrRef) {
            const obj = {
              message: 'Please input mfr reference #.',
              color: 'error',
            };
            this.$root.openSnackbar(obj);
            return;
          }

          const ids = vm.selectedGarments.map((garment) => garment.id);

          await vm.$http.put(`garment/portal/mfr/batch`, {
            garmentIds: ids,
            mfrRef: vm.mfrRef,
          });

          const obj = {
            message: 'Mfr Reference # updated',
            color: 'success',
          };
          this.$root.openSnackbar(obj);

          this.cancel();
          this.$emit('update-garments', ids);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }
      },
      handleEnter() {
        this.updateMfrRef();
      },
    },
  };
</script>
<style scoped lang="scss"></style>
