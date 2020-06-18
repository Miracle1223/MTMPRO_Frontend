<template>
  <v-card class="mx-auto" max-width="300">
    <v-img
      class="white--text align-end"
      height="100px"
      src="https://cdn.vuetifyjs.com/images/cards/docks.jpg"
    >
      <span v-if="garment.priority==='RUSH'" class="rush-tag">RUSH 6/15/2020</span>
    </v-img>
    <div class="d-flex justify-space-between pl-4 pr-4 pt-2">
      <v-card-subtitle class="pa-0 align-self-center">
        {{ garment.form.manufacturer.name }}
      </v-card-subtitle>
      <v-menu offset-y>
        <template v-slot:activator="{ on, attrs }">
          <v-icon v-bind="attrs" v-on="on">
            mdi-dots-vertical
          </v-icon>
        </template>
        <v-list>
          <v-list-item>
            <v-list-item-title>view report</v-list-item-title>
          </v-list-item>
          <v-list-item @click="$refs.removeModal.open()">
            <v-list-item-title>remove</v-list-item-title>
          </v-list-item>
        </v-list>
      </v-menu>
    </div>

    <v-card-title>
      <div>{{ garment.form.garmentType.name }}</div>
    </v-card-title>
    <v-card-subtitle class="pb-0">10045</v-card-subtitle>

    <v-divider></v-divider>
    <v-card-text class="py-1">
      <v-row>
        <v-col col="6">Design</v-col>
        <v-col col="6" class="d-flex justify-space-between">
          <v-btn x-small :color="true ? '#E57373':'#4DB6AC'" class="white--text">
            <!-- NONE / DRAFT -->
            None
          </v-btn>
          <v-icon>mdi-pencil</v-icon>
        </v-col>
      </v-row>
    </v-card-text>
    <v-card-text class="py-1">
      <v-row>
        <v-col col="6">Measurements</v-col>
        <v-col col="6" class="d-flex justify-space-between">
          <v-btn x-small :color="true ? '#E57373':'#4DB6AC'" class="white--text">
            <!-- NONE / AVAILABLE / MODIFIED -->
            None
          </v-btn>
          <v-icon @click="$refs.editMeasurements.open()">mdi-pencil</v-icon>
        </v-col>
      </v-row>
    </v-card-text>

    <v-divider></v-divider>
    <v-card-text class="py-1">
      <v-row>
        <v-col col="12" class="text-center text-primary">
          <v-btn text color="primary"><v-icon class="mr-1" small>mdi-lock</v-icon> Review and lock</v-btn>
        </v-col>
      </v-row>
    </v-card-text>
    <remove-prompt-modal :isLoading="loading" @remove="removeItem()" ref="removeModal" />
    <edit-measurements-prompt-modal ref="editMeasurements" />
  </v-card>
</template>

<script>
import RemovePromptModal from "@/components/store/RemovePromptModal";
import EditMeasurementsPromptModal from "@/components/store/EditMeasurementsPromptModal";
export default {
  components: {
    RemovePromptModal,
    EditMeasurementsPromptModal
  },
  props: {
    garment: {
      type: Object,
      default: ()=> {}
    },
  },
  data() {
    return {
      loading: false
    };
  },
  methods: {
    async removeItem() {
      const vm = this;
      vm.loading = true;
      try {
        const resp = await vm.$http.delete(`/garment/${vm.garment.id}`);
        vm.$emit('delete', vm.garment.id)
        vm.loading = false;
        const obj = {
          message: `${resp.data}`,
          color: "success"
        };
        vm.$root.openSnackbar(obj);
        vm.$refs.removeModal.cancel()
      } catch (error) {
        const obj = {
          message: `${error.response.status}: ${error.response.statusText}`,
          color: "error"
        };
        vm.$root.openSnackbar(obj);
      }            
    }
  },
};
</script>

<style lang="scss" scoped>
.rush-tag {
  background-color: red;
  color: white;
  font-weight: bold;
  top: 0;
  right: 0;
  padding: 0px 12px 0px 12px;
  position: absolute;
  font-size: 17px;
}
</style>
