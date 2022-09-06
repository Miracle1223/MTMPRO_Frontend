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
    <v-card class="grey darken-4" v-if="!loading">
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
            >ESC
          </v-chip>
        </v-btn>
        <!-- modalhide necessary? links to softreset() -->
      </v-toolbar>
      <v-card-text
        ref="scrolldiv"
        class="scrollable custom-scroll pa-0"
        tabindex="-1"
        style="outline: none !important"
      >
        <v-container fluid class="pt-3 pb-9" style="max-width: 1400px">
          <v-card outlined class="pa-9">
            <h2>Alteration Ticket</h2>
            <div class="ticket-content">
              <div class="mt-5">
                <span class="font-weight-bold label">Customer:</span>&nbsp;
                <span class="value">
                  {{
                    garment.order.customer.firstName +
                    " " +
                    garment.order.customer.lastName
                  }}
                </span>
              </div>
              <div class="mt-1">
                <span class="font-weight-bold label">Garment:</span>&nbsp;
                <span class="value">
                  {{ garmentType }} &nbsp;
                  {{ garment.garmentNumber }}
                </span>
              </div>
              <div class="mt-4">
                <span class="font-weight-bold label">Date:</span>&nbsp;
                <span class="value">
                  {{ ticket.createdDate | twoformatyear1 }}
                </span>
              </div>
              <div class="mt-1">
                <span class="font-weight-bold label">Due:</span>&nbsp;
                <span class="value">
                  {{ garment.expectedBy | twoformatyear1 }}
                </span>
              </div>
              <div class="mt-1">
                <span class="font-weight-bold label">Rush:</span>&nbsp;
                <span class="value">
                  {{ garment.priority == "rush" ? "Yes" : "No" }}
                </span>
              </div>
              <div class="mt-4">
                <span class="font-weight-bold label">Ticket By:</span>&nbsp;
                <span class="value">
                  {{
                    ticket.storeUserFirstName + " " + ticket.storeUserLastName
                  }}
                </span>
              </div>
              <div class="mt-1">
                <span class="font-weight-bold label">Original Fitting By:</span>
                &nbsp;
                <span class="value">
                  {{
                    garment.order.storeUserFirstName +
                    " " +
                    garment.order.storeUserLastName
                  }}
                </span>
              </div>
              <div class="mt-1">
                <span class="font-weight-bold label">Notes:</span>&nbsp;
                <span class="value" v-html="ticket.note"></span>
              </div>
              <div
                class="mt-4"
                v-for="(garmentType, index) in garmentTypes"
                :key="index"
              >
                <div class="label">{{ garmentType }}</div>
                <span v-if="getFields(garmentType).length == 0">
                  No Alterations
                </span>
                <div v-else>
                  <table class="alt-table">
                    <tr v-for="(alt, i) in getFields(garmentType)" :key="i">
                      <td>{{ alt.action }}</td>
                      <td>{{ alt.listField.name }}</td>
                      <td>{{ alt.amount }}</td>
                      <td>{{ alt.note }}</td>
                    </tr>
                  </table>
                </div>
              </div>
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
                        class="photo img-optimize fabric pdffabric"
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
                        class="photo img-optimize fabric pdffabric"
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
                        class="photo img-optimize fabric pdffabric"
                      />
                    </div>
                  </v-col>
                </div>
              </v-row>
            </div>
          </v-card>
        </v-container>
      </v-card-text>
      <DownloadPdfSnack ref="downloadPdfSnack" :timeout="10 * 7000" />
    </v-card>
  </v-dialog>
</template>

<script>
import _ from "lodash";
import DownloadPdfSnack from "@/components/store/DownloadPdfSnack";
import { filters } from "@/utils/utils";

export default {
  name: "ReviewAndLock",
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
        return "";
      }
      return this.garment.form.compositeGarmentType
        ? this.garment.form.compositeGarmentType.name
        : this.garment.form.garmentType.name;
    },
  },
  methods: {
    async open(ticket) {
      this.dialog = true;
      this.loading = true;
      this.ticket = _.cloneDeep(ticket);
      this.garment = this.ticket.garmentObj;
      this.ticket.createdDate = new Date(this.ticket.createdDate);
      this.addGarmentTypes();
      this.updateImageUrls();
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
        //   message: `${error.response.statusText}`,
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
    updateImageUrls() {
      this.ticket.img1 = this.UpdateURL(this.ticket.img1);
      this.ticket.img2 = this.UpdateURL(this.ticket.img2);
      this.ticket.img3 = this.UpdateURL(this.ticket.img3);
    },
    async fitFabricImage(imgSrc) {
      if (imgSrc) {
        let img = await this.getFabricMeta(imgSrc);
        let imgWidth = img.width;
        let imgHeight = img.height;
        const aspectRatio = imgWidth / imgHeight;
        if (aspectRatio < 1) {
          this.fabricRotate = true;
        } else {
          this.fabricRotate = false;
        }
      }
    },
    getFabricMeta(url) {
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
        return "";
      }
      const dynamicWidth = "w_500,q_70,f_auto,e_auto_color,e_sharpen/";
      const position = url.indexOf("upload/") + 7;
      const output = [
        url.slice(0, position),
        dynamicWidth,
        url.slice(position),
      ].join("");
      return output;
    },
    downloadPDF() {
      this.$emit("download", this.ticket);
    },
    close() {
      this.dialog = false;
    },
  },
};
</script>
<style lang="scss" scoped src="../../../scss/pdfgen.scss"></style>
<style lang="scss" scoped>
.print-item {
  display: inline-block !important;
  vertical-align: top;
  page-break-inside: avoid;
  break-inside: avoid;
}

.ticket-content {
  font-size: 20px;
}

.ticket-content .alt-table {
  width: 100%;
  font-size: 16px;
  border-collapse: collapse;

  td {
    width: 25%;
    border: 1px solid black;
    padding-left: 5px;
  }
}
</style>
