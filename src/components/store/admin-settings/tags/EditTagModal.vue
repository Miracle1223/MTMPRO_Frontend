<template>
  <v-dialog v-model="dialog" persistent :activator="activator" max-width="350">
    <v-card>
      <v-card-title>Edit Group Name</v-card-title>
      <v-card-text class="pt-0">
        <v-form ref="form" autocomplete="off" v-model="valid" lazy-validation>
          <div>
            <v-text-field
              class="mt-0 pt-0"
              autofocus
              hide-details
              placeholder="Tag Name"
              v-model="tag_name"
              @keydown.enter.prevent="handleEnter"
            ></v-text-field>
          </div>
        </v-form>
      </v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          depressed
          @click="updateTag()"
          :loading="updatingTag"
        >
          Save
        </v-btn>
        <v-btn
          depressed
          @click="
            resetForm();
            dialog = false;
          "
        >
          Cancel
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
  import { mapGetters } from 'vuex';

  export default {
    props: {
      activator: String,
      selectedStores: {
        type: Array,
        default: () => [],
      },
    },
    data() {
      return {
        dialog: false,
        valid: false,
        updatingTag: false,
        tag_name: '',
        tag_id: 0,
      };
    },
    computed: {
      ...mapGetters(['storeId']),
    },
    methods: {
      open(item) {
        this.dialog = true;
        this.resetForm();
        this.tag_name = item.tag_name;
        this.tag_id = item.id;
      },
      resetForm() {
        this.updatingTag = false;
        this.tag_name = '';
      },
      async updateTag() {
        const vm = this;
        if (this.tag_name) {
          const payload = {
            tag_name: this.tag_name,
          };
          try {
            this.updatingTag = true;
            const resp = await vm.$http.put(
              `/stores/tags/${this.tag_id}`,
              payload
            );
            if (resp.data == 'failed') {
              const obj = {
                message: 'Cannot update tag',
                color: 'error',
              };
              vm.$root.openSnackbar(obj);
              return;
            }
            const obj = {
              message: 'Tag updated!',
              color: 'success',
            };
            vm.$root.openSnackbar(obj);
            vm.resetForm();
            this.$emit('updated');
            vm.dialog = false;
          } catch (error) {
            const obj = {
              message: `${error.response.statusText}`,
              color: 'error',
            };
            vm.$root.openSnackbar(obj);
          }

          vm.updatingTag = false;
        }
      },
      lowercase() {
        this.tag_name = this.tag_name.toLowerCase();
      },
      handleEnter() {
        this.updateTag();
      },
    },
  };
</script>
<style scoped lang="scss"></style>
