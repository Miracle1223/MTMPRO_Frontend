<template>
  <v-dialog v-model="dialog" persistent max-width="350">
    <v-card>
      <v-card-title>
        {{ type === 'create-section' ? 'Add' : 'Edit' }} Section
      </v-card-title>
      <v-card-text class="pt-0">
        <v-form ref="form" autocomplete="off" v-model="valid" lazy-validation>
          <div>
            <v-text-field
              outlined
              autofocus
              hide-details
              placeholder="Section Name"
              v-model="name"
              @keydown.enter.prevent="handleEnter"
              class="pt-0 mt-0"
            ></v-text-field>
          </div>
        </v-form>
        <div class="mt-4 caption">
          Sections and section names are for internal reference only, and are
          not displayed on orders. All fields inside of a section are displayed
          normally.
        </div>
      </v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          depressed
          :disabled="!name || loading"
          @click="save"
          :loading="loading"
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
  import { createSectionField } from '@/utils/apiService';

  export default {
    props: {
      selectedFields: {
        type: Array,
        required: true,
      },
    },
    data() {
      return {
        dialog: false,
        valid: false,
        name: '',
        field: {},
        type: '',
        loading: false,
      };
    },
    computed: {
      ...mapGetters(['storeId']),
    },
    methods: {
      open(field, type) {
        this.dialog = true;
        this.field = field;
        this.resetForm();
        this.type = type;
        if (type == 'update-section') {
          this.name = field.name;
        }
      },
      resetForm() {
        this.loading = false;
        this.name = '';
      },
      async save() {
        this.loading = true;
        this.type === 'create-section'
          ? this.createSection()
          : this.updateSection();
      },
      async createSection() {
        this.field.name = this.name;
        this.field.logic = '';
        this.field.sectionId = null;
        this.field.sortOrder = this.selectedFields[0].sortOrder;

        const selectedIds = this.selectedFields.map((item) => item.id);
        this.field.wrapSection = JSON.stringify(selectedIds);

        try {
          const resp = await createSectionField(this.field);
          const obj = {
            message: 'Field created',
            color: 'info',
          };
          this.$root.openSnackbar(obj);
          this.$emit('fieldCreated', resp.data);
        } catch (error) {
          let message = 'Something went wrong';

          if (error.response && error.response.statusText) {
            message = error.response.statusText;
          } else if (error.message) {
            message = error.message; // For your custom error
          }

          const obj = {
            message,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        } finally {
          this.loading = false;
          this.dialog = false;
        }
      },
      async updateSection() {
        try {
          const options = {
            headers: {
              'Content-Type': 'application/json',
            },
          };
          this.field.parentGarmentTypeId = this.field.parentGarmentType
            ? this.field.parentGarmentType.id
            : null;
          if (this.$route.name === 'admin-settings') {
            this.field.storeId = this.storeId;
            this.field.parentManufacturerId = this.field.parentManufacturer
              ? this.field.parentManufacturer.id
              : null;
          }
          const payload = {
            ...this.field,
            name: this.name,
          };
          const resp = await this.$http.put(
            '/field/' + this.field.id,
            payload,
            options
          );
          console.log('==============', payload);
          const obj = {
            message: 'Field updated',
            color: 'info',
          };
          const { field, changes } = resp.data;
          this.$emit('fieldUpdated', field, changes);
          this.$root.openSnackbar(obj);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        } finally {
          this.loading = false;
        }
        this.dialog = false;
      },
      handleEnter() {
        if (this.name) {
          this.save();
        }
      },
    },
  };
</script>
