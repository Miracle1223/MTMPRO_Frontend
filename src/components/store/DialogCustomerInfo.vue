<template>
  <v-dialog
    v-model="isOpen"
    width="580"
    persistent
    :fullscreen="$vuetify.breakpoint.xsOnly"
  >
    <v-card class="pa-1">
      <v-card-title class="d-flex align-center">
        <div class="mr-auto">{{ editing ? 'Edit' : 'Add' }} Customer</div>

        <!-- open-on-click -->
        <v-menu
          right
          bottom
          offset-y
          v-if="$auth.isAuthenticated && storeId"
          transition="slide-y-transition"
          :close-on-content-click="false"
          max-width="250"
        >
          <template v-slot:activator="{ on, attrs }">
            <v-btn
              text
              small
              class="mr-4"
              v-bind="attrs"
              v-on="on"
              id="customer-modal-settings"
            >
              <v-icon left size="16">mdi-menu-down</v-icon>
              Settings
            </v-btn>
          </template>
          <v-card flat>
            <v-card-text class="font-weight-bold">
              <div>Field Preferences</div>

              <div class="caption">
                Show or hide fields. Settings saved to your user profile only.
              </div>
            </v-card-text>

            <!-- Toggle List -->
            <v-card-text class="pt-0 px-2">
              <v-list dense class="py-1">
                <v-list-item>
                  <v-list-item-action>
                    <v-switch
                      inset
                      label="Customer Name"
                      hide-details
                      dense
                      :input-value="true"
                      disabled
                    />
                  </v-list-item-action>
                </v-list-item>
                <v-list-item v-for="field in fields" :key="field.id">
                  <v-list-item-action>
                    <v-switch
                      v-model="field.isVisible"
                      inset
                      :label="field.name"
                      hide-details
                      dense
                    />
                  </v-list-item-action>
                </v-list-item>
              </v-list>
            </v-card-text>
          </v-card>
        </v-menu>
        <v-btn small icon @click="editing ? (isOpen = false) : cancel()">
          <v-icon size="20">mdi-close</v-icon>
        </v-btn>
      </v-card-title>
      <v-card-text
        class="pt-2 scrollable custom-scroll"
        style="max-height: calc(90vh - 172px)"
      >
        <!-- <v-row style="column-gap: 36px"> -->
        <!-- <v-col> -->
        <v-form autoComplete="nope" ref="form" v-model="valid">
          <v-row class="pt-4 pb-0">
            <!--Name-->
            <v-col class="py-0" cols="12" sm="6" md="6">
              <v-text-field
                hide-details
                autoComplete="nope"
                autoCorrect="off"
                dense
                :autofocus="!editing"
                v-model="form.firstName"
                label="First Name*"
                :rules="[rules.required]"
                class="mb-4"
                tabindex="1"
              ></v-text-field>
            </v-col>
            <v-col class="py-0" cols="12" sm="6" md="6">
              <v-text-field
                hide-details
                class="mb-4"
                dense
                autoComplete="nope"
                autoCorrect="off"
                v-model="form.lastName"
                label="Last Name*"
                :rules="[rules.required]"
                tabindex="3"
              ></v-text-field>
            </v-col>
            <v-slide-y-reverse-transition>
              <v-col v-if="similarUser" class="pt-0" cols="12" sm="12" md="12">
                <v-card outlined class="background">
                  <v-card-text class="explainer d-flex align-center">
                    <v-avatar
                      size="48"
                      class="customer-avatar mr-2"
                      v-if="similarUser.profilePicUrl"
                    >
                      <img :src="UpdateAvatarURL(similarUser.profilePicUrl)" />
                    </v-avatar>
                    <span v-if="similarUser.hasAccess">
                      A similar customer name already exists for
                      <router-link
                        :to="`/customers/${similarUser.id}`"
                        class="underline"
                        @click.native="cancel"
                      >
                        {{ similarUser.userName }}
                      </router-link>
                      . Please check that this is not a duplicate.
                    </span>
                    <span v-else>
                      A similar customer name already exists for
                      {{ similarUser.userName }}. Please check that this is not
                      a duplicate.
                      <br />
                      <br />
                      You'll need to ask your administrator to assign you to
                      this customer to access this customer record.
                    </span>
                  </v-card-text>
                </v-card>
              </v-col>
            </v-slide-y-reverse-transition>
            <!-- Pronouns -->
            <v-col
              v-if="fields[0].isVisible"
              class="py-0"
              cols="12"
              md="12"
              sm="12"
            >
              <div class="d-flex align-start">
                <v-radio-group
                  v-model="pronounRadioValue"
                  row
                  dense
                  class="pronouns mt-0"
                >
                  <v-radio label="He/Him" value="he"></v-radio>
                  <v-radio label="She/Her" value="she"></v-radio>
                  <v-radio label="They/Them" value="they"></v-radio>
                  <v-radio label="Other" value="other"></v-radio>
                </v-radio-group>
                <v-text-field
                  v-if="pronounRadioValue === 'other'"
                  v-model="pronounCustomValue"
                  dense
                  autofocus
                  hide-details
                  class="ml-n1 mt-0"
                ></v-text-field>
              </div>
            </v-col>
            <!--Company-->
            <template v-if="fields[1].isVisible">
              <v-col class="py-0" cols="12" md="6" sm="6">
                <v-text-field
                  dense
                  autoComplete="nope"
                  autoCorrect="off"
                  data-private
                  label="Title"
                  v-model="form.title"
                  tabindex="4"
                  hide-details
                  class="mb-4"
                ></v-text-field>
              </v-col>
              <v-col class="py-0" cols="12" md="6" sm="6">
                <v-text-field
                  dense
                  autoComplete="nope"
                  autoCorrect="off"
                  data-private
                  label="Company"
                  v-model="form.company"
                  tabindex="5"
                  hide-details
                  class="mb-4"
                ></v-text-field>
              </v-col>
            </template>
            <!--DOB-->
            <!-- <v-col class="py-0 col-12 col-md-6">
                <v-text-field
                  id="date"
                  v-model="form.dob"
                  @input="checkDateValue($event)"
                  dense
                  label="DOB"
                  hint="MM/DD/YYYY"
                  tabindex="6"
                ></v-text-field>
              </v-col>-->

            <!-- Contact Info -->

            <v-col cols="12">
              <v-spacer></v-spacer>
            </v-col>
            <!--Email-->
            <template v-if="fields[4].isVisible">
              <v-col class="py-0" cols="12">
                <v-text-field
                  dense
                  data-private
                  autoComplete="nope"
                  prepend-inner-icon="mdi-email-outline"
                  label="Email"
                  v-model="form.email"
                  :rules="[rules.email]"
                  tabindex="6"
                  hide-details
                  class="mb-4"
                ></v-text-field>
              </v-col>
            </template>
            <!--Primary No.-->
            <template v-if="fields[2].isVisible">
              <v-col class="py-0" cols="12" md="6" sm="6">
                <v-text-field
                  dense
                  data-private
                  autoComplete="nope"
                  prepend-inner-icon="mdi-phone-outline"
                  label="Primary Phone"
                  v-model="form.phonePrimary"
                  @change="
                    updatePhoneType(form.phonePrimary, 'phonePrimaryType')
                  "
                  tabindex="7"
                  hide-details
                  class="mb-4"
                ></v-text-field>
              </v-col>
              <v-col class="py-0" cols="12" md="6" sm="6">
                <v-select
                  dense
                  clearable
                  :items="phoneType"
                  label="Type"
                  v-model="form.phonePrimaryType"
                  tabindex="8"
                  hide-details
                  class="mb-4"
                ></v-select>
              </v-col>
            </template>
            <!-- <v-col class="py-0" cols="12" md="6" sm="0"></v-col> -->

            <!--Secondary No.-->
            <template v-if="fields[3].isVisible">
              <v-col class="py-0" cols="12" md="6" sm="6">
                <v-text-field
                  dense
                  data-private
                  autoComplete="nope"
                  prepend-inner-icon="mdi-phone-outline"
                  label="Secondary Phone"
                  v-model="form.phoneSecondary"
                  @change="
                    updatePhoneType(form.phonePrimary, 'phonePrimaryType')
                  "
                  tabindex="9"
                  hide-details
                  class="mb-4"
                ></v-text-field>
              </v-col>
              <v-col class="py-0" cols="12" md="6" sm="6">
                <v-select
                  dense
                  clearable
                  :items="phoneType"
                  label="Type"
                  v-model="form.phoneSecondaryType"
                  tabindex="10"
                  hide-details
                  class="mb-4"
                ></v-select>
              </v-col>
            </template>
            <!-- <v-col class="py-0" cols="12" md="6" sm="0"></v-col> -->

            <v-col
              cols="12"
              v-if="
                fields[2].isVisible ||
                fields[3].isVisible ||
                fields[4].isVisible
              "
            >
              <v-spacer></v-spacer>
            </v-col>

            <!--Web presence-->
            <!-- <v-col class="py-0" cols="12" md="12">
                <v-text-field
                  dense
                  data-private
                  autoComplete="nope"
                  prepend-icon="mdi-earth"
                  label="Website"
                  v-model="form.websiteUrl"
                  tabindex="12"
                ></v-text-field>
              </v-col>
              <v-col class="py-0" cols="12" md="12">
                <v-text-field
                  dense
                  data-private
                  autoComplete="nope"
                  prepend-icon="mdi-linkedin"
                  label="LinkedIn"
                  v-model="form.linkedinUrl"
                  tabindex="13"
                ></v-text-field>
              </v-col> -->
            <!--Address-->
            <!-- Third address line not needed
                <v-col class="py-0" cols="12">
                  <v-text-field
                    
                    label="Address"
                    v-model="form.address"
                  ></v-text-field>
                </v-col>-->
            <template v-if="fields[5].isVisible">
              <v-col class="py-0" cols="12">
                <v-text-field
                  dense
                  data-private
                  autoComplete="nope"
                  label="Address Line 1"
                  v-model="form.streetl1"
                  tabindex="12"
                  hide-details
                  class="mb-4"
                ></v-text-field>
              </v-col>
              <v-col class="py-0" cols="12">
                <v-text-field
                  dense
                  data-private
                  autoComplete="nope"
                  label="Address Line 2"
                  v-model="form.streetl2"
                  tabindex="13"
                  hide-details
                  class="mb-4"
                ></v-text-field>
              </v-col>
              <v-col class="py-0" cols="12" md="6" sm="6">
                <v-text-field
                  dense
                  data-private
                  autoComplete="nope"
                  label="City"
                  v-model="form.city"
                  tabindex="14"
                ></v-text-field>
              </v-col>
              <v-col class="py-0" cols="6" md="3" sm="3">
                <v-text-field
                  dense
                  data-private
                  autoComplete="nope"
                  label="State / Province"
                  v-model="form.state"
                  tabindex="15"
                ></v-text-field>
              </v-col>
              <v-col class="py-0" cols="6" md="3" sm="3">
                <v-text-field
                  dense
                  data-private
                  autoComplete="nope"
                  label="ZIP / Postal Code"
                  v-model="form.zip"
                  :rules="[rules.zip]"
                  tabindex="16"
                  class="zip-field"
                ></v-text-field>
              </v-col>
              <v-col cols="12">
                <v-spacer></v-spacer>
              </v-col>
            </template>

            <!-- Notes -->
            <template v-if="fields[6].isVisible">
              <v-col cols="12">
                <tiptap-vuetify
                  tabindex="17"
                  data-private
                  placeholder="Add notes..."
                  v-model="form.notes"
                  @focus="isFocused = true"
                  @blur="isFocused = false"
                  :extensions="extensions"
                  :class="{ 'tiptap-focus': isFocused }"
                />
              </v-col>
            </template>
          </v-row>
        </v-form>
        <v-btn
          v-if="!$auth.isStoreUser && editing"
          color="error"
          text
          @click="
            loading = false;
            $refs.deletecustomer.open(form);
          "
          :class="{ 'mt-6': fields[5].isVisible }"
        >
          <v-icon left size="16" color="error">mdi-trash-can-outline</v-icon>
          Delete Customer
          <v-chip
            x-small
            label
            class="ml-2 grey--text text--darken-1"
            color="grey lighten-3"
          >
            Admin
          </v-chip>
        </v-btn>
      </v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>

        <template v-if="editing">
          <v-btn
            color="primary"
            @click="saveCustomer"
            :loading="saving"
            elevation="0"
            :disabled="!isFormChanged || !form.firstName || !form.lastName"
          >
            Update Customer
          </v-btn>
          <!-- <v-chip
              v-if="$vuetify.breakpoint.mdAndUp"
              class="keyboard-hint ml-2"
              :class="
                !form.firstName || !form.lastName
                  ? 'grey--text text--lighten-1'
                  : 'white--text'
              "
              x-small
              label
              >{{ isMac ? "⌘" : "CTRL" }} + S
            </v-chip> -->
        </template>
        <template v-else>
          <v-menu
            right
            top
            v-if="$auth.isAuthenticated && storeId"
            transition="slide-y-reverse-transition"
            :close-on-content-click="false"
          >
            <!--  Save Button Menu -->
            <template v-slot:activator="{ on, attrs }">
              <v-btn
                color="primary"
                elevation="0"
                v-bind="attrs"
                v-on="on"
                :loading="saving"
                :disabled="!form.firstName || !form.lastName"
                id="save-customer"
                class="pl-1"
              >
                <v-icon left>mdi-menu-down</v-icon>
                Save
              </v-btn>
            </template>
            <v-card flat>
              <v-card-text class="caption pt-3 px-4 pb-1">
                Save and...
              </v-card-text>
              <v-list dense class="save-menu pt-0">
                <template v-for="(item, index) in saveMenuItems">
                  <v-list-item
                    :key="index"
                    selectable
                    @click="item.action"
                    v-if="item.show()"
                  >
                    <v-list-item-title>{{ item.title }}</v-list-item-title>
                    <v-list-item-action-text>
                      <v-chip
                        v-if="$vuetify.breakpoint.mdAndUp"
                        class="keyboard-hint hint-light ml-2"
                        x-small
                        label
                      >
                        {{ item.shortcut }}
                      </v-chip>
                    </v-list-item-action-text>
                  </v-list-item>
                  <v-divider
                    :key="index"
                    v-if="item.lineBreak"
                    class="my-1"
                  ></v-divider>
                </template>
              </v-list>
            </v-card>
          </v-menu>
        </template>

        <v-btn text @click="editing ? (isOpen = false) : cancel()">
          Cancel
        </v-btn>
      </v-card-actions>
    </v-card>
    <!-- </div> -->
    <customer-delete-prompt-modal
      @delete="deleteCustomer()"
      :isLoading="loading"
      ref="deletecustomer"
    />
  </v-dialog>
