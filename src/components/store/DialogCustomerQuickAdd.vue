<template>
  <v-dialog v-model="isOpen" persistent :activator="activator" max-width="500">
    <v-card>
      <v-card-title class="title pb-3">Add Mutliple Customers</v-card-title>
      <v-card-text>
        <v-form ref="clientForm" autocomplete="off">
          <v-row
            v-for="(client, index) in clientsList"
            :key="index"
            class="mr-7"
          >
            <v-col class="col-12 py-0">
              <v-row style="margin-bottom: -18px">
                <v-col cols="6">
                  <v-text-field
                    class="mt-0 pt-0"
                    label="First Name"
                    v-model="client.firstName"
                    :rules="currentRule"
                    @keydown.enter.prevent
                  ></v-text-field>
                </v-col>
                <v-col cols="6">
                  <v-text-field
                    class="mt-0 pt-0"
                    label="Last Name"
                    v-model="client.lastName"
                    :rules="currentRule"
                    @keydown.enter.prevent
                  ></v-text-field>
                </v-col>
              </v-row>
            </v-col>
            <div
              style="position: absolute; right: 24px; margin-top: 4px"
              v-if="index > 0"
            >
              <v-btn icon small @click="removeClient">
                <v-icon color="error" size="16">mdi-trash-can-outline</v-icon>
              </v-btn>
            </div>
          </v-row>
        </v-form>
        <v-btn
          small
          depressed
          @click="addAnotherClient"
          class="primary--text mt-5"
        >
          <v-icon size="17" left color="primary">mdi-plus</v-icon>
          Add More
        </v-btn>

        <div class="my-5 d-flex">
          <v-icon
            style="margin-bottom: -2px"
            color="grey"
            size="22"
            v-if="!selectedTags.length"
          >
            mdi-tag-multiple
          </v-icon>
          <tags-input
            class="pt-"
            element-id="tags"
            v-model="selectedTags"
            :existing-tags="tags"
            :typeahead="true"
            id-field="id"
            text-field="tag_name"
            @tag-added="onTagAdded"
            @tag-removed="onTagRemoved"
            typeahead-hide-discard
            placeholder="add tag to all customers"
            :delete-on-backspace="false"
            @keyup="lowercase"
            :typeahead-max-results="4"
            ref="tagsInput"
          ></tags-input>
        </div>
      </v-card-text>
      <ModalButtons
        @cancel="cancel()"
        @save="saveOption"
        :saveText="'Save Customers'"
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
    storeId: Number,
  },
  data() {
    return {
      isOpen: false,
      saving: false,
      clientsList: [
        { firstName: "", lastName: "" },
        { firstName: "", lastName: "" },
        { firstName: "", lastName: "" },
      ],
      requiredRule: formInputRules.required,
      currentRule: [],
      selectedTags: [],
      tags: [],
    };
  },
  methods: {
    async open() {
      this.isOpen = true;
      this.selectedTags = [];
      this.currentRule = [];
      await this.fetchStoreTags();
    },
    cancel() {
      this.isOpen = false;
      this.clientsList = [
        { firstName: "", lastName: "" },
        { firstName: "", lastName: "" },
        { firstName: "", lastName: "" },
      ];
    },
    addAnotherClient() {
      // let disableButton = false;
      // for (let i = 0; i < this.clientsList.length; i++) {
      //   if (!(this.clientsList[i].firstName && this.clientsList[i].lastName)) {
      //     disableButton = true;
      //   }
      // }
      // if (!disableButton) {
      this.clientsList.push({ firstName: "", lastName: "" });
      // }
    },
    async saveOption() {
      this.currentRule = [this.requiredRule];

      this.$nextTick(() => {
        if (!this.$refs.clientForm.validate()) {
          return;
        }
        this.saveClients();
      });
    },
    async saveClients() {
      try {
        this.saving = true;
        for await (let element of this.clientsList) {
          let defaultForm = {
            id: null,
            firstName: element.firstName,
            middleName: null,
            lastName: element.lastName,
            title: null,
            company: null,
            address: null,
            city: null,
            state: null,
            zip: null,
            phonePrimary: null,
            phonePrimaryType: null,
            phoneSecondary: null,
            phoneSecondaryType: null,
            websiteUrl: null,
            linkedinUrl: null,
            dob: null,
            streetl1: null,
            streetl2: null,
            email: null,
            notes: null,
            storeId: this.storeId,
          };
          await this.saveClient(defaultForm, this.selectedTags);
        }
        const obj = {
          message: "Clients saved",
          color: "info",
        };
        this.$root.openSnackbar(obj);
        this.saving = false;
        this.$emit("reloadCustomers", this.selectedTags);
        this.cancel();
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
    },
    async saveClient(clientData, tags) {
      const vm = this;
      const options = {
        headers: {
          "Content-Type": "application/json",
        },
      };
      try {
        tags = tags.map((tag) => tag.id);
        clientData.tags = tags;
        const resp = await vm.$http.post("/customers", clientData, options);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    removeClient() {
      this.clientsList.pop();
    },
    async fetchStoreTags() {
      const vm = this;
      try {
        const resp = await this.$http.get(`/stores/tags/${vm.storeId}`);
        vm.tags = resp.data;
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async onTagAdded(item) {
      if (this.loadingCustomer) {
        return;
      }
      const vm = this;
      try {
        if (item.id) {
          return;
        } else {
          const resp = await vm.$http.post(
            `/stores/tags/${this.storeId}`,
            item
          );
          if (resp.data == "failed") {
            const obj = {
              message: "Cannot add tag",
              color: "error",
            };
            vm.$root.openSnackbar(obj);
            return;
          }
          item.id = resp.data.id;
          await this.fetchStoreTags();
        }
        const obj = {
          message: "Tag added",
          color: "success",
        };
        vm.$root.openSnackbar(obj);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async onTagRemoved(item) {
      const vm = this;
      try {
        const resp = await this.$http.delete(
          `/customers/tag/${vm.ongoingCustomer.id}/${item.id}`
        );
        const obj = {
          message: "Tag removed",
          color: "success",
        };
        vm.$root.openSnackbar(obj);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    lowercase(e) {
      this.$refs.tagsInput.input = (
        this.$refs.tagsInput.input || ""
      ).toLowerCase();
    },
  },
};
</script>
<style scoped lang="scss">
.tags-input-root::v-deep {
  .tags-input-wrapper-default {
    background: none;
    padding: 0;
    border: none;
    border-radius: inherit;
    box-shadow: none;
  }

  .typeahead-badges {
    margin-bottom: 0;
    position: absolute;
    width: max-content;
    max-width: 400px;
    overflow: visible;
    white-space: normal;
    margin-top: 0;
  }

  .tags-input-badge {
    position: relative;
    display: inline-block;
    padding: 5px 8px;
    font-size: 0.875rem;
    font-weight: 400;
    border-radius: 5px;
    background: #ede7f0;
    color: #000;
    margin-bottom: -4px;
  }

  .tags-input-badge-selected-default {
    padding: 5px 20px 5px 8px;
  }

  .tags-input-badge-selected-default,
  .tags-input-typeahead-item-highlighted-default {
    background: #504156 !important; //purple 504156
    color: #fff;

    a {
      border-bottom: none;
    }
  }

  .tags-input-remove:before,
  .tags-input-remove:after {
    width: 10px;
    background: rgba(255, 255, 255, 0.4);
    margin-top: 0;
  }

  input[type="text"] {
    font-size: 0.875rem;
    padding-left: 6px;

    &::placeholder {
      color: rgb(179, 179, 179);
      transition: color 0.3s ease;
    }

    // &:hover:not(:focus) {
    //   &::placeholder {
    //     color: black;
    //   }
    // }
  }
}
</style>
