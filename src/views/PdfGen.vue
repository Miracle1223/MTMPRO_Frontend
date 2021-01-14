<template>
  <div class="phil">
    <!-- RAHUL TODO: RENDER THE GARMENT IN DESIRED PDF FORMAT -->
    <div class="container" id="printMe">
      TEST TEST TEST
      <div class="px-3 mb-3 v-card v-sheet v-sheet--outlined theme--light">
        <div class="row">
          <div class="col">
            <div class="v-card__title text-h4 pl-7">
              <span> {{ garmentName }} </span
              ><!---->
            </div>
            <div
              class="v-card__subtitle mt-n2 pl-7 text-h5 grey--text font-weight-regular"
            >
              <span v-if="!loading">
                {{ garment.form.manufacturer.name }}
              </span>
            </div>
          </div>
          <div class="col">
            <div role="list" class="v-list v-sheet theme--light">
              <div
                tabindex="-1"
                role="listitem"
                class="mx-4 px-3 d-block v-list-item theme--light"
              >
                <div class="d-flex">
                  <div
                    class="v-list-item__content text-capitalize text-h6 grey--text text--darken-3"
                  >
                    <div class="v-list-item__title">Store</div>
                  </div>
                  <div
                    class="v-list-item__content form-value text-capitalize grey--text text--darken-3"
                  >
                    <div class="v-list-item__title">
                      <span v-if="!loading"> {{ store.name }} </span>
                    </div>
                  </div>
                  <div class="v-list-item__action"></div>
                </div>
              </div>
              <div
                tabindex="-1"
                role="listitem"
                class="mx-4 px-3 d-block v-list-item theme--light"
              >
                <div class="d-flex">
                  <div
                    class="v-list-item__content text-capitalize text-h6 grey--text text--darken-3"
                  >
                    <div class="v-list-item__title">Sales Rep</div>
                  </div>
                  <div
                    class="v-list-item__content form-value text-capitalize grey--text text--darken-3"
                  >
                    <div class="v-list-item__title">
                      <span v-if="!loading">
                        {{ garment.order.storeUserFirstName }}
                        {{ garment.order.storeUserLastName }}
                      </span>
                    </div>
                  </div>
                  <div class="v-list-item__action"></div>
                </div>
              </div>
              <div
                tabindex="-1"
                role="listitem"
                class="mx-4 px-3 d-block v-list-item theme--light"
              >
                <div class="d-flex">
                  <div
                    class="v-list-item__content text-capitalize text-h6 grey--text text--darken-3"
                  >
                    <div class="v-list-item__title">Customer</div>
                  </div>
                  <div
                    class="v-list-item__content form-value text-capitalize grey--text text--darken-3"
                  >
                    <div class="v-list-item__title">
                      <span v-if="!loading">
                        {{ customer.firstName }} {{ customer.lastName }}
                      </span>
                    </div>
                  </div>
                  <div class="v-list-item__action"></div>
                </div>
              </div>
              <div>
                <div class="row">
                  <div class="py-0 col">
                    <div
                      tabindex="-1"
                      role="listitem"
                      class="d-block px-3 mx-4 v-list-item theme--light"
                      v-for="(bdt, index) in bookend_design_top"
                      :key="index"
                    >
                      <div class="d-flex">
                        <div
                          class="v-list-item__content text-capitalize text-h6 grey--text text--darken-3"
                        >
                          <div class="v-list-item__title">{{ bdt.name }}</div>
                        </div>
                        <div
                          class="v-list-item__content form-value text-capitalize grey--text text--darken-3"
                        >
                          <div class="v-list-item__title">
                            <span> {{ bdt.value }} </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div class="row justify-center">
                  <div role="dialog" class="v-dialog__container"><!----></div>
                  <div class="v-overlay theme--dark" style="z-index: 5;">
                    <div
                      class="v-overlay__scrim"
                      style="opacity: 0; background-color: rgb(33, 33, 33); border-color: rgb(33, 33, 33);"
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="px-3 py-5 mb-3 v-card v-sheet v-sheet--outlined theme--light">
        <div class="v-card__title text-h5 pl-7">Garment Details</div>
        <div class="row">
          <div class="col-6 col">
            <div class="pl-7 form-subheading">Fabric Info</div>
            <div role="list" class="v-list v-sheet theme--light">
              <div>
                <div class="row">
                  <div class="py-0 col">
                    <div
                      tabindex="-1"
                      role="listitem"
                      class="d-block px-3 mx-4 v-list-item theme--light"
                      v-for="(f, index) in bookend_design_top_garment_details"
                      :key="index"
                    >
                      <div class="d-flex">
                        <div
                          class="v-list-item__content text-capitalize text-h6 grey--text text--darken-3"
                        >
                          <div class="v-list-item__title">{{ f.name }}</div>
                        </div>
                        <div
                          class="v-list-item__content form-value text-capitalize grey--text text--darken-3"
                        >
                          <div class="v-list-item__title">
                            <span> {{ f.value }} </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div class="row justify-center">
                  <div role="dialog" class="v-dialog__container"><!----></div>
                  <div class="v-overlay theme--dark" style="z-index: 5;">
                    <div
                      class="v-overlay__scrim"
                      style="opacity: 0; background-color: rgb(33, 33, 33); border-color: rgb(33, 33, 33);"
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="pr-7 col-6 col">
            <div
              width="100%"
              class="photo elevation-3"
              :style="{ backgroundImage: `url(${fabricImage})` }"
              style="height: 290px; background-size: cover; background-position: center center;"
            ></div>
          </div>
        </div>
        <div class="row px-3" v-if="!loading && garment.form.garmentType">
          <div class="row d-block" id="testMe">
            <div class="col">
              <div class="pl-7 form-subheading">{{ garmentName }}</div>
              <div role="list" class="v-list v-sheet theme--light">
                <div class="container d-flex">
                  <div
                    class="col pl-0"
                    v-for="(cf, key) in designColumns"
                    :key="key"
                  >
                    <div class="py-0" v-for="(item, index) in cf" :key="index">
                      <div
                        tabindex="-1"
                        role="listitem"
                        class="d-block px-3 v-list-item theme--light"
                      >
                        <div class="d-flex">
                          <div
                            class="v-list-item__content text-h6 grey--text text--darken-3"
                          >
                            <div class="v-list-item__title">
                              {{ item.name }}
                            </div>
                          </div>
                          <div
                            class="v-list-item__content form-value text-capitalize grey--text text--darken-3"
                          >
                            <div
                              class="v-list-item__title"
                              v-html="item.value"
                            ></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div class="row justify-center">
              <div role="dialog" class="v-dialog__container"><!----></div>
              <div class="v-overlay theme--dark" style="z-index: 5;">
                <div
                  class="v-overlay__scrim"
                  style="opacity: 0; background-color: rgb(33, 33, 33); border-color: rgb(33, 33, 33);"
                ></div>
              </div>
            </div>
          </div>
          <!---->
        </div>
        <div class="mt-2" v-if="!loading && garment.form.compositeGarmentType">
          <div
            class="row px-3"
            v-for="(garmentType, i) in designColumnsComposite"
            :key="i"
          >
            <div class="row d-block" id="testMe">
              <div class="col">
                <div class="pl-7 form-subheading">{{ garmentType.gType }}</div>
                <div role="list" class="v-list v-sheet theme--light">
                  <div class="container d-flex">
                    <div
                      class="col pl-0"
                      v-for="(cf, key) in garmentType.childField"
                      :key="key"
                    >
                      <div
                        class="py-0"
                        v-for="(item, index) in cf"
                        :key="index"
                      >
                        <div
                          tabindex="-1"
                          role="listitem"
                          class="d-block px-3 v-list-item theme--light"
                        >
                          <div class="d-flex">
                            <div
                              class="v-list-item__content text-h6 grey--text text--darken-3"
                            >
                              <div class="v-list-item__title">
                                {{ item.name }}
                              </div>
                            </div>
                            <div
                              class="v-list-item__content form-value text-capitalize grey--text text--darken-3"
                            >
                              <div
                                class="v-list-item__title"
                                v-html="item.value"
                              ></div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div class="row justify-center">
                <div role="dialog" class="v-dialog__container"><!----></div>
                <div class="v-overlay theme--dark" style="z-index: 5;">
                  <div
                    class="v-overlay__scrim"
                    style="opacity: 0; background-color: rgb(33, 33, 33); border-color: rgb(33, 33, 33);"
                  ></div>
                </div>
              </div>
            </div>
            <!---->
          </div>
        </div>
      </div>
      <div style="break-before: page;"></div>
      <div class="px-3 py-5 mb-8 v-card v-sheet v-sheet--outlined theme--light">
        <div class="row">
          <div class="px-5 col">
            <div class="pl-4 pt-2 text-h5">Garment Photos</div>
            <div role="list" class="v-list v-sheet theme--light">
              <div class="row no-gutters">
                <div
                  class="px-2 col col-6"
                  v-for="(n, index) in backBookendDesign"
                  :key="index"
                >
                  <img
                    width="100%"
                    height="350px"
                    :src="n.value"
                    :class="{ rotate: fitImage(n.value) }"
                    class="photo elevation-3"
                    style="object-fit: contain;"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div style="break-before: page;"></div>
      <div class="px-3 py-5 mb-8 v-card v-sheet v-sheet--outlined theme--light">
        <div class="v-card__title text-h5 pl-7">Measurements</div>
        <div class="row">
          <div class="col col-6">
            <div class="pl-7 form-subheading">Customer Info</div>
            <div role="list" class="v-list v-sheet theme--light">
              <div class="">
                <div class="row">
                  <div class="py-0 col">
                    <div
                      tabindex="-1"
                      role="listitem"
                      class="d-block px-3 mx-4 v-list-item theme--light"
                      v-for="(i, index) in bookend_measurement_top"
                      :key="index"
                    >
                      <div class="d-flex">
                        <div
                          class="v-list-item__content text-capitalize text-h6 grey--text text--darken-3"
                        >
                          <div class="v-list-item__title">{{ i.name }}</div>
                        </div>
                        <div
                          class="v-list-item__content form-value text-capitalize grey--text text--darken-3"
                        >
                          <div class="v-list-item__title">
                            <span>{{ i.value }}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div class="row justify-center">
                  <div role="dialog" class="v-dialog__container"><!----></div>
                  <div class="v-overlay theme--dark" style="z-index: 5;">
                    <div
                      class="v-overlay__scrim"
                      style="opacity: 0; background-color: rgb(33, 33, 33); border-color: rgb(33, 33, 33);"
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="row d-block" v-if="!loading && garment.form.garmentType">
          <div class="col">
            <div class="pl-7 form-subheading">{{ garmentName }}</div>
            <div role="list" class="v-list v-sheet theme--light">
              <div class="container d-flex">
                <div
                  class="col pl-0"
                  v-for="(cf, key) in measurementColumns"
                  :key="key"
                >
                  <div class="py-0" v-for="(item, index) in cf" :key="index">
                    <div
                      tabindex="-1"
                      role="listitem"
                      class="d-block px-3 v-list-item theme--light"
                    >
                      <div class="d-flex">
                        <div
                          class="v-list-item__content text-h6 grey--text text--darken-3"
                        >
                          <div class="v-list-item__title">{{ item.name }}</div>
                        </div>
                        <div
                          class="v-list-item__content form-value text-capitalize grey--text text--darken-3"
                        >
                          <div class="v-list-item__title">
                            {{ item | isSelectedBeforeLock }}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="row justify-center">
            <div role="dialog" class="v-dialog__container"><!----></div>
            <div class="v-overlay theme--dark" style="z-index: 5;">
              <div
                class="v-overlay__scrim"
                style="opacity: 0; background-color: rgb(33, 33, 33); border-color: rgb(33, 33, 33);"
              ></div>
            </div>
          </div>
        </div>
        <div class="mt-2" v-if="!loading && garment.form.compositeGarmentType">
          <div
            class="row d-block"
            v-for="(garmentType, i) in measurementColumnsComposite"
            :key="i"
          >
            <div class="col">
              <div class="pl-7 form-subheading">{{ garmentType.gType }}</div>
              <div role="list" class="v-list v-sheet theme--light">
                <div class="container d-flex">
                  <div
                    class="col pl-0"
                    v-for="(cf, key) in garmentType.childField"
                    :key="key"
                  >
                    <div class="py-0" v-for="(item, index) in cf" :key="index">
                      <div
                        tabindex="-1"
                        role="listitem"
                        class="d-block px-3 v-list-item theme--light"
                      >
                        <div class="d-flex">
                          <div
                            class="v-list-item__content text-h6 grey--text text--darken-3"
                          >
                            <div class="v-list-item__title">
                              {{ item.name }}
                            </div>
                          </div>
                          <div
                            class="v-list-item__content form-value text-capitalize grey--text text--darken-3"
                          >
                            <div class="v-list-item__title" v-html="item.value">
                              {{ item | isSelectedBeforeLock }}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div class="row justify-center">
              <div role="dialog" class="v-dialog__container"><!----></div>
              <div class="v-overlay theme--dark" style="z-index: 5;">
                <div
                  class="v-overlay__scrim"
                  style="opacity: 0; background-color: rgb(33, 33, 33); border-color: rgb(33, 33, 33);"
                ></div>
              </div>
            </div>
          </div>
        </div>
        <!---->
      </div>
      <div style="break-before: page;"></div>
      <div class="px-3 py-5 mb-8 v-card v-sheet v-sheet--outlined theme--light">
        <div class="row">
          <div class="px-5 col">
            <div class="pl-4 pt-2 text-h5">Customer Photos</div>
            <div role="list" class="v-list v-sheet theme--light">
              <div class="row no-gutters">
                <div
                  class="px-2 col col-6"
                  v-for="(n, index) in bookend_measurement_bottom"
                  :key="index"
                >
                  <img
                    width="100%"
                    height="350px"
                    :src="n.value"
                    :class="{ rotate: fitImage(n.value) }"
                    class="photo elevation-3"
                    style="object-fit: contain;"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { filters } from "@/utils/utils";
