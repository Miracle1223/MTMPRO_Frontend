<template>
  <v-row justify="center">
    <v-dialog v-model="dialog" max-width="290">
      <v-card>
        <v-card-title>Order One-Off Fabric</v-card-title>
        <v-card-text>
          <form>
            <v-autocomplete label="Customer"></v-autocomplete>
            <v-text-field label="Supplier"> </v-text-field>
            <v-text-field label="Collection"> </v-text-field>
            <v-text-field label="Desciription"> </v-text-field>
            <v-text-field label="Length"> </v-text-field>
            <v-text-field label=""> </v-text-field>
          </form>
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="primary" class="px-12" @click="close()">ok</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-row>
</template>

<script>
export default {
  props: {
    title: {
      type: String,
      default: "Woah!",
    },
    message: {
      type: String,
      default: "—check it out!",
    },
  },
  data() {
    return {
      dialog: false,
    };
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
