<template>
  <!--CONTAINER -->

  <div
    style="
      width: 100% !important;

      max-width: none !important;

      padding: 0px !important;
    "
    class="pdfgen"
    v-if="!loading"
    :id="finishedRendering ? 'pdf-gen-container' : null"
  >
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
            {{ ticket.dueDate | normalDate1 }}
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
                {{ ticket.storeUserFirstName + ' ' + ticket.storeUserLastName }}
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
            <v-card-title class="pa-0 pb-3">{{ garmentType }}</v-card-title>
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
</template>

<script>
import { getErrorMessage } from '@/utils/utils';
  import { filters } from '@/utils/filters';
  import _ from 'lodash';

  export default {
    components: {},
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
    created() {
      this.fetchTicketData();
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
      async fetchTicketData() {
        const vm = this;
        vm.loading = true;
        try {
          const resp = await vm.$http.get(
            `/garment/get-pdf-data-ticket?token=${this.$route.query.token}`
          );
          if (!resp.data) {
            return;
          }
          const { ticket, garment } = resp.data;

          ticket.createdDate = new Date(ticket.createdDate);
          vm.ticket = ticket;
          vm.garment = garment;
          vm.addGarmentTypes();
          await vm.updateImageUrls();
        } catch (error) {
          // const obj = {
          //   message: getErrorMessage(error),
          //   color: "error",
          // };
          // vm.$root.openSnackbar(obj);
          console.log(error);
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
        const dynamicWidth = 'w_500,q_70,f_auto,e_auto_color,e_sharpen/';
        const position = url.indexOf('upload/') + 7;
        const output = [
          url.slice(0, position),
          dynamicWidth,
          url.slice(position),
        ].join('');
        return output;
      },
    },
  };
</script>

<style lang="scss" scoped src="../scss/pdfgen.scss"></style>
<style scoped lang="scss">
  @import url('https://fonts.googleapis.com/css2?family=Lato:wght@300;400;700;900&display=swap');
  html {
    height: 100% !important;
  }

  body {
    height: auto !important;
    background: white !important;
    color-adjust: exact !important;
    -webkit-print-color-adjust: exact !important;
  }

  .pdfgen * {
    font-family: 'Lato', sans-serif, 'Noto Sans', 'Noto Sans JP', 'Noto Sans SC',
      'Noto Sans TC' !important;
  }

  .v-list::v-deep {
    background: transparent;
    .v-list-item {
      break-inside: avoid;
    }
  }

  .print-container {
    display: table !important;
    background: white !important;
    color-adjust: exact !important;
    -webkit-print-color-adjust: exact !important;
  }

  .print-item {
    display: inline-block !important;
    vertical-align: top;
    page-break-inside: avoid;
    break-inside: avoid;
  }
</style>
