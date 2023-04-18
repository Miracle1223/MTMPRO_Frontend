<template>
  <v-dialog v-model="dialog" max-width="800">
    <v-card class="pa-1">
      <v-card-title class="pb-0">Order One-Off Fabric</v-card-title>
      <v-card-text>
        <v-row>
          <v-col class="pr-12" md="6">
            <v-card-subtitle class="caps px-0">Order Info</v-card-subtitle>
            <v-card-text class="px-0">
              <v-autocomplete label="Customer" outlined></v-autocomplete>
              <v-autocomplete
                label="Garment #"
                outlined
                disabled
              ></v-autocomplete>
              <v-autocomplete label="Ship To" outlined></v-autocomplete>
              <v-textarea outlined label="Purchase Order Note"></v-textarea>
            </v-card-text>
          </v-col>
          <v-col md="6"
            ><v-card>
              <v-card-subtitle class="caps">Fabric</v-card-subtitle>
              <v-card-text
                ><v-text-field label="Supplier" outlined> </v-text-field>
                <v-text-field label="Fabric #" outlined> </v-text-field>
                <v-text-field label="Description" outlined> </v-text-field>
                <v-text-field label="Length" outlined> </v-text-field
              ></v-card-text> </v-card
          ></v-col>
        </v-row>
        <form></form>
      </v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn color="primary" depressed @click="close()"
          >Add to Purchase Order</v-btn
        >
        <v-btn text @click="close()">Cancel</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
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
