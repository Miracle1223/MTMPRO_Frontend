<template>
  <v-dialog v-model="isOpen" persistent :activator="activator" max-width="400">
    <v-card class="pb-1">
      <v-card-title class="pb-3">
        Lock {{ multiple ? 'selected garments?' : 'garment?' }}
      </v-card-title>
      <v-card-text class="pt-0">
        Locking {{ multiple ? 'these garments' : 'this garment?' }} creates a
        permanent record.
        <help-link to="garment-statuses#garment-locking"></help-link>

        <div class="mt-3">Please note:</div>
        <ul>
          <li>
            You will no longer be able to edit
            {{ multiple ? 'them' : 'the garment' }}.
          </li>
          <li>
            Only Administrators have permission to delete
            {{ multiple ? 'them' : 'it' }}.
          </li>
        </ul>
      </v-card-text>
      <v-card-actions class="pt-2">
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          @click="confirmLock"
          :loading="isLoading"
          :disabled="isLoading"
        >
          Lock Garments
        </v-btn>
        <v-btn text @click="close()" :disabled="isLoading">Cancel</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
  export default {
    props: {
      activator: String,
      multiple: {
        type: Boolean,
        default: false,
      },
      isLoading: {
        type: Boolean,
        default: false,
      },
    },
    data() {
      return {
        isOpen: false,
        status: null,
      };
    },
    methods: {
      open(status = null) {
        this.isOpen = true;
        this.status = status;
        this.$emit('toggleLock');
      },
      close() {
        this.isOpen = false;
        this.$emit('toggleLock');
      },
      confirmLock() {
        this.$emit('lock-confirm', this.status);
      },
    },
  };
</script>
<style scoped lang="scss"></style>