</template>

<script>
  import { mapGetters, mapActions } from 'vuex';
  import _ from 'lodash';
  import {
    formInputRules,
    isNameSimilar,
    globalErrorShow,
  } from '@/utils/utils';
  import CustomerDeletePromptModal from '@/components/store/CustomerDeletePromptModal';
  import {
    TiptapVuetify,
    Heading,
    Bold,
    Italic,
    Strike,
    Underline,
    Code,
    Paragraph,
    BulletList,
    OrderedList,
    ListItem,
    Link,
    Blockquote,
    HardBreak,
    HorizontalRule,
    History,
  } from 'tiptap-vuetify';
  import checkApp from '@/utils/checkApp';

  const defaultForm = Object.freeze({
    id: null,
    firstName: null,
    lastName: null,
    pronouns: null,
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
    storeId: null,
  });
  export default {
    components: {
      TiptapVuetify,
      CustomerDeletePromptModal,
    },
    data: () => ({
      disableBtn: false,
      loading: false,
      isFocused: false,
      rules: formInputRules,
      editing: false,
      valid: true,
      form: Object.assign({}, defaultForm),
      saving: false,
      saving1: false,
      isOpen: false,
      phoneType: ['Mobile', 'Work', 'Home', 'Other'],
      extensions: [Link, Bold, Underline, ListItem, BulletList, OrderedList],
      dobmenu: false,
      defaultFormatDate: '',
      fields: [
        { id: 1, name: 'Pronouns', isVisible: true },
        { id: 2, name: 'Title / Company', isVisible: true },
        { id: 3, name: 'Primary Phone', isVisible: true },
        { id: 4, name: 'Secondary Phone', isVisible: true },
        { id: 5, name: 'Email', isVisible: true },
        { id: 6, name: 'Address', isVisible: true },
        { id: 7, name: 'Notes', isVisible: true },
      ],
      showField: {},
      originalForm: null,
      // isFormChanged: false,
      customers: [],
      pronounRadioValue: null,
      pronounCustomValue: '',
    }),
    mixins: [checkApp],
    computed: {
      ...mapGetters([
        'storeId',
        'isMasterMeasurementFormEnabled',
        'isMasterMeasurementFormEnabledForStore',
      ]),

      similarUser() {
        const firstName = this.form.firstName?.trim() || '';
        const lastName = this.form.lastName?.trim() || '';

        if (firstName.length < 3 || lastName.length < 3) {
          return null;
        }

        const fullName = `${firstName} ${lastName}`;
        return (
          this.customers.find((customer) => {
            // Skip if editing the same customer
            if (this.editing && customer.id === this.form.id) {
              return false;
            }
            return isNameSimilar(customer.userName, fullName);
          }) || null
        );
      },
      pronouns() {
        if (this.pronounRadioValue === 'other') {
          return this.pronounCustomValue;
        }
        return this.pronounRadioValue;
      },
      isFormChanged() {
        return !_.isEqual(this.form, this.originalForm);
      },
      saveMenuItems() {
        return [
          {
            title: 'Go to Profile',
            action: this.saveCustomer,
            shortcut: this.isMac ? '⌘ + S' : 'CTRL + S',
            lineBreak: true,
            show: () => {
              return true;
            },
          },
          {
            title: 'Add Order',
            action: this.saveCustomerAndOrder,
            shortcut: this.isMac ? '⌘ + O' : 'CTRL + O',
            lineBreak: false,
            show: () => {
              return true;
            },
          },
          {
            title: 'Add Measurements',
            action: this.saveCustomerAndMeasurements,
            shortcut: this.isMac ? '⌘ + M' : 'CTRL + M',
            lineBreak: false,
            show: () => {
              return true;
            },
          },
          {
            title: 'Add Master Measurements',
            action: this.saveCustomerAndMasterMeasurements,
            shortcut: this.isMac ? '⌘ + A' : 'CTRL + A',
            lineBreak: false,
            show: () => {
              return (
                this.isMasterMeasurementFormEnabled &&
                this.isMasterMeasurementFormEnabledForStore
              );
            },
          },
        ];
      },
    },
    watch: {
      defaultFormatDate(value) {
        this.form.dob = this.formatDate(value);
      },
      dobmenu(val) {
        val && setTimeout(() => (this.$refs.picker.activePicker = 'YEAR'));
      },
      'form.dob'(val) {
        if (!val) {
          this.defaultFormatDate = '';
        }
      },
      pronouns(newVal) {
        this.form.pronouns = newVal;
      },
      isOpen() {
        if (this.isOpen) {
          this.getUserOption();
        }
      },
    },
    mounted() {
      document.addEventListener('keydown', this.saveKey);
      this.originalForm = { ...this.form };
    },
    beforeDestroy() {
      document.removeEventListener('keydown', this.saveKey);
    },
    methods: {
      ...mapActions({
        setOpenMeasurement: 'setOpenMeasurement',
        fetchGarmentType: 'customer/fetchGarmentType',
        setOpenMasterMeasurement: 'setOpenMasterMeasurement',
      }),
      UpdateAvatarURL(url) {
        const dynamicWidth =
          'c_thumb,g_face,z_0.8,h_175,w_175,e_fill_light,e_auto_color/';
        const position = url.indexOf('upload/') + 7;
        const output = [
          url.slice(0, position),
          dynamicWidth,
          url.slice(position),
        ].join('');
        return output;
      },
      async fetchCustomers() {
        const vm = this;
        if (!vm.storeId) {
          return;
        }
        try {
          const resp = await this.$http.get(
            `/customers?storeId=${vm.storeId}&all=1`
          );
          vm.customers = resp.data;
          vm.customers.forEach((el) => {
            el.userName = el.firstName + ' ' + el.lastName;
          });
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async getUserOption() {
        const vm = this;
        try {
          const resp = await vm.$http.get(
            `/stores/auto-link/${vm.$auth.user.sub}`
          );
          const option = resp.data.customerFieldOption || '';
          if (!option) {
            vm.fields.forEach((el) => {
              el.isVisible = true;
            });
            return;
          }
          const arr = option.split(',').map((el) => +el);
          vm.fields.forEach((el) => {
            el.isVisible = arr.includes(el.id);
          });
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async saveCustomerFieldOption() {
        const vm = this;
        try {
          const customerFieldOption = vm.fields
            .filter((el) => el.isVisible)
            .map((el) => el.id)
            .join(',');
          await vm.$http.post(
            `/stores/customer-field-option/${vm.$auth.user.sub}`,
            {
              customerFieldOption,
            }
          );
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      toggleField(fieldId) {
        this.fields[fieldId - 1].isVisible =
          !this.fields[fieldId - 1].isVisible;
      },
      saveKey(e) {
        let isMasterMeasurementFormEnabled =
          this.isMasterMeasurementFormEnabled &&
          this.isMasterMeasurementFormEnabledForStore;
        if (e.key == 's' && (e.ctrlKey || e.metaKey) && this.isOpen) {
          e.preventDefault();
          this.saveCustomer();
        } else if (e.key == 'o' && (e.ctrlKey || e.metaKey) && this.isOpen) {
          e.preventDefault();
          this.saveCustomerAndOrder();
        } else if (e.key == 'm' && (e.ctrlKey || e.metaKey) && this.isOpen) {
          e.preventDefault();
          this.saveCustomerAndMeasurements();
        } else if (
          isMasterMeasurementFormEnabled &&
          e.key == 'a' &&
          (e.ctrlKey || e.metaKey) &&
          this.isOpen
        ) {
          e.preventDefault();
          this.saveCustomerAndMasterMeasurements();
        }
      },
      async deleteCustomer() {
        const vm = this;
        vm.loading = true;
        try {
          const resp = await vm.$http.delete('/customers/' + vm.form.id);
          if (resp.data == 'failed') {
            const obj = {
              message: `Failed to delete client`,
              color: 'error',
            };
            vm.$root.openSnackbar(obj);
            vm.loading = false;
            return;
          }

          const obj = {
            message: `Customer deleted`,
            color: 'success',
          };
          vm.$root.openSnackbar(obj);
          vm.loading = false;
          vm.$refs.deletecustomer.cancel();
          vm.$router.push('/customers');
        } catch (error) {
          const obj = {
            message: `Failed to delete record`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
          vm.loading = false;
        }
      },
      open(cust = null) {
        this.fetchCustomers();
        this.form.notes = '';
        if (cust) {
          this.editing = true;
          this.form = _.cloneDeep(cust);
          this.setPronoun(this.form.pronouns);
        }
        this.isOpen = true;
        this.originalForm = { ...this.form };
      },
      cancel() {
        this.saveCustomerFieldOption();
        this.originalForm = { ...this.form };
        this.$refs.form.reset();
        this.isOpen = false;
      },
      setPronoun(pronoun) {
        const standardPronounOptions = ['he', 'she', 'they'];
        if (!pronoun) return;
        if (standardPronounOptions.includes(pronoun)) {
          this.pronounRadioValue = pronoun;
        } else {
          this.pronounRadioValue = 'other';
          this.pronounCustomValue = pronoun;
        }
      },
      async saveCustomer() {
        if (this.$refs.form.validate() && !this.saving) {
          this.saving = true;
          await this.saveCustomerFieldOption();
          const options = {
            headers: {
              'Content-Type': 'application/json',
            },
          };
          this.form.storeId = this.storeId;

          try {
            let resp;
            if (this.editing) {
              resp = await this.$http.put(
                `/customers/${this.form.id}`,
                this.form,
                options
              );
              this.$emit('customerSaved', resp.data);
            } else {
              resp = await this.$http.post('/customers', this.form, options);
              this.$emit('customerCreated', resp.data);
            }

            const message = this.editing
              ? 'Customer updated'
              : 'Customer added';
            const obj = {
              message,
              color: 'info',
            };
            this.$root.openSnackbar(obj);

            this.$refs.form.reset();
            this.isOpen = false;
          } catch (error) {
            const obj = {
              message: `${error.response.statusText}`,
              color: 'error',
            };
            this.$root.openSnackbar(obj);
          } finally {
            if (this.editing) {
              this.originalForm = { ...this.form };
            }
            this.saving = false;
          }
        }
      },
      async saveCustomerAndOrder() {
        const vm = this;
        const date = new Date().toISOString().substr(0, 10);
        const createdDate = vm.formatDate(date);
        if (vm.$refs.form.validate() && !vm.saving1) {
          vm.saving1 = true;
          await vm.saveCustomerFieldOption();
          const options = {
            headers: {
              'Content-Type': 'application/json',
            },
          };
          vm.form.storeId = vm.storeId;
          vm.form.storeUserId = vm.$auth.user.sub;
          vm.form.orderDate = createdDate;
          if (vm.editing) {
            try {
              const resp = await vm.$http.post(
                '/customers/update-customer-order',
                vm.form,
                options
              );
              vm.$refs.form.reset();
              vm.isOpen = false;
              const order = resp.data;
              vm.$router.push(`/orders/${vm.storeId}/${order.aliasId}`);
            } catch (error) {
              const obj = {
                message: `${error.response.statusText}`,
                color: 'error',
              };
              vm.$root.openSnackbar(obj);
            }
          } else {
            try {
              const resp = await vm.$http.post(
                '/customers/create-customer-order',
                vm.form,
                options
              );
              const obj = {
                message: 'Customer added',
                color: 'info',
              };
              vm.$root.openSnackbar(obj);
              vm.$refs.form.reset();
              vm.isOpen = false;
              const order = resp.data;
              vm.$router.push(`/orders/${vm.storeId}/${order.aliasId}`);
            } catch (error) {
              const obj = {
                message: `${error.response.statusText}`,
                color: 'error',
              };
              vm.$root.openSnackbar(obj);
            }
          }
          vm.saving1 = false;
        }
      },
      async saveCustomerAndMeasurements() {
        const vm = this;
        if (vm.$refs.form.validate() && !vm.saving) {
          vm.saving = true;
          await vm.saveCustomerFieldOption();
          const options = {
            headers: {
              'Content-Type': 'application/json',
            },
          };
          vm.form.storeId = vm.storeId;
          await this.fetchGarmentType();
          if (vm.editing) {
            try {
              const resp = await vm.$http.put(
                '/customers/' + vm.form.id,
                vm.form,
                options
              );
              const obj = {
                message: 'Customer updated',
                color: 'info',
              };
              vm.$root.openSnackbar(obj);
              vm.$refs.form.reset();
              vm.isOpen = false;
              if (vm.$route.name === 'customer-detail') {
                vm.setOpenMeasurement(true);
                vm.$router.replace(
                  `/customers/${resp.data.id}?tab=measurements`
                );
              } else {
                vm.setOpenMeasurement(true);
                vm.$nextTick(() => {
                  vm.$router.push(
                    `/customers/${resp.data.id}?tab=measurements`
                  );
                });
              }
            } catch (error) {
              const obj = {
                message: `${error.response.statusText}`,
                color: 'error',
              };
              vm.$root.openSnackbar(obj);
            }
          } else {
            try {
              const resp = await vm.$http.post('/customers', vm.form, options);
              const obj = {
                message: 'Customer added',
                color: 'info',
              };
              vm.$root.openSnackbar(obj);
              vm.$refs.form.reset();
              vm.isOpen = false;
              if (vm.$route.name === 'customer-detail') {
                vm.$router.push(`/customers/${resp.data.id}?tab=measurements`);
                vm.setOpenMeasurement(true);
              } else {
                vm.setOpenMeasurement(true);
                vm.$router.push(`/customers/${resp.data.id}?tab=measurements`);
              }
            } catch (error) {
              const obj = {
                message: `${error.response.statusText}`,
                color: 'error',
              };
              vm.$root.openSnackbar(obj);
            }
          }
          vm.saving = false;
        }
      },
      async saveCustomerAndMasterMeasurements() {
        if (!this.$refs.form.validate() || this.saving) return;

        this.saving = true;

        try {
          await this.saveCustomerFieldOption();
          await this.fetchGarmentType();

          this.form.storeId = this.storeId;

          const options = {
            headers: {
              'Content-Type': 'application/json',
            },
          };

          let resp;
          if (this.editing) {
            resp = await this.$http.put(
              `/customers/${this.form.id}`,
              this.form,
              options
            );
            this.$root.openSnackbar({
              message: 'Customer updated',
              color: 'info',
            });
          } else {
            resp = await this.$http.post('/customers', this.form, options);
            this.$root.openSnackbar({
              message: 'Customer added',
              color: 'info',
            });
          }

          this.$refs.form.reset();
          this.isOpen = false;

          this.setOpenMasterMeasurement(true);
          const redirectPath = `/customers/${resp.data.id}?tab=measurements`;
          if (this.$route.name === 'customer-detail') {
            this.$router.replace(redirectPath);
          } else {
            setTimeout(() => this.$router.push(redirectPath));
          }
        } catch (error) {
          globalErrorShow(this, error);
        } finally {
          this.saving = false;
        }
      },
      updatePhoneType(val, item) {
        if (!val) {
          this.form[item] = null;
        }
      },
      formatDate(date) {
        if (!date) return null;
        const [year, month, day] = date.split('-');
        return `${month}/${day}/${year}`;
      },
      checkValue(str, max) {
        if (str.charAt(0) !== '0' || str == '00') {
          var num = parseInt(str);
          if (isNaN(num) || num <= 0 || num > max) num = 1;
          str =
            num > parseInt(max.toString().charAt(0)) &&
            num.toString().length == 1
              ? '0' + num
              : num.toString();
        }
        return str;
      },
      checkDateValue(event) {
        if (/\D\/$/.test(event)) event = event.substr(0, event.length - 3);
        let values =
          event &&
          event.split('/').map((v) => {
            return v.replace(/\D/g, '');
          });
        if (values && values[0]) values[0] = this.checkValue(values[0], 12);
        if (values && values[1]) values[1] = this.checkValue(values[1], 31);
        let output;
        if (values && values.length) {
          output = values.map((v, i) => {
            return v.length == 2 && i < 2 ? v + ' / ' : v;
          });
          this.$nextTick(() => {
            this.form.dob = output.join('').substr(0, 14);
          });
        }
      },
    },
  };
</script>

<style scoped lang="scss">
  .tiptap-vuetify-editor::v-deep {
    .ProseMirror {
      min-height: 60px !important;
    }
  }
  .v-input::v-deep .v-icon {
    font-size: 16px;
    margin-bottom: -4px;
  }
  nav::v-deep .v-navigation-drawer__append {
    z-index: 1 !important;
  }
  @media only screen and (max-width: 540px) {
    .v-dialog__content::v-deep .v-dialog {
      min-height: 100vh !important;
      min-width: 100% !important;
      .v-sheet.v-card {
        border-radius: 0px !important;
      }
    }
  }
  .zip-field::v-deep .v-label {
    overflow: inherit;
  }
  .save-menu::v-deep .v-list-item__action {
    min-width: auto;
  }
  .pronouns::v-deep {
    margin-left: -6px;
    .v-input--selection-controls__input {
      margin-top: -4px;
    }
    .v-label {
      font-size: 0.8rem !important;
    }
    .v-input--selection-controls.v-input--dense:not(.v-input--switch)
      .v-input--selection-controls__ripple {
      top: calc(50% - 20px);
    }
  }
</style>
