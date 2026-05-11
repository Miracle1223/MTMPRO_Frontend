<template>
  <v-dialog
    v-model="dialog"
    :activator="activator"
    transition="dialog-bottom-transition"
    scrollable
    fullscreen
  >
    <!--:fullscreen="$vuetify.breakpoint.smAndDown"
      max-width="1240"
 -->
    <v-card v-if="!loading">
      <!-- TOOLBAR -->
      <v-toolbar
        height="46"
        :dense="$vuetify.breakpoint.xs"
        color="grey darken-4"
      >
        <v-toolbar-title class="ml-3 d-none d-sm-flex white--text">
          {{
            garment.form
              ? garment.form.manufacturer.showName
              : garment.lockedData.manufacturerDisplayName
              ? garment.lockedData.manufacturerDisplayName
              : garment.lockedData.manufacturerName
          }}
          <span v-if="garment.form && garment.form.garmentType" class="ml-2">
            {{ garment.form.garmentType.name }}
          </span>
          <span
            v-else-if="garment.form && garment.form.compositeGarmentType"
            class="ml-2"
          >
            {{ garment.form.compositeGarmentType.name }}
          </span>
          <span v-else class="ml-2">
            {{ garment.garmentTypeName }}
          </span>

          <span class="ml-2">{{ garment.garmentNumber }}</span>
        </v-toolbar-title>
        <v-spacer></v-spacer>

        <v-btn
          dark
          depressed
          @click="downloadPDF"
          class="mr-3"
          color="grey--text text--lighten-3"
        >
          <v-icon left size="18">mdi-tray-arrow-down</v-icon>
          Download PDF
        </v-btn>
        <v-btn color="primary" @click="close(), $emit('modalhide')">
          Close
          <v-chip
            v-if="$vuetify.breakpoint.mdAndUp"
            class="keyboard-hint ml-3 white--text"
            x-small
            label
          >
            ESC
          </v-chip>
        </v-btn>
        <!-- modalhide necessary? links to softreset() -->
      </v-toolbar>
      <v-card-text
        ref="scrolldiv"
        class="scrollable custom-scroll"
        tabindex="-1"
        style="outline: none !important; height: -webkit-fill-available"
      >
        <div style="margin: 0 auto; max-width: 1400px">
          <v-row class="pt-6">
            <v-col cols="12" class="col-md-4 col-sm-3 col-xs-12">
              <v-card outlined class="pt-2 pb-4 px-6">
                <v-card-title class="px-0 pb-0">
                  {{
                    garment.order.customer.firstName +
                    ' ' +
                    garment.order.customer.lastName
                  }}
                </v-card-title>
                <v-card-title class="px-0 pb-8" style="font-size: 1rem">
                  Due {{ dayName(ticket.dueDate) }},
                  <date-span :date="ticket.dueDate" />
                  <div class="ml-3">
                    <v-chip v-if="ticket.isRush" small dark color="error" label>
                      RUSH
                    </v-chip>
                  </div>
                </v-card-title>
                <v-list>
                  <v-list-item>
                    <v-list-item-content class="field-name">
                      Created
                    </v-list-item-content>
                    <v-list-item-content class="field-value">
                      <date-span :date="ticket.createdDate" />
                    </v-list-item-content>
                  </v-list-item>

                  <v-list-item>
                    <v-list-item-content class="field-name">
                      Garment
                    </v-list-item-content>
                    <v-list-item-content class="field-value">
                      <div class="d-flex flex-row">
                        {{ garmentType }}
                        <span v-if="garment.garmentNumber" class="ml-1">
                          #{{ garment.garmentNumber }}
                        </span>
                      </div>
                    </v-list-item-content>
                  </v-list-item>

                  <v-list-item class="mt-6">
                    <v-list-item-content class="field-name">
                      Ticket By
                    </v-list-item-content>
                    <v-list-item-content class="field-value">
                      {{
                        ticket.storeUserFirstName +
                        ' ' +
                        ticket.storeUserLastName
                      }}
                    </v-list-item-content>
                  </v-list-item>
                  <v-list-item>
                    <v-list-item-content class="field-name">
                      Original Fitting
                    </v-list-item-content>
                    <v-list-item-content class="field-value">
                      {{
                        garment.order.storeUserFirstName +
                        ' ' +
                        garment.order.storeUserLastName
                      }}
                    </v-list-item-content>
                  </v-list-item>
                  <v-list-item class="mt-8" v-if="ticket.note">
                    <v-list-item-content class="field-name">
                      Notes
                    </v-list-item-content>
                    <v-list-item-content
                      class="field-value"
                      v-html="ticket.note"
                    ></v-list-item-content>
                  </v-list-item>
                </v-list>
              </v-card>
            </v-col>

            <v-col cols="12" class="col-md-8 col-sm-8 col-xs-12 pl-8">
              <v-card outlined class="px-6 pt-2 pb-6">
                <div
                  class="mt-4"
                  v-for="(garmentType, index) in garmentTypes"
                  :key="index"
                >
                  <v-card-title class="pa-0 pb-3">
                    {{ garmentType }}
                  </v-card-title>
                  <span v-if="getFields(garmentType).length == 0">
                    No Alterations
                  </span>
                  <div v-else>
                    <v-list>
                      <v-list-item
                        v-for="(alt, i) in getFields(garmentType)"
                        :key="i"
                      >
                        <v-list-item-content>
                          {{ alt.action }}
                        </v-list-item-content>
                        <v-list-item-content>
                          {{ alt.listField.name }}
                        </v-list-item-content>
                        <v-list-item-content>
                          {{ alt.amount }}
                        </v-list-item-content>
                        <v-list-item-content>
                          {{ alt.note }}
                        </v-list-item-content>
                      </v-list-item>
                    </v-list>
                  </div>
                </div>
              </v-card>
            </v-col>
          </v-row>
          <v-row class="mt-5">
            <div class="print-container w-100">
              <v-col class="col-md-6 col-sm-6 col-xs-12 print-item">
                <div
                  v-if="ticket.img1"
                  class="photo-container d-flex justify-center align-center"
                >
                  <img
                    :class="{ rotate: rotate1 }"
                    :src="ticket.img1"
                    class="photo img-optimize"
                  />
                </div>
              </v-col>
              <v-col class="col-md-6 col-sm-6 col-xs-12 print-item">
                <div
                  v-if="ticket.img2"
                  class="photo-container d-flex justify-center align-center"
                >
                  <img
                    :class="{ rotate: rotate2 }"
                    :src="ticket.img2"
                    class="photo img-optimize"
                  />
                </div>
              </v-col>
              <v-col class="col-md-6 col-sm-6 col-xs-12 print-item">
                <div
                  v-if="ticket.img3"
                  class="photo-container d-flex justify-center align-center"
                >
                  <img
                    :class="{ rotate: rotate3 }"
                    :src="ticket.img3"
                    class="photo img-optimize"
                  />
                </div>
              </v-col>
            </div>
          </v-row>
        </div>
      </v-card-text>
      <DownloadPdfSnack ref="downloadPdfSnack" :timeout="10 * 7000" />
    </v-card>
  </v-dialog>
