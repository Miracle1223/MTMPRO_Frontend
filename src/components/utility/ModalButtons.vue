<template>
  <v-card-actions>
    <v-spacer></v-spacer>
    <v-btn
      color="error"
      @click="$emit('cancel')"
      class="w-50"
    >
      Cancel
    </v-btn>
    <v-btn
      color="success"
      @click="$emit('save')"
      :loading="loading"
      class="w-50"
    >
      {{ saveText }}
    </v-btn>
  </v-card-actions>
</template>

<script>
export default {
  props: {
    saveText: {
      default: "Create",
      type: String
    },
    loading: {
      default: false,
      type: Boolean
    }
  }
};
</script>

<style scoped lang="scss">
.w-20 {
  width: 20%;
}

.w-30 {
  width: 30%;
}

.w-50 {
  width: 50%;
}
</style>
