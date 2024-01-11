<template>
  <v-dialog
    v-model="dialog"
    persistent
    :activator="activator"
    fullscreen
    transition="dialog-bottom-transition"
  >
    <v-card color="secondary">
      <v-toolbar color="secondary"
        ><div style="margin: 0 auto">
          <v-btn class="mr-2">Prev</v-btn><v-btn>Next</v-btn>
        </div>
        <v-btn icon dark small @click="dialog = false"
          ><v-icon>mdi-close</v-icon></v-btn
        ></v-toolbar
      >
      <div><img src="#" /></div>
    </v-card>
  </v-dialog>
</template>

<script>
export default {
  props: {
    activator: String,
  },
  data() {
    return {
      dialog: false,
    };
  },
  computed: {
    // ...mapGetters(["storeId"]),
  },
  methods: {
    open() {
      this.dialog = true;
    },
    close() {
      this.dialog = false;
    },
  },
};
</script>
<style scoped lang="scss"></style>
