<template>
  <v-dialog v-model="isOpen" :activator="activator" max-width="600">
    <v-card class="pa-1">
      <v-card-title class="pb-0">Update Status</v-card-title>
      <v-card-text class="pt-0">
        <div class="pb-2">
          {{ selectedGarments.length }} garments are selected
        </div>
        <v-row>
          <v-col cols="12" md="5">
            <v-radio-group v-model="status">
              <template v-for="(item, index) in statuses">
                <v-radio :key="index" :value="item.name" dense>
                  <template v-slot:label>
                    <v-chip
                      small
                      label
                      class="status-chip pointer"
                      dark
                      :color="item.color"
                    >
                      {{ item.name | status }}
                    </v-chip>
                  </template>
                </v-radio>
              </template>
            </v-radio-group>
          </v-col>
          <v-col cols="12" md="7">
            <v-card outlined class="hover-card-border">
              <tiptap-vuetify
                data-private
                placeholder="Add a note to the updated status..."
                @focus="isFocused = true"
                @blur="isFocused = false"
                :extensions="extensions"
                :class="{ 'tiptap-focus': isFocused }"
                class=""
                v-model="note"
              />
            </v-card>
          </v-col>
        </v-row>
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
  import {
    TiptapVuetify,
    Bold,
    Underline,
    BulletList,
    OrderedList,
    ListItem,
    Link,
  } from 'tiptap-vuetify';
  import { garmentStatuses, importantStatuses } from '@/utils/statusUtils';
  import { mapGetters } from 'vuex';
  import { filters } from '@/utils/filters';

  export default {
    components: {
      TiptapVuetify,
    },
    props: {
      activator: String,
      selectedGarments: Array,
    },
    filters,
    data() {
      return {
        isOpen: false,
        isFocused: false,
        extensions: [Link, Bold, Underline, ListItem, BulletList, OrderedList],
        note: '',
        status: '',
        garmentStatuses,
        importantStatuses,
        statuses: [],
      };
    },
    computed: {
      ...mapGetters(['storeId', 'isAltsEnabled', 'isPOEnabled']),
    },
    created() {
      this.importantStatuses = this.importantStatuses.filter((status) => {
        if (status == 'Fabric Ordered' && !this.isPOEnabled) {
          return false;
        }
        if (status == 'Alterations' && !this.isAltsEnabled) {
          return false;
        }
        return true;
      });
    },
    methods: {
      open() {
        this.isOpen = true;
        this.statuses = [];
        this.status = '';
        this.note = '';
        this.fetchStatuses();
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
            note: this.note,
            status: this.status,
            createdBy: this.$auth.user.picture,
            submittedUser: this.$auth.user.sub,
          });

          const obj = {
            message: 'Status updated',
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
      async fetchStatuses() {
        try {
          const resp = await this.$http.get('/stores/statuses/' + this.storeId);

          this.statuses = this.garmentStatuses
            .filter((item) => {
              if (
                this.importantStatuses.find(
                  (status) => status.toUpperCase() == item.name.toUpperCase()
                )
              ) {
                return true;
              }

              let status = resp.data.find(
                (st) => st.name.toUpperCase() == item.name.toUpperCase()
              );

              if (status && !status.isVisible) {
                return false;
              }

              return true;
            })
            .map((item) => {
              const obj = { ...item };
              obj.count = 0;
              return obj;
            });
        } catch (error) {
          console.error(error);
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
  .status-chip {
    margin-top: -2px;
  }
  .v-list--dense::v-deep .v-list-item {
    height: 40px;
  }

  .tiptap-vuetify-editor::v-deep {
    .v-card {
      box-shadow: none;
    }
    .ProseMirror {
      min-height: 120px;
      margin-top: 10px !important;
    }
  }
</style>
