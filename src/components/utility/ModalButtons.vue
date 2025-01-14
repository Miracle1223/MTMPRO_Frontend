<template>
  <v-card-actions>
    <v-spacer></v-spacer>
    <v-btn
      :color="btnColor"
      @click="$emit('save')"
      :loading="loading"
      :class="$vuetify.breakpoint.xs ? 'px-4' : 'px-4'"
      :disabled="disableBtn"
      depressed
    >
      {{ saveText }}
    </v-btn>
    <v-btn
      text
      @click="$emit('cancel')"
      :class="$vuetify.breakpoint.xs ? 'px-4' : 'px-4'"
    >
      Cancel
    </v-btn>
  </v-card-actions>
</template>

<script>
  export default {
    props: {
      saveText: {
        default: 'Create',
        type: String,
      },
      loading: {
        default: false,
        type: Boolean,
      },
      btnColor: {
        default: 'primary',
        type: String,
      },
      disableBtn: {
        default: false,
        type: Boolean,
      },
    },
  };
</script>

<style scoped lang="scss"></style>
