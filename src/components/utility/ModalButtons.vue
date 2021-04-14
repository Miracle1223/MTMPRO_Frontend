<template>
  <v-card-actions>
    <v-spacer></v-spacer>
    <v-btn
      text
      large
      @click="$emit('cancel')"
      :class="$vuetify.breakpoint.xs ? 'px-4' : 'px-12'"
    >
      Cancel
    </v-btn>
    <v-btn
      large
      depressed
      :color="btnColor"
      @click="$emit('save')"
      :loading="loading"
      :class="$vuetify.breakpoint.xs ? 'px-4' : 'px-12'"
      :disabled="disableBtn"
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
      default: "primary",
      type: String
    },
    disableBtn: {
      default: false,
      type: Boolean
    }
  }
};
</script>

<style scoped lang="scss"></style>
