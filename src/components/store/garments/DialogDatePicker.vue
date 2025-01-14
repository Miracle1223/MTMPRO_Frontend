<template>
  <v-dialog v-model="isOpen" persistent :activator="activator" max-width="350">
    <v-card>
      <v-card-title class="pb-3">Choose date</v-card-title>
      <v-card-text class="pt-0">
        <v-date-picker
          :min="new Date().toISOString().slice(0, 10)"
          v-model="defaultFormatDate"
          color="accent"
          no-title
          class="pb-3"
        ></v-date-picker>
      </v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn text @click="cancel">Cancel</v-btn>
        <v-btn
          depressed
          dark
          color="primary"
          @click="save"
          :loading="isLoading"
        >
          Ok
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
  export default {
    props: {
      activator: String,
      isLoading: {
        type: Boolean,
        default: false,
      },
      selectedCount: {
        type: Number,
        default: 0,
      },
      totalCount: {
        type: Number,
        default: 0,
      },
    },
    data() {
      return {
        isOpen: false,
        defaultFormatDate: '',
      };
    },
    methods: {
      open() {
        this.isOpen = true;
        this.defaultFormatDate = '';
      },
      cancel() {
        this.isOpen = false;
      },
      save() {
        this.isOpen = false;
        // console.log(this.defaultFormatDate);
        this.$emit('update', this.formatDate(this.defaultFormatDate));
      },
      formatDate(date) {
        if (!date) return null;
        const [year, month, day] = date.split('-');
        return `${month}/${day}/${year}`;
      },
    },
  };
</script>
<style scoped lang="scss"></style>