</template>

<script>
import { getErrorMessage } from '@/utils/utils';
  import _ from 'lodash';
  import DownloadPdfSnack from '@/components/store/DownloadPdfSnack';
  import { filters } from '@/utils/filters';

  export default {
    name: 'ReviewAndLock',
    props: {
      activator: String,
    },
    components: {
      DownloadPdfSnack,
    },
    data() {
      return {
        loading: true,
        finishedRendering: false,
        ticket: null,
        garment: null,
        garmentTypes: [],
        rotate1: false,
        rotate2: false,
        rotate3: false,
        dialog: false,
      };
    },
    filters,
    computed: {
      garmentType() {
        if (!this.garment) {
          return '';
        }
        return this.garment.form.compositeGarmentType
          ? this.garment.form.compositeGarmentType.name
          : this.garment.form.garmentType.name;
      },
    },
    methods: {
      dayName(dateStr) {
        if (!dateStr) {
          return '';
        }
        const [month, day, year] = dateStr.split('/');
        const date = new Date(
          parseInt(year),
          parseInt(month) - 1,
          parseInt(day)
        );
        const longName = date.toLocaleString('en-us', {
          weekday: 'long',
        });
        return longName;
      },
      async open(ticket) {
        this.dialog = true;
        this.loading = true;
        this.ticket = _.cloneDeep(ticket);
        this.garment = this.ticket.garmentObj;
        this.ticket.createdDate = new Date(this.ticket.createdDate);
        this.addGarmentTypes();
        await this.updateImageUrls();
        await this.fetchTicketData(
          this.garment.order.storeUserId,
          this.ticket.createdUser
        );
        this.$nextTick(() => {
          this.loading = false;
        });
      },
      async fetchTicketData(orderUser, ticketUser) {
        const vm = this;
        vm.loading = true;
        try {
          const resp = await vm.$http.get(
            `/garment/get-ticket-user-info/${orderUser}/${ticketUser}`
          );
          if (!resp.data) {
            return;
          }
          const { orderUserInfo, ticketUserInfo } = resp.data;
          for (const key in orderUserInfo) {
            this.garment.order[key] = orderUserInfo[key];
          }
          for (const key in ticketUserInfo) {
            this.ticket[key] = ticketUserInfo[key];
          }
        } catch (error) {
          // const obj = {
          //   message: getErrorMessage(error),
          //   color: "error",
          // };
          // vm.$root.openSnackbar(obj);
          console.error(error);
        } finally {
          this.$forceUpdate();
          vm.loading = false;
          vm.$nextTick(() => {
            vm.finishedRendering = true;
          });
        }
      },
      addGarmentTypes() {
        this.ticket.fields.forEach((field) => {
          let garmentType = field.listField.list.garmentType.name;
          if (this.garmentTypes.indexOf(garmentType) == -1) {
            this.garmentTypes.push(garmentType);
          }
        });
      },
      getFields(garmentType) {
        return this.ticket.fields.filter((field) => {
          return field.listField.list.garmentType.name == garmentType;
        });
      },
      async updateImageUrls() {
        this.ticket.img1 = this.UpdateURL(this.ticket.img1);
        this.ticket.img2 = this.UpdateURL(this.ticket.img2);
        this.ticket.img3 = this.UpdateURL(this.ticket.img3);
        this.rotate1 = await this.fitAltImage(this.ticket.img1);
        this.rotate2 = await this.fitAltImage(this.ticket.img2);
        this.rotate3 = await this.fitAltImage(this.ticket.img3);
      },
      async fitAltImage(imgSrc) {
        if (imgSrc) {
          let img = await this.getImageMeta(imgSrc);
          let imgWidth = img.width;
          let imgHeight = img.height;
          const aspectRatio = imgWidth / imgHeight;

          return aspectRatio < 1;
        }
        return false;
      },
      getImageMeta(url) {
        if (url) {
          return new Promise((resolve, reject) => {
            let img = new Image();
            img.onload = () => resolve(img);
            img.onerror = () => reject();
            img.src = url;
          });
        }
      },
      UpdateURL(url) {
        if (!url) {
          return '';
        }
        const dynamicWidth = 'w_500,q_70,f_auto,e_auto_color,e_sharpen/';
        const position = url.indexOf('upload/') + 7;
        const output = [
          url.slice(0, position),
          dynamicWidth,
          url.slice(position),
        ].join('');
        return output;
      },
      downloadPDF() {
        this.$emit('download', this.ticket);
      },
      close() {
        this.dialog = false;
      },
    },
  };
</script>
<style lang="scss" scoped src="../../../scss/pdfgen.scss"></style>
<style lang="scss" scoped>
  .v-list-item::v-deep {
    .field-name {
      max-width: 140px;
    }
  }
  .print-item {
    display: inline-block !important;
    vertical-align: top;
    page-break-inside: avoid;
    break-inside: avoid;
  }
</style>
