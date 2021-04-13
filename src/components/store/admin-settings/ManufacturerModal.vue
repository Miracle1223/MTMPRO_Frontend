<template>
  <v-dialog v-model="isOpen" :activator="activator" persistent max-width="500">
    <v-card>
      <v-card-title class="title">{{ manufacturer.name }}</v-card-title>
      <v-card-text class="pt-0">
        <v-text-field
          v-model="displayName"
          label="Display Name"
          :placeholder="manufacturer.name"
        ></v-text-field>
        <div class="notice pt-0">
          The display name will show a customized name for this manufacturer
          everywhere in MTMPRO.
        </div>
      </v-card-text>
      <modal-buttons
        @cancel="close()"
        :saveText="'Save'"
        @save="saveDisplayName"
      />
    </v-card>
  </v-dialog>
</template>

<script>
import ModalButtons from "@/components/utility/ModalButtons.vue";
import { mapGetters } from "vuex";
export default {
  components: {
    ModalButtons
  },
  props: {
    activator: String
  },
  data() {
    return {
      isOpen: false,
      manufacturer: {},
      displayName: ""
    };
  },
  methods: {
    open(param) {
      this.displayName = param.showName;
      this.manufacturer = param;
      this.isOpen = true;
    },
    close() {
      this.isOpen = false;
    },
    async saveDisplayName() {
      try {
        const payload = {
          displayName: this.displayName,
          storeId: this.storeId,
          manuId: this.manufacturer.id
        };
        await this.$http.put("/manufacturers", payload);
        const obj = {
          message: `Display Name added for ${this.manufacturer.name}`,
          color: "success"
        };
        this.$emit("updateData");
        this.$root.openSnackbar(obj);
      } catch (error) {
        const obj = {
          message: `${error.response.status}: ${error.response.statusText}`,
          color: "error"
        };
        this.$root.openSnackbar(obj);
      }
      this.close();
    }
  },
  computed: {
    ...mapGetters({ storeId: "storeId" })
  }
};
</script>
<style scoped lang="scss"></style>