export default {
  components: {},
  data() {
    return {
      garment: {},
      customer: {},
      store: {},
      lockedData: [],
      loading: false,
      cols: 2
    };
  },
  created() {
    this.fetchGarmentCards();
  },
  filters,
  computed: {
    garmentName() {
      if (this.garment && Object.keys(this.garment).length) {
        if (this.garment.form.compositeGarmentType) {
          return this.garment.form.compositeGarmentType.name;
        } else {
          return this.garment.form.garmentType.name;
        }
      } else {
        return "EMPTY garmentName";
      }
    },
    bookend_design_top() {
      if (this.lockedData && this.lockedData.length) {
        const allowed = ["garment number", "priority", "expected by"];
        const BDT = this.lockedData.filter(el => allowed.includes(el.name));
        return BDT;
      } else {
        return [];
      }
    },
    fabricImage() {
      if (this.lockedData && this.lockedData.length) {
        const BDT = this.lockedData.filter(el => el.name === "fabric image");
        return BDT[0].value;
      } else {
        return "http://res.cloudinary.com/mtmpro/image/upload/v1607100960/69c64863-1571-4466-9622-6f09cf802528.jpg";
      }
    },
    bookend_design_top_garment_details() {
      if (this.lockedData && this.lockedData.length) {
        const allowed = [
          "garment number",
          "priority",
          "expected by",
          "fabric image"
        ];
        const BDT = this.lockedData.filter(
          el => !allowed.includes(el.name) && el.type === "BOOKEND_DESIGN_TOP"
        );
        return BDT;
      } else {
        return [];
      }
    },
    designColumns() {
      if (
        this.lockedData &&
        this.lockedData.length &&
        this.garment.form.garmentType
      ) {
        const UDT = this.lockedData.filter(el => el.type === "DESIGN_OPTION");
        let columns = [];
        let mid = Math.ceil(UDT.length / this.cols);
        for (let col = 0; col < this.cols; col++) {
          columns.push(UDT.slice(col * mid, col * mid + mid));
        }
        return columns;
      } else {
        return [];
      }
    },
    designColumnsComposite() {
      if (
        this.lockedData &&
        this.lockedData.length &&
        this.garment.form.compositeGarmentType
      ) {
        let garmentType = [];
        this.garment.form.compositeGarmentType.garmentTypeData.forEach(el => {
          garmentType.push({ gType: el.name });
        });
        const UDT = this.lockedData.filter(el => el.type === "DESIGN_OPTION");
        garmentType.forEach(ele => {
          ele["childField"] = [];
          UDT.forEach(el => {
            if (el.parentGarmentType.name === ele.gType) {
              ele.childField.push(el);
            }
          });
        });
        garmentType.forEach(el => {
          let columns = [];
          let mid = Math.ceil(el.childField.length / this.cols);
          for (let col = 0; col < this.cols; col++) {
            columns.push(el.childField.slice(col * mid, col * mid + mid));
          }
          el.childField = columns;
        });
        return garmentType;
      } else {
        return [];
      }
    },
    backBookendDesign() {
      if (this.lockedData && this.lockedData.length) {
        const BDB = this.lockedData.filter(
          el => el.type === "BOOKEND_DESIGN_BOTTOM" && el.value
        );
        return BDB;
      } else {
        return [];
      }
    },
    bookend_measurement_top() {
      if (this.lockedData && this.lockedData.length) {
        const allowed = ["Height", "Weight", "Shoe Size"];
        const BMT = this.lockedData.filter(el => allowed.includes(el.name));
        return BMT;
      } else {
        return [];
      }
    },
    measurementColumns() {
      if (this.lockedData && this.lockedData.length) {
        const allowed = ["Height", "Weight", "Shoe Size"];
        const UMT = this.lockedData.filter(
          el =>
            el.type === "MEASUREMENT" &&
            !allowed.includes(el.name) &&
            el.inputType !== "IMAGE"
        );
        let columns = [];
        let mid = Math.ceil(UMT.length / this.cols);
        for (let col = 0; col < this.cols; col++) {
          columns.push(UMT.slice(col * mid, col * mid + mid));
        }
        return columns;
      } else {
        return [];
      }
    },
    measurementColumnsComposite() {
      if (
        this.lockedData &&
        this.lockedData.length &&
        this.garment.form.compositeGarmentType
      ) {
        const allowed = ["Height", "Weight", "Shoe Size"];
        const UMT = this.lockedData.filter(
          el =>
            el.type === "MEASUREMENT" &&
            !allowed.includes(el.name) &&
            el.inputType !== "IMAGE"
        );
        let garmentType = [];
        this.garment.form.compositeGarmentType.garmentTypeData.forEach(el => {
          garmentType.push({ gType: el.name });
        });
        garmentType.forEach(ele => {
          ele["childField"] = [];
          UMT.forEach(el => {
            if (el.parentGarmentType.name === ele.gType) {
              ele.childField.push(el);
            }
          });
        });
        garmentType.forEach(el => {
          let columns = [];
          let mid = Math.ceil(el.childField.length / this.cols);
          for (let col = 0; col < this.cols; col++) {
            columns.push(el.childField.slice(col * mid, col * mid + mid));
          }
          el.childField = columns;
        });
        return garmentType;
      } else {
        return [];
      }
    },
    bookend_measurement_bottom() {
      if (this.lockedData && this.lockedData.length) {
        const BMB = this.lockedData.filter(
          el =>
            el.type === "MEASUREMENT" && el.inputType === "IMAGE" && el.value
        );
        return BMB;
      } else {
        return [];
      }
    }
  },
  methods: {
    async fetchGarmentCards() {
      const vm = this;
      vm.loading = true;
      try {
        const resp = await vm.$http.get(
          `/garment/get-pdf-data?token=${this.$route.query.token}`
        );
        // RAHUL TODO
        // USE THE DATA TO RENDER THE ORDER FORM CORRECTLY
        this.garment = resp.data.garment;
        this.customer = resp.data.customer;
        this.store = resp.data.store;
        this.lockedData = resp.data.lockedData;
      } catch (error) {
        const obj = {
          message: `${error.response.status}: ${error.response.statusText}`,
          color: "error"
        };
        // vm.$root.openSnackbar(obj);
      } finally {
        vm.loading = false;
      }
    },
    //Auto-rotate Image
    fitImage(imgSrc) {
      const aspectRatio = imgSrc.naturalWidth / imgSrc.naturalHeight;
      if (aspectRatio < 1) {
        return true;
      } else {
        return false;
      }
    }
  }
};
</script>

