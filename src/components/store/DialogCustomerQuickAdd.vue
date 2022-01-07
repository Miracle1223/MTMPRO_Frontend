<template>
  <v-dialog v-model="isOpen" persistent :activator="activator" max-width="500">
    <v-card>
      <v-card-title class="title pb-6">Quick Add Clients</v-card-title>
      <v-card-text>
        <v-row>
          <v-col class="col-12 col-md-6 col-sm-6 col-xs-12 py-0">
            <form autocomplete="off">
              <v-text-field
                class="mt-0 pt-0"
                autofocus
                label="First Name"
                :rules="[rules.required]"
              ></v-text-field>
            </form>
          </v-col>
          <v-col class="col-12 col-md-6 col-sm-6 col-xs-12 py-0">
            <form autocomplete="off">
              <v-text-field
                class="mt-0 pt-0"
                label="Last Name"
                :rules="[rules.required]"
              ></v-text-field>
            </form>
          </v-col>
        </v-row>

        <!-- Add Another Row Like this -->
        <!-- <v-row>
          <v-col class="col-12 col-md-6 col-sm-6 col-xs-12 py-0">
            <form autocomplete="off">
              <v-text-field
                class="mt-0 pt-0"
                label="First Name"
                :rules="[rules.required]"
              ></v-text-field>
            </form>
          </v-col>
          <v-col class="col-12 col-md-6 col-sm-6 col-xs-12 py-0">
              <form autocomplete="off">
              <v-text-field
              class="mt-0 pt-0"
                label="Last Name"
                :rules="[rules.required]"
              ></v-text-field>
            </form>
          </v-col>
        </v-row> -->
        <!-- Add More Button -->
        <v-btn depressed @click="addEmailField" class="primary--text mt-5">
          <v-icon size="17" left color="primary">mdi-plus</v-icon>
          Add Another
        </v-btn>
      </v-card-text>
      <ModalButtons
        @cancel="cancel()"
        @save="saveOption"
        :saveText="'Save Clients'"
      />
    </v-card>
  </v-dialog>
</template>

<script>
import { formInputRules } from "@/utils/utils";
import ModalButtons from "@/components/utility/ModalButtons.vue";
export default {
  components: {
    ModalButtons,
  },
  props: {
    activator: String,
  },
  data() {
    return {
      isOpen: false,
      rules: formInputRules,
    };
  },
  methods: {
    open() {
      this.isOpen = true;
    },
    cancel() {
      this.isOpen = false;
    },
  },
};
</script>
<style scoped lang="scss"></style>
