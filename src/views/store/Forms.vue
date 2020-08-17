<template>
  <v-container>
    <v-row>
      <template v-for="f in forms">
        <v-col :key="f.id" cols="12" sm="4" md="3">
          <v-card class="">
            <v-img
              v-if="f && f.garmentType && f.garmentType.imgUrl"
              contain
              :src="f.garmentType.imgUrl"
              height="200"
            ></v-img>
            <v-img v-else height="200" src="@/assets/imgs/dummy.jpg"></v-img>
            <!-- <v-divider class='mx-5'/> -->
            <v-card-title>
              {{ f.garmentType.name }}
            </v-card-title>
            <v-card-subtitle>
              {{ f.manufacturer.name }}
            </v-card-subtitle>
            <v-card-actions class="justify-center">
              <v-btn class="w-100">
                Manage Form
              </v-btn>
            </v-card-actions>
          </v-card>
        </v-col>
      </template>
      <v-col cols="12" sm="4" md="3">
        <v-card
          id="new-form"
          class="new-form-card"
          @click="$refs.createModal.open()"
        >
          <v-icon :size="iconSize" color="primary" class=" d-flex flex-grow-1">
            mdi-plus-circle
          </v-icon>
          <!-- <v-divider class='mx-5'/> -->
          <v-card-title>
            New Form
          </v-card-title>
        </v-card>

        <create-form-modal
          @newForm="addNewForm"
          ref="createModal"
          :existingforms="forms"
        ></create-form-modal>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import { mapActions, mapGetters } from "vuex";
import CreateFormModal from "@/components/store/CreateFormModal";
export default {
  components: {
    CreateFormModal
  },
  async created() {
    const vm = this;
    vm.setLoading(true);
    try {
      const resp = await this.$http.get(`/forms?storeId=${vm.storeId}`);
      vm.forms = resp.data;
      vm.setLoading(false);
    } catch (error) {
      const obj = {
        message: `${error.response.status}: ${error.response.statusText}`,
        color: "error"
      };
      vm.$root.openSnackbar(obj);
    }
  },
  data() {
    return {
      forms: []
    };
  },
  computed: {
    ...mapGetters(["storeId"]),
    iconSize() {
      switch (this.$vuetify.breakpoint.name) {
        case "sm":
          return "100px";
        case "xs":
          return "100px";
        default:
          return "150px";
      }
    }
  },
  methods: {
    ...mapActions(["setLoading"]),
    addNewForm(item) {
      this.forms.push(item);
    }
  }
};
</script>

<style scoped lang="scss">
.new-form-card {
  display: flex;
  flex-direction: column;
  height: 100%;
}
</style>
