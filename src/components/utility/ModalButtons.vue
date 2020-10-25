<template>
  <v-card-actions class="modal-buttons">
    <v-spacer></v-spacer>
    <v-btn text tile large @click="$emit('cancel')" class="px-12">
      Cancel
    </v-btn>
    <v-btn
      tile
      large
      :color="btnColor"
      @click="$emit('save')"
      :loading="loading"
      class="px-12"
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
    },
    btnColor: {
      default: "secondary",
      type: String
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
