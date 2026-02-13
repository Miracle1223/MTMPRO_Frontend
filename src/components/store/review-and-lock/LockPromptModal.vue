<template>
  <v-dialog v-model="isOpen" persistent :activator="activator" max-width="400">
    <v-card class="pa-1">
      <v-card-title class="pb-3">
        Lock {{ multiple ? 'Multiple Garments' : 'Garment' }}
      </v-card-title>
      <v-card-text class="pt-0">
        This action will create
        {{
          multiple
            ? 'permanent records of the selected garments'
            : 'a permanent record of this garment'
        }}. Once {{ multiple ? 'the garments are' : 'a garment is' }} locked,
        {{ multiple ? 'they' : 'it' }} can no longer be edited and can only be
        deleted by an Administrator.
      </v-card-text>
      <v-card-actions class="pt-2">
        <v-spacer></v-spacer>
        <v-btn color="primary" @click="confirmLock">
          <!-- <v-icon size="16" left>mdi-lock</v-icon> -->
          Lock Garments
        </v-btn>
        <v-btn text @click="close()">Cancel</v-btn>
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
        this.isOpen = false;
      },
    },
  };
</script>
<style scoped lang="scss"></style>
