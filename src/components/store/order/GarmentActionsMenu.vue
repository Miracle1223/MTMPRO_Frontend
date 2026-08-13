<template>
  <!-- Anchored to the activator and opening upward, so it sits over the row it
       acts on rather than beside it. offset-x placed it 200px to the left,
       which read as a flyout and left it unconnected to the icon. -->
  <!-- Reverse slide: the menu opens upward, so it should rise out of the icon
       rather than drop down into place against its own direction. -->
  <v-menu
    right
    top
    offset-y
    transition="slide-y-reverse-transition"
    close-delay="200"
  >
    <template v-slot:activator="{ on, attrs }">
      <v-btn icon v-bind="attrs" v-on="on">
        <v-icon :size="iconSize">{{ activatorIcon }}</v-icon>
      </v-btn>
    </template>
    <v-list v-if="!loading" dense class="py-1">
      <v-list-item class="pl-4 pr-10" @click="$emit('download-pdf')">
        <v-list-item-icon class="mr-2">
          <v-icon size="18">mdi-file-document-outline</v-icon>
        </v-list-item-icon>
        <v-list-item-title>Download PDF</v-list-item-title>
      </v-list-item>
      <v-list-item class="pl-4 pr-10" @click="$emit('download-excel')">
        <v-list-item-icon class="mr-2">
          <v-icon size="18">mdi-file-excel-outline</v-icon>
        </v-list-item-icon>
        <v-list-item-title>Download Excel</v-list-item-title>
      </v-list-item>
      <v-divider class="my-1"></v-divider>
      <v-list-item
        @click="$emit('lock')"
        :disabled="isLocked"
        class="pl-4 pr-10"
      >
        <v-list-item-icon class="mr-2">
          <v-icon size="18" :disabled="isLocked">mdi-lock-outline</v-icon>
        </v-list-item-icon>
        <v-list-item-title>Lock</v-list-item-title>
      </v-list-item>
      <v-divider class="my-1"></v-divider>
      <v-list-item
        @click="$emit('remove')"
        :disabled="deleteDisabled"
        class="pl-4 pr-10"
      >
        <v-list-item-icon class="mr-2">
          <v-icon color="error" size="17" :disabled="deleteDisabled">
            mdi-trash-can-outline
          </v-icon>
        </v-list-item-icon>
        <v-list-item-title class="error--text">
          <span v-if="isLocked && !$auth.isStoreUser">Delete (Admin)</span>
          <span v-else>Delete</span>
        </v-list-item-title>
      </v-list-item>
    </v-list>
  </v-menu>
</template>

<script>
  export default {
    name: 'GarmentActionsMenu',
    props: {
      garment: {
        type: Object,
        required: true,
      },
      loading: {
        type: Boolean,
        default: false,
      },
      activatorIcon: {
        type: String,
        default: 'mdi-dots-vertical',
      },
      iconSize: {
        type: [String, Number],
        default: 20,
      },
    },
    computed: {
      isLocked() {
        return this.garment.garmentStatus === 'locked';
      },
      deleteDisabled() {
        return this.isLocked && this.$auth.isStoreUser;
      },
    },
  };
</script>
