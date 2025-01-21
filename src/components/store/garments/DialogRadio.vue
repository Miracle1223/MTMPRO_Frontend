<template>
  <v-dialog v-model="dialog" persistent :activator="activator" max-width="400">
    <v-card>
      <v-card-title>{{ title }}</v-card-title>
      <v-card-text class="pt-0">
        <v-form ref="form" autocomplete="off">
          <div>
            <v-radio-group dense v-model="isSelected" class="mt-0" hide-details>
              <v-radio label="Yes" :value="true"></v-radio>
              <v-radio label="No" :value="false"></v-radio>
            </v-radio-group>
          </div>
        </v-form>
      </v-card-text>
      <v-card-actions class="pt-0">
        <v-spacer></v-spacer>
        <v-btn color="primary" depressed @click="save">Ok</v-btn>
        <v-btn depressed @click="cancel">Cancel</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
  import { mapGetters } from 'vuex';

  export default {
    props: {
      activator: String,
      title: {
        type: String,
        default: '',
      },
    },
    data() {
      return {
        dialog: false,
        isSelected: false,
      };
    },
    computed: {
      ...mapGetters(['storeId']),
    },
    methods: {
      open() {
        this.dialog = true;
        this.isSelected = false;
      },
      cancel() {
        this.dialog = false;
      },
      save() {
        this.dialog = false;
        this.$emit('update', this.isSelected);
      },
    },
  };
</script>
<style scoped lang="scss"></style>
