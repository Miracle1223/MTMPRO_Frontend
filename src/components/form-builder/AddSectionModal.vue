<template>
  <v-dialog v-model="dialog" persistent :activator="activator" max-width="350">
    <v-card>
      <v-card-title>{{ sectionId ? 'Edit' : 'Add' }} Tab Section</v-card-title>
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
          @click="sectionId ? updateSection() : createSection()"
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
    },
    data() {
      return {
        dialog: false,
        valid: false,
        savingName: false,
        name: '',
        sectionId: null,
      };
    },
    computed: {
      ...mapGetters(['storeId']),
    },
    methods: {
      open(sectionId, sectionName) {
        this.dialog = true;
        this.resetForm();
        this.sectionId = sectionId ? sectionId : null;
        if (this.sectionId) {
          this.name = sectionName;
        }
      },
      resetForm() {
        this.savingName = false;
        this.name = '';
      },
      async createSection() {
        const vm = this;
        const payload = {
          name: vm.name,
        };
        try {
          vm.savingName = true;
          const resp = await vm.$http.post(
            `/forms/measurement-section/${vm.formId}`,
            payload
          );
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
          const resp = await vm.$http.put(
            `/forms/measurement-section/${vm.formId}`,
            payload
          );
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
        if (this.name) {
          this.sectionId ? this.updateSection() : this.createSection();
        }
      },
    },
  };
</script>
<style scoped lang="scss"></style>
