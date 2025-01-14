<template>
  <v-dialog v-model="isOpen" persistent :activator="activator" max-width="400">
    <v-card>
      <v-card-title class="pb-3">
        Lock Garment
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
        This garment must be locked before the status can be updated. This
        ensures that the garment is not modified after it has been submitted.
      </v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn color="primary" @click="confirmLock" depressed class="pr-3 pl-2">
          Lock Garment and Continue
        </v-btn>
        <v-btn text @click="close()" class="px-4">Go Back</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
  export default {
    props: {
      activator: String,
    },
    data() {
      return {
        isOpen: false,
      };
    },
    methods: {
      open() {
        this.isOpen = true;
      },
      close() {
        this.isOpen = false;
      },
      confirmLock() {
        this.$emit('lock-confirm');
        this.isOpen = false;
      },
    },
  };
</script>
<style scoped lang="scss"></style>
