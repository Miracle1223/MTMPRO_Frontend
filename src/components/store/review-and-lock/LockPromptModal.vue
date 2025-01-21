<template>
  <v-dialog v-model="isOpen" persistent :activator="activator" max-width="400">
    <v-card>
      <v-card-title class="pb-3">
        Lock {{ multiple ? 'Multiple' : '' }} Garment
        <!-- <v-spacer></v-spacer>
        <v-btn
          plain
          icon
          :ripple="false"
          @click="openSupportSite('https://support.mtmpro.com/54')"
        >
          <v-icon size="20">
            mdi-help-circle-outline
          </v-icon>
        </v-btn> -->
      </v-card-title>
      <v-card-text class="pt-0 pb-10">
        This action will create a permanent record of this garment. Once a
        garment is locked, it can no longer be edited and can only be deleted by
        an Administrator.
      </v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn color="primary" @click="confirmLock" depressed class="pr-3 pl-2">
          <v-icon size="16" left>mdi-lock</v-icon>
          Lock
        </v-btn>
        <v-btn text @click="close()" class="px-4">Cancel</v-btn>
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
      };
    },
    methods: {
      open() {
        this.isOpen = true;
        this.$emit('toggleLock');
      },
      close() {
        this.isOpen = false;
        this.$emit('toggleLock');
      },
      confirmLock() {
        this.$emit('lock-confirm');
        this.isOpen = false;
      },
    },
  };
</script>
<style scoped lang="scss"></style>
