<template>
  <v-card flat>
    <v-row v-if="isConnectedToPortal">
      <v-col class="col-md-12">
        <v-card flat class="mt-2 mx-6">
          <v-card-text
            class="pl-5 notice-info notice-info-text d-flex flex-row"
          >
            <div>
              <v-icon size="42" class="mt-1 mr-4">mdi-lan-pending</v-icon>
            </div>
            <div>
              <div class="font-weight-bold">
                Direct Manufacturer Integration
              </div>
              <div>
                All orders for {{ manu.name }} are submitted directly through an
                MTMPRO integrated manufacturer portal. Emails can still be sent
                as confirmations, or to your preferred recipients for added
                transparency.
              </div>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
    <v-row v-if="manufacturer">
      <v-col class="col-md-5">
        <v-card-title class="pt-6 pb-2">Email Recipients</v-card-title>
        <v-card-text class="pt-0 pb-10">
          Enter the email address(es) of all recipients who will receive orders
          for
          {{ manu.name }} sent through MTMPRO.
        </v-card-text>
      </v-col>
      <v-col class="col-md-7">
        <v-card-text class="pt-8 pb-10" style="margin-top: 2px">
          <form autocomplete="off">
            <v-text-field
              outlined
              :disabled="manufacturer.isSetByGlobalAdmin"
              :readonly="manufacturer.isSetByGlobalAdmin"
              v-model="manufacturer.fixedMail"
              @input.native="
                manufacturer.fixedMail = ($event.target.value || '')
                  .replace(/\s+/g, '')
                  .trim()
              "
              placeholder="Recipient Email"
              v-on:keydown.enter.prevent
              :rules="[rules.email]"
              style="width: 250px"
            >
              <template v-slot:append>
                <v-tooltip bottom max-width="200">
                  <template
                    v-slot:activator="{ on }"
                    v-if="manufacturer.isSetByGlobalAdmin"
                  >
                    <v-icon
                      v-on="on"
                      size="18"
                      color="grey"
                      style="margin-top: 1px; cursor: pointer"
                    >
                      mdi-info-circle-outline
                    </v-icon>
                  </template>
                  <span>
                    This is the default email address for
                    {{ manufacturer.name }}
                    and cannot be changed
                  </span>
                </v-tooltip>
              </template>
            </v-text-field>
            <div
              v-for="(email, indexE) in manufacturer.emails"
              :key="email + indexE"
              class="d-flex align-start"
            >
              <v-text-field
                :autofocus="
                  indexE === manufacturer.emails.length - 1 && addNewEmail
                "
                outlined
                v-on:keydown.enter.prevent
                v-model="email.email"
                @input.native="
                  email.email = ($event.target.value || '')
                    .replace(/\s+/g, '')
                    .trim()
                "
                class="mt-n1 primary--text"
                placeholder="Recipient Email"
                :rules="[rules.email]"
                style="max-width: 250px"
              />

              <v-btn
                class="mt-1 ml-2"
                icon
                small
                color="error"
                @click="deleteEmailField(email, indexE)"
              >
                <v-icon size="15">mdi-trash-can-outline</v-icon>
              </v-btn>
            </div>
          </form>
          <v-btn elevation="1" @click="addEmailField()" class="mt-n2">
            <v-icon size="18" left class="mr-2">
              mdi-account-plus-outline
            </v-icon>
            CC Additional Recipient
          </v-btn>
          <div class="mt-12">
            <v-btn depressed @click="saveEmails()">Save</v-btn>
          </div>
        </v-card-text>
      </v-col>
    </v-row>
    <v-divider class="ml-6"></v-divider>

    <v-row class="pt-5 pb-7">
      <v-col class="col-md-5">
        <v-card-title class="pt-6 pb-2">Reply Email</v-card-title>
        <v-card-text class="pt-0 pb-10">
          Enter a reply-to email address on all outgoing emails. to. This email
          address will be the same for all orders sent through MTMPRO.
        </v-card-text>
      </v-col>
      <v-col class="col-md-7">
        <v-card-text class="pt-8 pb-10">
          <form autocomplete="v-input--selection-controls__inputoff">
            <v-text-field
              label="Reply-To Email"
              v-model="companyMail"
              style="width: 250px !important"
              outlined
              name="name"
              placeholder="reply@mycompany.com"
              :rules="[rules.email]"
              v-on:keydown.enter.prevent
            ></v-text-field>
            <v-btn depressed @click="saveCompanyMail" class="mt-4">Save</v-btn>
          </form>
        </v-card-text>
      </v-col>
    </v-row>
    <v-divider class="ml-6"></v-divider>

    <v-row class="pt-5 pb-7">
      <v-col class="col-md-5">
        <v-card-title class="pt-6 pb-2">Email Attachments</v-card-title>
        <v-card-text class="pt-0 pb-10">
          Select the file type to attach to order emails sent to your email
          recipients.
        </v-card-text>
      </v-col>
      <v-col class="col-md-7">
        <v-card-text class="pt-3 pb-10">
          <form autocomplete="v-input--selection-controls__inputoff">
            <v-radio-group
              v-model="companyFileType"
              class="field-type fix-radio-align"
            >
              <v-radio label="PDF with Images" value="pdf"></v-radio>
              <div class="caption mt-n2 ml-6 mb-4">
                Attaches a PDF document for each garment to the email. Includes
                photographs of fabrics, styles, and the customer.
              </div>
              <v-radio
                label="Excel Sheet without Images (Standard Format)"
                value="xls"
              ></v-radio>
              <div class="caption mt-n2 ml-6 mb-4">
                Attaches a streamlined Excel sheet for each garment in standard
                format. Does not include any photographs.
              </div>
              <v-radio
                v-if="isCaraciolloEnabled"
                label="Excel Sheet without Images (Caraciollo Format)"
                value="xls-car"
              ></v-radio>
              <div v-if="isCaraciolloEnabled" class="caption mt-n2 ml-6 mb-4">
                Attaches a streamlined Excel sheet for each garment in
                Caraciollo format. Does not include any photographs.
              </div>
              <v-radio label="No Email Attachments" value="none"></v-radio>
              <div class="caption mt-n2 ml-6 mb-4">
                Sends only a confirmation email with no files attached.
              </div>
            </v-radio-group>
            <v-btn depressed @click="saveCompanyFileType" class="mt-4">
              Save
            </v-btn>
          </form>
        </v-card-text>
      </v-col>
    </v-row>
  </v-card>
