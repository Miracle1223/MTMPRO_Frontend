<template>
  <div>
    <v-card flat>
      <v-card-title class="headline pb-2">Tags</v-card-title>
      <v-card-text>
        Add tags in the settings below or in any client profile to quickly
        categorize, search, and sort groups of customers. Ideal for wedding
        parties, events, sports teams, and more.
        <!-- <a
          href="https://my.mtmpro.com/support-site#/76"
          target="_blank"
          class="ml-2"
          >Learn more</a
        >
        <v-icon size="16" color="grey" class="ml-1">mdi-open-in-new</v-icon> -->
      </v-card-text>
      <v-card-text
        class="pb-3"
        :class="$vuetify.breakpoint.smAndUp ? 'd-flex align-center' : ''"
      >
        <v-btn
          color="primary"
          id="new-form"
          :block="$vuetify.breakpoint.xs"
          :class="$vuetify.breakpoint.smAndUp ? 'mr-2' : 'mb-3'"
          elevation="0"
          @click="$refs.addTagModal.open()"
        >
          <v-icon left size="17" dark>mdi-plus</v-icon>Add Tag
        </v-btn>
        <v-text-field
          placeholder="Search Tags"
          v-model="search"
          solo
          flat
          hide-details
          prepend-inner-icon="mdi-magnify"
          dense
          class="ml-3"
          :style="$vuetify.breakpoint.smAndUp ? 'max-width:300px' : ''"
        ></v-text-field>
      </v-card-text>
      <v-card-text class="pt-0">
        <v-data-table
          :headers="headers"
          :items="tags"
          :loading="false"
          no-data-text="There are currently no tags. Click 'Add Tag' to get started."
          :search="search"
          :items-per-page="10"
        >
          <template v-slot:[`item.action`]="{ item }">
            <v-btn
              small
              elevation="1"
              class="mr-2"
              id="manage-Template-Name"
              @click="$refs.editTagModal.open(item)"
            >
              <v-icon size="14" left color="primary" style="margin-right: 2px"
                >mdi-cursor-text</v-icon
              >Rename
            </v-btn>
            <v-btn small color="error" icon @click="deleteTag(item)">
              <v-icon size="15">mdi-trash-can-outline</v-icon>
            </v-btn>
          </template>
        </v-data-table>
      </v-card-text>
    </v-card>

    <add-tag-modal ref="addTagModal" @updated="fetchStoreTags()">
    </add-tag-modal>
    <edit-tag-modal ref="editTagModal" @updated="fetchStoreTags()">
    </edit-tag-modal>
    <dialog-delete-item
      :item="'tag'"
      :isLoading="loadingRemove"
      @remove="doDeleteTag()"
      ref="removeModal"
    />
  </div>
</template>

<script>
import { mapGetters } from "vuex";
import AddTagModal from "@/components/store/admin-settings/tags/AddTagModal.vue";
import EditTagModal from "@/components/store/admin-settings/tags/EditTagModal.vue";
import DialogDeleteItem from "@/components/store/DialogDeleteItem.vue";

export default {
  components: {
    AddTagModal,
    EditTagModal,
    DialogDeleteItem,
  },
  data() {
    return {
      headers: [
        { text: "Name", value: "tag_name", width: "50%" },
        { value: "action", sortable: false, align: "right", width: "270px" },
      ],
      search: "",
      tags: [],
      curTag: null,
      loadingRemove: false,
    };
  },
  created() {
    this.fetchStoreTags();
  },
  computed: {
    ...mapGetters(["storeId"]),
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
          color: "error",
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
          color: "info",
        };
        vm.$root.openSnackbar(obj);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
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
