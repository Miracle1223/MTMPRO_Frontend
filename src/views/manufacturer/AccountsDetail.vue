<template>
  <v-container>
    <v-card flat>
      <v-card-title class="headline pb-8">
        <div
          :class="$vuetify.breakpoint.xsOnly ? 'pb-2' : 'pt-2 pb-3'"
          class="px-6"
          style="width: 100%"
        >
          <div class="relative mb-4">
            <router-link to="/m/accounts" class="back-link mb-3"
              ><v-icon>mdi-chevron-left</v-icon
              ><span>Accounts</span></router-link
            >
          </div>
          <v-row>
            <v-col class="col-12 col-xs-12 col-sm-8 col-md-8">
              <!-- Avatar and Header -->
              <div
                class="d-flex align-start"
                :class="
                  $vuetify.breakpoint.smAndDown
                    ? 'flex-column'
                    : !customer.profilePicUrl
                    ? 'mt-n1'
                    : 'flex-row'
                "
                style="width: 100%"
              >
                <v-avatar
                  :size="$vuetify.breakpoint.smAndDown ? 76 : 70"
                  :class="$vuetify.breakpoint.smAndDown ? 'mb-2' : ''"
                  :style="
                    $vuetify.breakpoint.smAndDown ? '' : 'margin-top: 5px;'
                  "
                  class="mr-5 d-flex elevation-3"
                  style="filter: saturate(0.75)"
                  v-if="customer.profilePicUrl"
                >
                  <img :src="UpdateAvatarURL(customer.profilePicUrl)" />
                </v-avatar>
                <v-icon
                  v-else
                  size="70"
                  class="mr-3 d-flex"
                  color="grey lighten-2"
                  style="margin-top: -1px; margin-left: -4px"
                >
                  mdi-account-circle
                </v-icon>
                <!-- <v-divider vertical class="mr-4"></v-divider> -->
                <div class="d-flex flex-column" style="height: 100%">
                  <v-card-title
                    class="headline pl-0 pr-0 pt-0 pb-3 d-flex align-self-start"
                    style="flex-wrap: nowrap"
                  >
                    {{ customer | name }}

                    <v-icon
                      size="16"
                      color="grey"
                      @click="$refs.DialogCustomerInfo.open(customer)"
                      class="ml-2 align-self-end"
                      style="margin-bottom: 4px"
                      >mdi-pencil</v-icon
                    >
                  </v-card-title>
                  <v-card-text class="pa-0">
                    <div
                      data-private
                      class="d-flex align-center"
                      style="white-space: nowrap"
                    >
                      <span>{{ customer.title }}</span>
                      <span v-if="customer.company" style="line-height: 1.7rem">
                        <span v-if="customer.title && customer.company"
                          >&nbsp;at&nbsp;</span
                        >{{ customer.company }}</span
                      >
                    </div>
                    <div
                      class="d-flex flex-row align-center"
                      style="
                        margin-top: -2px;
                        font-size: 0.875rem;
                        font-weight: 400;
                      "
                    >
                      <span
                        ><a :href="'mailto:' + customer.email">
                          {{ customer.email }}</a
                        ></span
                      ><span
                        class="text-sep"
                        style="margin-top: -6px"
                        v-if="customer.email && customer.phonePrimary"
                        >·</span
                      >
                      <span v-if="$vuetify.breakpoint.xsOnly"
                        ><a :href="'tel:' + customer.phonePrimary">
                          {{ customer.phonePrimary }}</a
                        ></span
                      >
                      <span v-else class="grey--text text--darken-1">{{
                        customer.phonePrimary
                      }}</span>
                    </div>
                  </v-card-text>
                </div>
              </div>
            </v-col>

            <!-- Assign User -->
            <v-col
              v-if="!$auth.isStoreUser"
              class="col-12 col-xs-12 col-sm-4 col-md-4"
            >
              <v-card-text
                class="pa-0 d-flex"
                :class="
                  $vuetify.breakpoint.smAndUp ? 'justify-end' : 'ml-n2 mb-5'
                "
              >
                <div class="d-flex flex-column">
                  <div>
                    <v-card-subtitle class="ml-3 caps pa-0">
                      Permission Visibility
                    </v-card-subtitle>
                    <div style="width: 280px">
                      <v-select
                        dense
                        color="grey darken-4"
                        v-model="selectedAssignee"
                        :label="assignLabel"
                        :items="users"
                        item-text="name"
                        :menu-props="{
                          offsetY: true,
                          transition: 'slide-y-transition',
                          nudgeBottom: 2,
                        }"
                        multiple
                        class="assign-input px-0"
                        solo
                        flat
                        :append-icon="
                          $vuetify.breakpoint.xsAndDown ? '' : 'mdi-menu-down'
                        "
                        hide-details
                      >
                        <!-- append-icon="" -->
                        <template v-slot:selection="{ item, index }">
                          <div>
                            <v-chip
                              v-if="index === 0"
                              color="grey lighten-2"
                              class="ml-n1 mr-2"
                              style="cursor: pointer"
                              small
                            >
                              {{ item.name }}</v-chip
                            >
                            <v-chip
                              v-if="index === 1"
                              color="grey lighten-2"
                              class="ml-n1 mr-2"
                              style="cursor: pointer"
                              small
                            >
                              <span>
                                +{{ selectedAssignee.length - 1 }}
                                <span v-if="selectedAssignee.length === 2"
                                  >other</span
                                ><span v-else>others</span>
                              </span>
                            </v-chip>
                          </div>
                        </template></v-select
                      >
                    </div>
                  </div>
                </div>
              </v-card-text>
            </v-col>
          </v-row>
        </div>
      </v-card-title>
      <v-card-text
        :class="$vuetify.breakpoint.smAndUp ? 'd-flex align-center' : ''"
        class="pb-2"
      >
        <!-- <v-btn
          color="primary"
          :block="$vuetify.breakpoint.xs"
          :class="$vuetify.breakpoint.smAndUp ? 'mr-3' : 'mb-3'"
          class="elevation-0"
          id="add-account"
          @click="$refs.addAcctModal.open()"
        >
          <v-icon dark left size="17">mdi-plus</v-icon>Add Account
        </v-btn> -->
        <v-text-field
          placeholder="Search Accounts"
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
      </v-card-text>
      <v-card-text>
        <v-data-table
          class="action-icon"
          :headers="headers"
          :items-per-page="20"
          :loading="false"
          no-data-text="There are currently no customers. Click 'Add Customer' to get started."
        >
          <template v-slot:[`item.action`]="{ item }">
            <v-btn small elevation="1" class="float-right">
              Manage Account
            </v-btn>
          </template>
        </v-data-table>
      </v-card-text>
    </v-card>
    <add-account-modal ref="addAcctModal" />
  </v-container>
