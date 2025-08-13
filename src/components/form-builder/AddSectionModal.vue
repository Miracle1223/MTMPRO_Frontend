<template>
  <v-dialog v-model="dialog" persistent :activator="activator" max-width="350">
    <v-card>
      <v-card-title>
        {{ action == 'create_section' ? 'Add' : 'Edit' }} Tab Section
      </v-card-title>
      <v-card-text class="pt-0">
        <v-form ref="form" autocomplete="off" v-model="valid" lazy-validation>
          <div>
            <v-text-field
              autofocus
              hide-details
              placeholder="Section Name"
              v-model="name"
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
          :disabled="!name"
          @click="handleEnter"
          :loading="savingName"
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
      formId: Number,
      isMMSection: {
        type: Boolean,
        default: false,
      },
    },
    data() {
      return {
        dialog: false,
        valid: false,
        savingName: false,
        name: '',
        sectionId: null,
        type: null,
        action: null,
      };
    },
    computed: {
      ...mapGetters(['storeId']),
    },
    methods: {
      open(type, action, data) {
        this.dialog = true;
        this.resetForm();
        this.type = type;
        this.action = action;
        if (action == 'update_section') {
          this.sectionId = data.id;
          this.name = data.name;
        }
      },
      resetForm() {
        this.savingName = false;
        this.name = '';
        this.type = null;
        this.action = null;
      },
      async createSection() {
        const vm = this;
        const payload = {
          name: vm.name,
        };
        try {
          vm.savingName = true;
          let resp;
          if (this.isMMSection) {
            resp = await vm.$http.post('/measurement/master/create-section', {
              name: vm.name,
              storeId: vm.storeId,
            });
          } else {
            resp = await vm.$http.post(
              `/${this.type}/measurement-section/${vm.formId}`,
              payload
            );
          }
          const obj = {
            message: 'Section added',
            color: 'success',
          };
          vm.$root.openSnackbar(obj);
          vm.resetForm();
          vm.$emit('update-section', resp.data);
          vm.dialog = false;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }

        vm.savingName = false;
      },
      async updateSection() {
        const vm = this;
        const payload = {
          sectionId: vm.sectionId,
          name: vm.name,
        };
        try {
          vm.savingName = true;
          let resp;
          if (this.isMMSection) {
            resp = await vm.$http.put(
              `/measurement/master/MMsection/${vm.storeId}`,
              {
                sectionId: vm.sectionId,
                name: vm.name,
              }
            );
          } else {
            resp = await vm.$http.put(
              `/${this.type}/measurement-section/${vm.formId}`,
              payload
            );
          }
          const obj = {
            message: 'Section updated',
            color: 'success',
          };
          vm.$root.openSnackbar(obj);
          vm.resetForm();
          vm.$emit('update-section', resp.data);
          vm.dialog = false;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }

        vm.savingName = false;
      },
      handleEnter() {
        if (!this.name) return;
        this.action == 'create_section'
          ? this.createSection()
          : this.updateSection();
      },
    },
  };
</script>
<style scoped lang="scss"></style>
