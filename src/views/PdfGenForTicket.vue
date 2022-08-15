<template>
  <!--CONTAINER -->

  <v-container
    style="
      width: 100% !important;

      max-width: none !important;

      padding: 0px !important;
    "
    class="pdfgen"
    v-if="!loading"
    :id="finishedRendering ? 'pdf-gen-container' : null"
  >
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
          {{ garment.expected_by | twoformatyear }}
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
          {{ ticket.storeUserFirstName + " " + ticket.storeUserLastName }}
        </span>
      </div>
      <div class="mt-1">
        <span class="font-weight-bold label">Original Fitting By:</span>&nbsp;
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
        <span v-if="getFields(garmentType).length == 0">No Alterations</span>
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
  </v-container>
</template>

<script>
import { filters } from "@/utils/utils";
import _ from "lodash";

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
        return "";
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
        vm.updateImageUrls();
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
      const dynamicWidth = "w_500,q_70,f_auto,e_auto_color,e_sharpen/";
      const position = url.indexOf("upload/") + 7;
      const output = [
        url.slice(0, position),
        dynamicWidth,
        url.slice(position),
      ].join("");
      return output;
    },
  },
};
</script>

<style lang="scss" scoped src="../scss/pdfgen.scss"></style>
<style scoped lang="scss">
@import url("https://fonts.googleapis.com/css2?family=Lato:wght@300;400;700;900&display=swap");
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
  font-family: "Lato", sans-serif !important;
}

.v-list::v-deep {
  background: transparent;
}

.container:not(.with-help-bar) {
  padding-top: 0 !important;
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

.v-list-item {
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
