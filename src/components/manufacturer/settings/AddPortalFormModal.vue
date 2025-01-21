<template>
  <v-dialog
    v-model="isOpen"
    persistent
    :activator="activator"
    max-width="800"
    scrollable
    :fullscreen="$vuetify.breakpoint.xs"
  >
    <v-card class="pt-5 pl-5 pr-7 pb-7">
      <!-- <template v-if="itemsforTemplate.length !== 0"> -->
      <v-card-title>Add Managed Form</v-card-title>
      <v-btn
        style="position: absolute; z-index: 1; top: 12px; right: 12px"
        class="d-flex"
        icon
        small
        @click="cancel()"
      >
        <v-icon>mdi-close</v-icon>
      </v-btn>
      <v-data-table
        :search="search"
        :headers="headers"
        :items="itemsforTemplate"
        item-key="name+manufacturer.name"
        :sort-by="'manufacturer.name'"
        :sort-asc="true"
        :loading="false"
        no-data-text="No garments available"
        :items-per-page="5"
        @click:row="(item) => selectItem(item)"
      >
        <template v-slot:top>
          <v-text-field
            class="mt-2 mb-3"
            outlined
            prepend-inner-icon="mdi-magnify"
            v-model="search"
            placeholder="Search Garments"
            clear-icon="pb-10"
            hide-details
            style="max-width: 200px"
            dense
          ></v-text-field>
        </template>
        <template v-slot:[`item.action`]="{ item }">
          <v-radio-group
            dense
            v-model="item.action"
            hide-details
            style="width: min-content"
            class="mr-0"
          >
            <v-radio @click="selectItem(item)" :value="true" />
          </v-radio-group>
        </template>
      </v-data-table>
      <div class="mt-3 d-flex justify-end">
        <v-btn
          color="primary"
          @click="handleClickAdd"
          class="mr-2"
          :disabled="disableBtn"
          elevation="0"
        >
          Add
        </v-btn>
        <v-btn text @click="cancel()">Cancel</v-btn>
      </div>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
  import { mapGetters } from 'vuex';
  export default {
    components: {},
    props: {
      activator: String,
      itemsforTemplate: {
        type: Array,
        default: () => [],
      },
    },
    computed: {
      ...mapGetters(['portalId']),
    },
    data() {
      return {
        search: '',
        isOpen: false,
        isLoading: true,
        allowSpaces: [],
        disableBtn: false,
        selectedManfGarment: {},
        headers: [
          {
            text: '',
            value: 'action',
            sortable: false,
          },
          { text: 'Manufacturer', value: 'manufacturer.name' },
          { text: 'Garment', value: 'garmentType.name' },
        ],
      };
    },
    watch: {
      allowSpaces(val) {
        if (val && val.length) {
          this.disableBtn = false;
        } else {
          this.disableBtn = true;
        }
      },
    },
    methods: {
      open() {
        this.isOpen = true;
        this.disableBtn = true;
        this.itemsforTemplate.forEach((el) => {
          if (el.action) {
            el.action = false;
          }
        });
      },
      cancel() {
        this.isOpen = false;
        this.allowSpaces = [];
        this.disableBtn = false;
      },
      selectItem(val) {
        this.selectedManfGarment.manufacturer = val.manufacturer.name;
        this.selectedManfGarment.garment = val.garmentType.name;
        this.itemsforTemplate.forEach((el) => {
          if (el.id === val.id && el.manufacturer.id === val.manufacturer.id) {
            el.action = true;
          } else {
            el.action = false;
          }
        });
        this.allowSpaces = [];
        this.allowSpaces.push(val);
        this.$forceUpdate();
      },
      async handleClickAdd() {
        const vm = this;
        try {
          await vm.$http.post(`/m/portals/forms/${vm.portalId}`, {
            formId: vm.allowSpaces[0].id,
          });

          const obj = {
            message: 'Managed form added',
            color: 'success',
          };
          vm.$root.openSnackbar(obj);
          vm.cancel();
          vm.$emit('added');
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
    },
  };
</script>

<style scoped lang="scss">
  .v-input.v-input--radio-group {
    margin-top: 0;
    padding-top: 0;
  }
  .v-stepper::v-deep {
    .v-stepper__step--active {
      padding-bottom: 12px;
    }
    .v-stepper__content {
      padding-top: 0;
    }
  }
  .v-data-table::v-deep {
    td:first-of-type,
    th:first-of-type {
      width: 50px;
    }
    td:nth-of-type(2),
    th:nth-of-type(2) {
      width: 190px;
    }
    .v-data-table__wrapper {
      min-height: 200px;
    }
    .v-data-footer {
      justify-content: right;
      padding-top: 3px;

      .v-data-footer__select {
        display: none; //hides optional number of rows to display
      }
    }
    tr {
      cursor: pointer;
      i {
        font-size: 18px;
      }
    }
  }
  // }
</style>
