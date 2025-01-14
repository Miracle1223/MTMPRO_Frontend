<template>
  <v-dialog v-model="dialog" persistent :activator="activator" max-width="350">
    <v-card>
      <v-card-title>Add Group</v-card-title>
      <v-card-text class="pt-0">
        <v-form ref="form" autocomplete="off" v-model="valid" lazy-validation>
          <div>
            <v-text-field
              autofocus
              hide-details
              placeholder="Group Name"
              v-model="tag_name"
              @keydown.enter.prevent="handleEnter"
              class="pt-0 mt-0"
            ></v-text-field>
          </div>
        </v-form>
      </v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          depressed
          @click="createTag()"
          :loading="savingTag"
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
        savingTag: false,
        tag_name: '',
      };
    },
    computed: {
      ...mapGetters(['storeId']),
    },
    methods: {
      open() {
        this.dialog = true;
        this.resetForm();
      },
      resetForm() {
        this.savingTag = false;
        this.tag_name = '';
      },
      async createTag() {
        const vm = this;
        if (this.tag_name) {
          const payload = {
            tag_name: this.tag_name,
          };
          try {
            this.savingTag = true;
            const resp = await vm.$http.post(
              `/stores/tags/${this.storeId}`,
              payload
            );
            if (resp.data == 'failed') {
              const obj = {
                message: 'Cannot create tag',
                color: 'error',
              };
              vm.$root.openSnackbar(obj);
              return;
            }
            const obj = {
              message: 'Tag created!',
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

          vm.savingTag = false;
        }
      },
      lowercase() {
        this.tag_name = this.tag_name.toLowerCase();
      },
      handleEnter() {
        this.createTag();
      },
    },
  };
</script>
<style scoped lang="scss"></style>
