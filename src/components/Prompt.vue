<template>
  <v-row justify="center">
    <v-dialog v-model="dialog" max-width="290" style="z-index: 20001">
      <v-card>
        <v-card-title class="headline">{{ title }}</v-card-title>
        <v-card-text>{{ message }}</v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="primary" class="px-12" @click="close()">Ok</v-btn>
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
        default: 'Woah!',
      },
      message: {
        type: String,
        default: '—check it out!',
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
