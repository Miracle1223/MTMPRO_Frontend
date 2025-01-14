<template>
  <v-container>
    <v-card flat>
      <v-card-text class="pb-2">
        <v-btn
          color="primary"
          :loading="isloadingCO"
          id="add-orders-button"
          @click="$refs.addAltsModal.open()"
          class="btn-xs-100 elevation-0"
        >
          <v-icon size="17" dark left>mdi-plus</v-icon>
          Add Ticket
        </v-btn>
      </v-card-text>
      <v-card-text class="pt-0">
        <v-data-table
          class="custom-action-icon"
          :loading="loadingCOLT"
          loading-text="Loading... please wait"
          :headers="headers"
          :items-per-page="-1"
          no-data-text="This customer has no alterations. Click 'Add Ticket' to create one."
          hide-default-footer
        ></v-data-table>
      </v-card-text>
    </v-card>
    <AddAlterationsModal ref="addAltsModal"></AddAlterationsModal>
  </v-container>
</template>

<script>
  import AddAlterationsModal from '@/components/store/alterations/AddAlterationsModal.vue';
  export default {
    components: {
      AddAlterationsModal,
    },
    created() {},
    data() {
      return {};
    },
    computed: {},
    methods: {
      open() {
        this.isOpen = true;
      },
    },
  };
</script>

<style scoped lang="scss">
  tbody tr {
    .hover-icon {
      opacity: 0;
      margin-top: 4px;
    }
    &:hover .hover-icon {
      opacity: 1;
    }
  }
</style>
