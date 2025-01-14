<template>
  <div>
    <v-card flat>
      <v-card-title class="headline pb-2">Groups</v-card-title>
      <v-card-text>
        Add groups in the settings below or in any customer profile to quickly
        categorize, search, and sort groups of customers. Ideal for wedding
        parties, events, on-site office visits, etc.
      </v-card-text>
      <v-card-text
        :class="$vuetify.breakpoint.smAndUp ? 'd-flex align-center' : ''"
        class="pt-3 pb-9"
      >
        <v-btn
          id="new-template"
          @click="$refs.addTagModal.open()"
          :block="$vuetify.breakpoint.xs"
          :class="$vuetify.breakpoint.smAndUp ? 'mr-5' : 'mb-6'"
          color="primary"
        >
          <v-icon left size="16" dark>mdi-plus</v-icon>
          Add Group
        </v-btn>
        <v-text-field
          placeholder="Search Groups"
          v-model="search"
          outlined
          hide-details
          prepend-inner-icon="mdi-magnify"
          dense
          :style="$vuetify.breakpoint.smAndUp ? 'max-width:220px' : ''"
        ></v-text-field>
      </v-card-text>
      <v-card-text class="pt-0">
        <v-card outlined class="pa-5" width="600">
          <v-data-table
            :headers="headers"
            :items="tags"
            :loading="false"
            no-data-text="There are currently no tags. Click 'Add Group' to get started."
            :search="search"
            hide-default-footer
            :items-per-page="-1"
            hide-default-header
          >
            <template v-slot:[`item.action`]="{ item }">
              <v-btn
                small
                elevation="1"
                class="mr-2"
                id="manage-Template-Name"
                @click="$refs.editTagModal.open(item)"
              >
                <v-icon
                  size="14"
                  left
                  color="primary"
                  style="margin-right: 2px"
                >
                  mdi-cursor-text
                </v-icon>
                Rename
              </v-btn>
              <v-btn small color="error" icon @click="deleteTag(item)">
                <v-icon size="15">mdi-trash-can-outline</v-icon>
              </v-btn>
            </template>
          </v-data-table>
        </v-card>
      </v-card-text>
    </v-card>

    <add-tag-modal
      ref="addTagModal"
      @updated="fetchStoreTags()"
    ></add-tag-modal>
    <edit-tag-modal
      ref="editTagModal"
      @updated="fetchStoreTags()"
    ></edit-tag-modal>
    <dialog-delete-item
      :item="'tag'"
      :isLoading="loadingRemove"
      @remove="doDeleteTag()"
      ref="removeModal"
    />
  </div>
</template>

<script>
  import { mapGetters } from 'vuex';
  import AddTagModal from '@/components/store/admin-settings/tags/AddTagModal.vue';
  import EditTagModal from '@/components/store/admin-settings/tags/EditTagModal.vue';
  import DialogDeleteItem from '@/components/store/DialogDeleteItem.vue';

  export default {
    components: {
      AddTagModal,
      EditTagModal,
      DialogDeleteItem,
    },
    data() {
      return {
        headers: [
          { text: 'Name', value: 'tag_name', width: '50%' },
          { value: 'action', sortable: false, align: 'right', width: '270px' },
        ],
        search: '',
        tags: [],
        curTag: null,
        loadingRemove: false,
      };
    },
    created() {
      this.fetchStoreTags();
    },
    computed: {
      ...mapGetters(['storeId']),
    },
    methods: {
      async fetchStoreTags() {
        const vm = this;
        try {
          const resp = await this.$http.get(`/stores/tags/${vm.storeId}`);
          vm.tags = resp.data;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      deleteTag(item) {
        this.curTag = item;
        this.$refs.removeModal.open();
      },
      async doDeleteTag() {
        const vm = this;
        vm.loadingRemove = true;
        try {
          const resp = await vm.$http.delete(`/stores/tags/${this.curTag.id}`);
          const obj = {
            message: `${resp.data}`,
            color: 'info',
          };
          vm.$root.openSnackbar(obj);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
        vm.loadingRemove = false;
        vm.$refs.removeModal.cancel();
        await vm.fetchStoreTags();
      },
    },
  };
</script>

<style lang="scss" scoped></style>
