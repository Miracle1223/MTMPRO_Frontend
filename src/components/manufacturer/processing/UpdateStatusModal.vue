<template>
  <v-dialog v-model="isOpen" :activator="activator" max-width="400">
    <v-card>
      <v-card-text>
        <div class="pb-2">
          Change the status of {{ selectedGarments.length }} garments to:
        </div>
        <v-radio-group dense v-model="status" class="mt-0" hide-details>
          <v-radio
            v-for="item in filteredStatuses"
            :key="item.name"
            :value="item.name"
            :label="item.name"
            class="mb-1"
          >
            <template v-slot:label>
              <v-chip label dark :color="item.color" class="cursor-pointer">
                {{ item.name }}
              </v-chip>
            </template>
          </v-radio>
        </v-radio-group>
      </v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn color="primary" depressed @click="updateStatus">
          Update Status
        </v-btn>
        <v-btn text @click="cancel">Cancel</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
  import { orderStatuses, convertOrderStatus } from '@/utils/statusUtils';

  export default {
    props: {
      activator: String,
      selectedGarments: Array,
    },
    data() {
      return {
        isOpen: false,
        status: '',
        statuses: orderStatuses.slice(),
      };
    },
    computed: {
      filteredStatuses() {
        return this.statuses.filter((el) => {
          return el.name !== 'Shipped';
        });
      },
    },
    methods: {
      open() {
        this.isOpen = true;
        this.status = '';
        this.note = '';
      },
      cancel() {
        this.isOpen = false;
      },
      clearStatus() {
        this.status = '';
      },
      async updateStatus() {
        try {
          if (!this.status) {
            const obj = {
              message: 'Please select a status.',
              color: 'error',
            };
            this.$root.openSnackbar(obj);
            return;
          }

          const ids = this.selectedGarments.map((garment) => garment.id);

          await this.$http.put('/garment/update', {
            ids,
            note: '',
            status: convertOrderStatus(this.status),
            createdBy: this.$auth.user.picture,
            submittedUser: this.$auth.user.sub,
          });

          const obj = {
            message: 'Status updated',
            color: 'success',
          };
          this.$root.openSnackbar(obj);

          this.cancel();
          this.$emit('update-garments', true);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }
      },
    },
  };
</script>
<style scoped lang="scss">
  .v-list--dense::v-deep .v-list-item {
    height: 40px;
  }

  .tiptap-vuetify-editor::v-deep {
    .v-card {
      box-shadow: none;
      outline: 1px #999 solid;
    }
    .ProseMirror {
      min-height: 60px;
      margin-top: 10px !important;
    }
  }
</style>