<style scoped lang="scss">
@import "~vuetify/src/styles/styles.sass";
$list-item-padding: 20px 30px !important;
$list-item-content-padding: 50px 50px;

.phil {
  zoom: 75%;
}
.photo {
  border-radius: 5px;
  margin-bottom: 8px;
  -webkit-print-color-adjust: exact !important;
  color-adjust: exact !important;
}

.v-list-item__action::v-deep {
  display: none;
}

.form-subheading {
  text-transform: uppercase;
  color: #777;
  letter-spacing: 1px;
  margin-bottom: 5px;
}
//.highlighter {
//background: -moz-linear-gradient(90deg, rgba(255,203,203,1) 0%, rgba(255,255,255,1) 50%);
//background: -webkit-linear-gradient(90deg, rgba(255,203,203,1) 0%, rgba(255,255,255,1) 50%);
//background: linear-gradient(90deg, rgba(255,203,203,1) 0%, rgba(255,255,255,1) 50%);
//filter: progid:DXImageTransform.Microsoft.gradient(startColorstr="#ffcbcb",endColorstr="#ffffff",GradientType=1);
//}
//.v-list-item.highlighter {
//	border-radius: 5px;
//	border-bottom: 1px transparent;
//}

.v-list-item.highlighter .v-list-item__title {
  color: #b43333;
}

.v-list-item__title {
  font-size: 0.9rem;
  white-space: normal;
  overflow: visible;
}

.form-value {
  padding-left: 0px;
}
.v-list-item {
  min-height: 38px !important;
  border-bottom: 1px #eaeaea solid;
}

.v-list-item:not(.highlighter):hover {
  background: #f9f9f9 !important;
}
//.v-list-item__action, .v-list-item__content {
//	padding: 6px 0 !important;
//}
.v-list-item__action {
  margin-top: 0px !important;
  margin-bottom: 0px;
}

// @media print {
//   .v-list-item {
//     min-height: 28px !important;
// background: red;
//   }
//   .v-list-item__action,
//   .v-list-item__content {
//     padding: 5px 0 !important;
//   }
//   .v-list-item__action {
//     margin-top: 0px !important;
//     margin-bottom: 0px;
//   }
// }
</style>
