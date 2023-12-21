<template>
  <v-container>
    <v-card flat>
      <v-card-title class="headline pb-8"> Customers </v-card-title>
      <v-card-text
        :class="$vuetify.breakpoint.smAndUp ? 'd-flex align-center' : ''"
        class="pb-2"
      >
        {{ item }}
        <v-btn
          color="primary"
          dark
          @click="$refs.DialogCustomerInfo.open()"
          :block="$vuetify.breakpoint.xs"
          :class="$vuetify.breakpoint.smAndUp ? 'mr-3' : 'mb-3'"
          id="add-customer"
        >
          <v-icon dark left size="17">mdi-plus</v-icon>Add Customer
        </v-btn>
        <v-btn
          elevation="1"
          @click="$refs.DialogCustomerQuickAdd.open()"
          :block="$vuetify.breakpoint.xs"
          :class="$vuetify.breakpoint.smAndUp ? 'mr-12' : 'mb-3'"
        >
          <v-icon dark left size="17">mdi-expand-all</v-icon>Add Multiple
        </v-btn>

        <v-text-field
          placeholder="Search Customers"
          v-model="search"
          hide-details
          dense
          outlined
          prepend-inner-icon="mdi-magnify"
          :style="
            $vuetify.breakpoint.smAndUp ? 'max-width:200px' : 'min-width: 100%'
          "
          class="mr-3"
          :class="{ 'mt-5': $vuetify.breakpoint.xsOnly }"
          autoCorrect="off"
          autoComplete="off"
        ></v-text-field>
        <v-autocomplete
          class="search-tags"
          multiple
          chips
          deletable-chips
          placeholder="Search Tags"
          :items="tags"
          item-text="tag_name"
          item-value="id"
          v-model="selectedTags"
          hide-details
          dense
          outlined
          append-icon=""
          prepend-inner-icon="mdi-tag-multiple-outline"
          :style="
            $vuetify.breakpoint.smAndUp ? 'min-width:200px' : 'min-width: 100%'
          "
          :class="{ 'mt-2': $vuetify.breakpoint.xsOnly }"
        ></v-autocomplete>
      </v-card-text>
      <v-card-text>
        <v-data-table
          class="action-icon"
          :headers="headers"
          :items="filteredCustomers"
          :items-per-page="20"
          :loading="false"
          no-data-text="There are currently no customers. Click 'Add Customer' to get started."
        >
          <!-- :search="search" -->
          <template v-slot:[`item.userName`]="{ item }">
            <div class="d-flex align-center">
              <v-menu
                right
                open-on-hover
                offset-x
                transition="slide-y-reverse-transition"
                nudge-top="4"
                min-width="300"
                close-on-click
                :close-on-content-click="false"
                v-model="item.showCustomerPreviewCard"
              >
                <template v-slot:activator="{ on: onMenu }">
                  <v-avatar
                    size="36"
                    style="filter: saturate(0.75)"
                    v-if="item.profilePicUrl"
                    class="mr-3"
                  >
                    <img :src="updateAvatarURL(item.profilePicUrl)" />
                  </v-avatar>
                  <v-icon
                    v-else
                    size="36"
                    color="grey lighten-3"
                    v-on="onMenu"
                    class="mr-3"
                    >mdi-account-circle</v-icon
                  >
                  <!-- show preview on hover -->
                  <div
                    v-if="$vuetify.breakpoint.mdAndUp"
                    v-on="onMenu"
                    class="customer-name"
                  >
                    <div
                      class="hover-links"
                      :to="'/customers/' + item.id + '?tab=orders'"
                    >
                      {{ item | name }}
                    </div>
                    <div class="grey--text" style="margin-top: -2px">
                      {{ item.title }}
                      <span v-if="item.company">
                        at
                        {{ item.company }}
                      </span>
                    </div>
                  </div>
                  <!-- else smAndDown do not show on hover -->
                  <div v-else class="customer-name">
                    <router-link
                      class="hover-links"
                      :to="'/customers/' + item.id + '?tab=orders'"
                    >
                      {{ item | name }}
                    </router-link>
                  </div>
                </template>
                <customer-preview-card
                  :customer="item"
                  :tags="tags"
                  @close="item.showCustomerPreviewCard = false"
                />
              </v-menu>
            </div>
            <!-- <router-link
              class="hover-links"
              :to="'/customers/' + item.id + '?tab=orders'"
            >
              {{ item | name }}
            </router-link> -->
          </template>
          <!-- <template v-slot:[`item.lastOrderDate`]="{ item }">
            <span>{{ item.lastOrderDate | twoformatyear1 }}</span>
          </template>
          <template v-slot:[`item.lastOrderNo`]="{ item }">
            <router-link
              v-if="item.aliasId"
              :to="'/orders/' + storeId + '/' + item.aliasId"
              class="hover-link"
              >{{ `${storeId}${item.aliasId}` }}</router-link
            >
          </template> -->
          <template v-slot:[`item.userEmail`]="{ item }" data-private>
            <a :href="'mailto:' + item.email">
              {{ item.email }}
            </a>
          </template>
          <template v-slot:[`item.userPhone`]="{ item }" data-private>
            <div>
              <v-icon
                v-if="item.phoneSecondary"
                size="17"
                class="mr-1"
                color="grey "
                >mdi-numeric-1-box</v-icon
              >
              <span>{{ item.phonePrimary }}</span>
              <span v-if="item.phonePrimaryType" class="phone-type"
                >({{ item.phonePrimaryType }})</span
              >
            </div>
            <div v-if="item.phoneSecondary">
              <v-icon size="17" class="mr-1" color="grey "
                >mdi-numeric-2-box</v-icon
              >
              <span>{{ item.phoneSecondary }}</span>
              <span v-if="item.phoneSecondaryType" class="phone-type"
                >({{ item.phoneSecondaryType }})</span
              >
            </div>
          </template>
          <template v-slot:[`item.action`]="{ item }">
            <v-btn
              small
              elevation="1"
              :to="'/customers/' + item.id + '?tab=orders'"
              class="float-right"
            >
              <!-- <v-icon size="18" left>mdi-account</v-icon> -->
              View Customer
            </v-btn>
          </template>
        </v-data-table>
      </v-card-text>
    </v-card>

    <DialogCustomerInfo
      ref="DialogCustomerInfo"
      @customerCreated="addNewCustomer"
    />
    <DialogCustomerQuickAdd
      @reloadCustomers="handleReloadCustomers"
      :storeId="storeId"
      ref="DialogCustomerQuickAdd"
    />
  </v-container>