</template>

<script>
import { mapGetters, mapActions } from "vuex";
import { filters } from "@/utils/filters";
import _ from "lodash";
import AddAccountModal from "@/components/manufacturer/accounts/AddAccountModal.vue";

export default {
  components: {
    AddAccountModal,
  },
  props: {
    id: {
      type: String,
    },
  },
  filters,
  mounted() {
    console.log(this.id);
  },
  data() {
    return {
      customers: [],
      customer: {},
      selectedTags: [],
      tags: [],
      search: "",
      selectedAssignee: "",
      assignLabel: "",
      users: [],
      headers: [
        { text: "Account", sortable: true },
        { text: "Prefix", sortable: false },
        { text: "Assigned", sortable: false },
        { value: "action", sortable: false, width: "1%" },
      ],
    };
  },
  computed: {
    ...mapGetters({
      storeId: "storeId",
    }),
  },
  methods: {
    ...mapActions({}),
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
    max-width: 500px;
    overflow: hidden;
    white-space: nowrap;
    margin-top: 0;
  }
  .tags-input-badge {
    position: relative;
    display: inline-block;
    padding: 4px 8px 5px;
    font-size: 0.82rem;
    font-weight: 400;
    border-radius: 5px;
    background: #ede7f0;
    color: #000;
    margin-bottom: 4px;
  }
  .tags-input-badge-selected-default {
    padding: 4px 20px 5px 8px;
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
    background: rgba(255, 255, 255, 0.6);
    margin-top: 0;
    height: 1px !important;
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
.v-tabs::v-deep {
  .v-slide-group__wrapper {
    width: 100%;
    margin-right: auto;
    margin-left: auto;
  }
  .v-slide-group__content {
    margin-left: 36px !important;
  }
}
@media (min-width: 1904px) {
  .v-tabs::v-deep {
    .v-slide-group__wrapper {
      max-width: 1260px !important;
    }
  }
}
@media (min-width: 960px) {
  .v-tabs::v-deep .v-slide-group__wrapper {
    max-width: 1260px;
  }
}
.v-chip::v-deep.v-size--default {
  height: 30px;
}
.top-sep {
  border-color: rgba(0, 0, 0, 0.06);
}
.v-tabs-items {
  min-height: 580px;
}
.contact-card-height {
  min-height: 300px;
}
.hover-row:hover {
  background: {
    color: $hover-row-background-color;
  }
}
.hover-row i {
  display: none;
  top: -1px;
}
.hover-row a:hover i {
  display: inline;
}
</style>