</template>

<script lang="ts">
  import { mapGetters } from 'vuex';
  import { formInputRules } from '@/utils/utils';
  export default {
    props: {
      manu: {
        type: Object,
        default: () => {},
      },
    },
    data() {
      return {
        companyMail: '',
        companyFileType: 'pdf',
        tempManuf: [],
        rules: formInputRules,
        manufacturers: [],
        manufacturer: null,
        isSaving: false,
        addNewEmail: false,
      };
    },
    async mounted() {
      await this.getEmails();
      await this.getManufacturer();
    },
    computed: {
      ...mapGetters(['storeId']),
      isConnectedToPortal() {
        if (this.manufacturer && this.manufacturer.portal) {
          return true;
        }
        return false;
      },
      isCaraciolloEnabled() {
        if (
          this.manufacturer &&
          this.manufacturer.name &&
          this.manufacturer.name.toLowerCase() == 'caracciolo' &&
          this.manufacturer.id == 199
        ) {
          return true;
        }
        return false;
      },
    },
    methods: {
      async saveCompanyMail() {
        if (this.companyMail && this.storeId && this.companyFileType) {
          try {
            const payload = {
              storeId: this.storeId,
              email: this.companyMail,
              fileType: this.companyFileType,
            };
            const resp = await this.$http.post('/stores/email', payload);
            if (resp.data && resp.data.store) {
              const obj = {
                message: `Response email for ${resp.data.store.name} updated`,
                color: 'success',
              };
              this.$root.openSnackbar(obj);
            }
          } catch (error) {
            const obj = {
              message: `${error.response.statusText}`,
              color: 'error',
            };
            this.$root.openSnackbar(obj);
          }
        } else {
          try {
            const resp = await this.$http.delete(
              `/stores/email/${this.storeId}`
            );
            const obj = {
              message: `${resp.data}`,
              color: 'success',
            };
            this.$root.openSnackbar(obj);
          } catch (error) {
            const obj = {
              message: `${error.response.statusText}`,
              color: 'error',
            };
            this.$root.openSnackbar(obj);
          }
        }
      },
      async saveCompanyFileType() {
        if (this.companyFileType) {
          try {
            const payload = {
              storeId: this.storeId,
              attachFileType: this.companyFileType,
            };
            const resp = await this.$http.put(
              `/manufacturers/attach-file-type/${this.manufacturer.id}`,
              payload
            );
            if (resp.data) {
              const obj = {
                message: `Email attachments type updated`,
                color: 'success',
              };
              this.$root.openSnackbar(obj);
            }
          } catch (error) {
            const obj = {
              message: `${error.response.statusText}`,
              color: 'error',
            };
            this.$root.openSnackbar(obj);
          }
        }
      },
      async getManufacturer() {
        // get all manufacturers
        const vm = this;
        try {
          const resp = await vm.$http.get(
            `/manufacturers/${vm.manu.id}?storeId=${vm.storeId}`
          );
          const el = resp.data;
          this.companyFileType = resp.data.attachFileType || 'pdf';
          const emails = await vm.getAllEmails(el.id);
          el.emails = [];
          el.carbonType = `cc`;
          for (const [i, v] of emails.entries()) {
            if (i === 0) {
              el['fixedMail'] = v.email;
              el['fixedMailId'] = v.id;
              el['isSetByGlobalAdmin'] = v.isPrimary;
              el['carbonType'] = v.carbonType;
            } else {
              el.emails.push({ email: v.email, id: v.id });
            }
          }
          if (el.displayName && el.displayName.length) {
            el.displayName.forEach((ele) => {
              if (ele.storeId === vm.storeId) {
                el['showName'] = ele.displayName ? ele.displayName : null;
              }
            });
          } else {
            el['showName'] = el.name;
          }
          if (!el.showName) {
            el.showName = el.name;
          }
          vm.manufacturer = el;
          // make a copy of manufacturers to check wether user added or modified order emails
          vm.tempManuf = JSON.parse(JSON.stringify(vm.manufacturer));
        } catch (error) {
          const obj = {
            message: `${error}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async getAllEmails(param) {
        try {
          const resp = await this.$http.get(
            `/manufacturers/email/${this.storeId}/${param}`
          );
          return resp.data;
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }
      },
      async getEmails() {
        try {
          const resp = await this.$http.get(`/stores/email/${this.storeId}`);
          if (resp.data[0] && resp.data[0].email) {
            this.companyMail = resp.data[0].email;
          }
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }
      },
      addEmailField() {
        this.manufacturer.emails.push({ id: null, email: '' });
        this.addNewEmail = true;
      },
      async deleteEmailField(data, indexE) {
        this.manufacturer.emails.splice(indexE, 1);
        this.tempManuf.emails.splice(indexE, 1);
        if (data && data.id) {
          await this.$http.delete(
            `/manufacturers/email/${this.storeId}/${data.id}`
          );
        }
      },
      // save Emails
      async saveEmails(bCarbonSave = false) {
        if (this.isSaving) {
          return;
        }
        try {
          this.isSaving = true;
          let addedMail = [];
          // if fixedEmail (primary email) is added
          if (!this.tempManuf.fixedMail && this.manufacturer.fixedMail) {
            addedMail.push({
              id: null,
              email: this.manufacturer.fixedMail,
            });
          }
          if (
            this.manufacturer.fixedMailId &&
            this.tempManuf.fixedMail !== this.manufacturer.fixedMail
          ) {
            addedMail.push({
              id: this.manufacturer.fixedMailId,
              email: this.manufacturer.fixedMail,
            });
          }
          if (
            !this.manufacturer.fixedMail &&
            this.manufacturer.emails[0] &&
            this.manufacturer.emails[0].email
          ) {
            await this.$http.delete(
              `/manufacturers/email/${this.storeId}/${this.manufacturer.emails[0].id}`
            );
          }

          // rest of the mails except fixed mail (primary email)
          if (
            this.manufacturer.emails[0] &&
            this.manufacturer.emails[0].email
          ) {
            this.manufacturer.emails.forEach((el) => {
              const foundMail = this.tempManuf.emails.filter(
                (ele) => ele.email === el.email
              );
              if (!foundMail.length && el.email) {
                addedMail.push(el);
              }
            });
          }
          if (addedMail.length || this.manufacturer.carbonType) {
            const payload2 = {
              manuId: this.manufacturer.id,
              email: addedMail,
              storeId: this.storeId,
              carbonType: this.manufacturer.carbonType,
            };
            await this.$http.put('/manufacturers/email', payload2);
          }
          this.$emit('updateData');
          await this.getManufacturer();

          const obj = {
            message: bCarbonSave
              ? 'Carbon copy updated'
              : 'Order email recipients updated',
            color: 'success',
          };
          this.$root.openSnackbar(obj);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }
        this.isSaving = false;
      },
    },
  };
</script>
<style scoped lang="scss">
  .v-radio::v-deep {
    .v-input--selection-controls__input {
      margin-top: -20px;
    }
  }

  .fix-radio-align ::v-deep .v-input--selection-controls__input {
    margin-top: 0 !important;
  }
</style>