</template>

<script>
import DialogCustomerInfo from "@/components/store/DialogCustomerInfo";
import DialogCustomerQuickAdd from "@/components/store/DialogCustomerQuickAdd";
import CustomerPreviewCard from "@/components/store/CustomerPreviewCard";
import { mapGetters, mapActions } from "vuex";
import { filters } from "@/utils/filters";
import _ from "lodash";

export default {
  components: {
    DialogCustomerInfo,
    DialogCustomerQuickAdd,
    CustomerPreviewCard,
  },
  async created() {
    await this.fetchCustomer();
    await this.fetchStoreTags();
  },
  mounted() {
    if (this.isAddModal) {
      this.setAddModal(false);
      this.$refs.DialogCustomerInfo.open();
    }
  },
  data() {
    return {
      customers: [],
      search: "",
      headers: [
        { text: "Name", value: "userName", sortable: true },
        {
          text: "Location",
          value: "originStoreLocationId",
          sortable: true,
        },
        {
          text: "Location",
          value: "originStoreLocationId",
          sortable: true,
        },
        // {
        //   text: "Last Order",
        //   value: "lastOrderDate",
        //   sortable: true,
        //   width: "100px",
        // },
        // { text: "Last Order #", value: "lastOrderNo", sortable: true },
        { text: "Email", value: "userEmail", sortable: false },
        { text: "Primary Number", value: "userPhone", sortable: false },
        { value: "action", sortable: false, width: "1%" },
      ],
      selectedTags: [],
      tags: [],
    };
  },
  computed: {
    ...mapGetters({
      storeId: "storeId",
      isAddModal: "customer/isAddModal",
    }),
    filteredCustomers() {
      const vm = this;
      let customers = this.customers;
      if (vm.search) {
        const lowerSearch = vm.search.toLowerCase();
        const fullName = lowerSearch.split(" ");
        const firstName = fullName[0];
        const lastName = fullName[fullName.length - 1];
        customers = this.customers.filter((cust) => {
          return (
            cust.firstName.toLowerCase().includes(lowerSearch) ||
            cust.lastName.toLowerCase().includes(lowerSearch) ||
            (cust.firstName.toLowerCase().includes(firstName) &&
              cust.lastName.toLowerCase().includes(lastName))
          );
        });
      }
      if (vm.selectedTags.length == 0) {
        return customers;
      }
      return customers.filter((cust) => {
        return cust.tags.some((tag) => {
          return this.selectedTags.find((tagId) => tag.tagId == tagId);
        });
      });
    },
  },
  methods: {
    ...mapActions({
      setLoading: "setLoading",
      setAddModal: "customer/setAddModal",
    }),
    updateAvatarURL(url) {
      const dynamicWidth =
        "c_thumb,g_face,h_175,w_175,e_fill_light,e_auto_color/";
      const position = url.indexOf("upload/") + 7;
      const output = [
        url.slice(0, position),
        dynamicWidth,
        url.slice(position),
      ].join("");
      return output;
    },
    manageDefaultTemplate(gt) {
      this.$refs.mt.open(gt);
    },
    addNewCustomer(cust) {
      if (!cust.isUserDeActive) {
        this.customers.push(cust);
        this.$router.push("/customers/" + cust.id + "?tab=orders");
      } else {
        const obj = {
          message:
            "Please contact your company administrator to see your customers",
          color: "error",
        };
        this.$root.openSnackbar(obj);
      }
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
    async fetchCustomer() {
      const vm = this;
      vm.setLoading(true);
      try {
        const resp = await this.$http.get(`/customers?storeId=${vm.storeId}`);
        resp.data.forEach((item) => {
          item.showCustomerPreviewCard = false;
        });
        vm.customers = resp.data;
        vm.customers.forEach((el) => {
          if (el.lastOrderDate && el.lastOrderDate.length > 10) {
            el.lastOrderDate = el.lastOrderDate.substring(0, 10);
          }
          if (el.lastOrderDate) {
            el.lastOrderDate = new Date(el.lastOrderDate);
          }
          el.userName = el.firstName + " " + el.lastName;
        });

        vm.customers.sort((a, b) => {
          if (!a.lastOrderDate) {
            return 1;
          } else if (!b.lastOrderDate) {
            return -1;
          }
          return (
            new Date(b.lastOrderDate).getTime() -
            new Date(a.lastOrderDate).getTime()
          );
        });
        if (resp.data.length) {
          localStorage.setItem("storeName", resp.data[0].store.name);
          window.dispatchEvent(
            new CustomEvent("storeName-ls", {
              detail: {
                storage: localStorage.getItem("storeName"),
              },
            })
          );
        }

        vm.setLoading(false);
      } catch (error) {
        const obj = {
          message: `${error.response.statusText}`,
          color: "error",
        };
        vm.$root.openSnackbar(obj);
      }
    },
    async handleReloadCustomers(selectedTags) {
      this.fetchCustomer();
      this.fetchStoreTags();
      this.selectedTags = selectedTags.map((item) => item.id);
    },
  },
  filters,
};
</script>

<style scoped lang="scss">
.v-data-table::v-deep > .v-data-table__wrapper > table > tbody > tr > td {
  padding: 12px 16px;
}

.v-autocomplete.search-tags::v-deep {
  max-width: fit-content;
  min-width: 280px;
  input {
    padding: 18px 0 18px 4px !important;
    margin-top: -2px;
  }
  .v-chip {
    position: relative;
    display: inline-block;
    padding: 0 10px !important;
    font-size: 0.875rem;
    font-weight: 400;
    border-radius: 5px;
    background: #504156 !important;
    color: #fff !important;
    height: 24px !important;
    .v-icon {
      color: rgba(255, 255, 255, 0.9);
    }
  }
}
.v-list::v-deep {
  .v-list-item {
    min-height: 38px;
    .v-list-item__action {
      margin: 6px 16px 6px 0;
    }
    .v-list-item__title {
      padding: 0;
      font-size: 0.875rem;
      font-weight: 400;
    }
    i.mdi-checkbox-marked {
      color: #504156 !important;
    }
    &.v-list-item--active .v-list-item__title {
      color: #504156 !important;
    }
  }
}
.phone-type {
  text-transform: lowercase;
  margin-left: 4px;
  color: rgba(0, 0, 0, 0.6);
}
</style>
