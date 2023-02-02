<template>
  <div>
    <v-card flat>
      <v-card-title class="headline">Account Options</v-card-title>
      <v-card-title class="title mt-8 pb-2">Store Name</v-card-title>
      <v-card-text class="pt-0 pb-8">
        <!-- <div class="pb-6">
          Enter an email address that all fabric sources will be instructed to
          reply to.
        </div> -->
        <div class="d-flex align-start">
          <form autocomplete="off">
            <v-text-field
              v-model="name"
              style="width: 250px !important"
              outlined
              name="name"
              placeholder="Store Name"
              :rules="[rules.required]"
              clearable
              v-on:keydown.enter.prevent
            ></v-text-field>
          </form>
          <v-btn
            depressed
            @click="updateStoreName"
            elevation="0"
            class="ml-3 primary--text"
            style="margin-top: 5px"
            :disabled="!name"
          >
            Save
          </v-btn>
        </div>
      </v-card-text>
      <v-divider></v-divider>
      <v-card-title class="title mt-8 pb-0">Account Logo</v-card-title>
      <upload-logo
        v-if="store"
        :item="store"
        class="mx-5 mt-2"
        style="max-width: 500px"
      ></upload-logo>
      <v-btn
        depressed
        @click="updateLogo"
        elevation="0"
        class="mt-5 ml-5 primary--text"
      >
        Save
      </v-btn>
    </v-card>
  </div>
</template>

<script>
import { mapGetters, mapActions } from "vuex";
import { formInputRules } from "@/utils/utils";
import UploadLogo from "@/components/store/admin-settings/account-options/UploadLogo.vue";

export default {
  components: {
    UploadLogo,
  },
  mounted() {
    this.getStore();
  },
  data() {
    return {
      name: "",
      store: null,
      rules: formInputRules,
    };
  },
  computed: {
    ...mapGetters(["storeId"]),
  },
  methods: {
    ...mapActions(["setLoading"]),
    async getStore() {
      const vm = this;
      try {
        const resp = await vm.$http.get(`/stores/${vm.storeId}`);
        vm.store = resp.data;
        if (vm.store) {
          vm.name = vm.store.name;
        }
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async updateStoreName() {
      const vm = this;
      try {
        const resp = await vm.$http.put(`/stores/name/${vm.storeId}`, {
          name: vm.name,
        });
        const obj = {
          message: "Store name updated",
          color: "info",
        };
        vm.$root.openSnackbar(obj);
        vm.setLoading(true);
        localStorage.removeItem("storeName");
        location.reload();
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async updateLogo() {
      const vm = this;
      try {
        if (typeof vm.store.logo === "object") {
          const resp = await vm.handleImgUpload(vm.store.logo);
          if (resp && resp.imgUrl) {
            vm.store.logo = resp.imgUrl;
          } else {
            vm.store.logo = "";
          }
        }
        await vm.$http.put(`/stores/logo/${vm.storeId}`, {
          logo: vm.store.logo,
        });
        const obj = {
          message: "Store logo updated",
          color: "info",
        };
        vm.$root.openSnackbar(obj);
        vm.setLoading(true);
        location.reload();
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async handleImgUpload(imagetobeuploaded) {
      const vm = this;
      const options = {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      };
      try {
        const formData = new FormData();
        formData.append("image", imagetobeuploaded);
        const resp = await vm.$http.post(
          "/garment/upload-image",
          formData,
          options
        );
        if (resp.status >= 200 && resp.status < 400 && resp.data.imgUrl) {
          const obj = {
            message: "Image has been uploaded",
            color: "info",
          };
          vm.$root.openSnackbar(obj);
          return resp.data;
        } else {
          const obj = {
            message: "Error uploading image",
            color: "error",
          };
          vm.$root.openSnackbar(obj);
          return false;
        }
      } catch (error) {
        const obj = {
          message: "Error: Image exceeds the maximum file size of 7 megabytes",
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
  },
};
</script>

<style scoped lang="scss">
@media only screen and (max-width: 600px) {
  .theme--light.v-data-table
    > .v-data-table__wrapper
    > table
    > tbody
    > tr:not(:last-child)
    > td:last-child {
    display: none;
  }
  .v-data-table::v-deep
    > .v-data-table__wrapper
    .v-data-table__mobile-row:last-child {
    padding: 24px 0 22px;
    margin-bottom: 0px;
  }
}
.show-note {
  white-space: pre;
}
.am-dropdown {
  max-width: 80px;
}
</style>
