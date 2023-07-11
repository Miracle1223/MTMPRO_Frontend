<template>
  <v-dialog
    v-model="dialog"
    persistent
    :activator="activator"
    max-width="400"
    @keydown.enter="addReviewer(true)"
  >
    <v-card>
      <v-card-title>Add Reviewer</v-card-title>
      <v-card-text class="pt-0">
        <v-form ref="form" autocomplete="off" lazy-validation>
          <v-autocomplete
            :items="users"
            item-text="name"
            item-value="id"
            placeholder="Select user"
            v-model="userId"
            outlined
            @keydown.enter.prevent="handleEnter"
            ref="reviewerInput"
          >
            <template v-slot:item="{ props, on, item }">
              <v-list-item v-bind="props" v-on="on">
                <v-list-item-icon class="mr-4 my-2">
                  <v-avatar size="24">
                    <img :src="item.avatar" />
                  </v-avatar>
                </v-list-item-icon>
                <v-list-item-title>{{ item.name }}</v-list-item-title>
                <v-list-item-subtitle class="text-right pr-4">{{
                  item.type
                }}</v-list-item-subtitle>
              </v-list-item>
            </template>
          </v-autocomplete>
        </v-form>
      </v-card-text>
      <v-card-actions class="pt-0">
        <v-spacer></v-spacer>
        <v-btn
          color="primary"
          depressed
          @click="addReviewer()"
          :loading="addingFabricSource"
          :disabled="!userId"
        >
          Add
        </v-btn>
        <v-btn
          text
          @click="
            resetForm();
            dialog = false;
          "
        >
          Cancel
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
import { mapGetters } from "vuex";

export default {
  props: {
    activator: String,
    users: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      dialog: false,
      userId: null,
      addingFabricSource: false,
    };
  },
  computed: {
    ...mapGetters(["storeId"]),
  },
  methods: {
    open() {
      this.dialog = true;
      this.resetForm();
    },
    resetForm() {
      this.addingFabricSource = false;
      this.userId = null;
    },
    async addReviewer(enterKey = false) {
      if (
        enterKey &&
        this.$refs.reviewerInput.$el.contains(window.document.activeElement)
      ) {
        return;
      }
      const vm = this;
      try {
        this.addingFabricSource = true;
        const resp = await vm.$http.post(`/stores/reviewer/${vm.storeId}`, {
          userId: vm.userId,
        });
        const obj = {
          message: "Reviewer added",
          color: "success",
        };
        vm.$root.openSnackbar(obj);
        vm.resetForm();
        this.$emit("added");
        vm.dialog = false;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }

      vm.addingFabricSource = false;
    },
    handleEnter() {},
  },
};
</script>
<style scoped lang="scss"></style>
