<template>
  <div class="phil">
    <!-- <PhilPdf /> -->
    <!-- <template v-if='garment'>
      <PrintGarment :garment='garment' />
    </template> -->
    <div class="container" id="printMe">
      <div class="px-3 mb-3 v-card v-sheet v-sheet--outlined theme--light">
        <div class="row">
          <div class="col">
            <div class="v-card__title text-h4 pl-7">
              <span> Coat </span
              ><!---->
            </div>
            <div
              class="v-card__subtitle mt-n2 pl-7 text-h5 grey--text font-weight-regular"
            >
              Manf 2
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
                      <span> Store #1 </span>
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
                      <span> Philip Baker </span>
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
                      <span> Phil Test </span>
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
                    >
                      <div class="d-flex">
                        <div
                          class="v-list-item__content text-capitalize text-h6 grey--text text--darken-3"
                        >
                          <div class="v-list-item__title">garment number</div>
                        </div>
                        <div
                          class="v-list-item__content form-value text-capitalize grey--text text--darken-3"
                        >
                          <div class="v-list-item__title">
                            <span> 123 </span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div
                      tabindex="-1"
                      role="listitem"
                      class="d-block px-3 mx-4 v-list-item theme--light"
                    >
                      <div class="d-flex">
                        <div
                          class="v-list-item__content text-capitalize text-h6 grey--text text--darken-3"
                        >
                          <div class="v-list-item__title">priority</div>
                        </div>
                        <div
                          class="v-list-item__content form-value text-capitalize grey--text text--darken-3"
                        >
                          <div class="v-list-item__title">
                            <span> Standard </span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div
                      tabindex="-1"
                      role="listitem"
                      class="d-block px-3 mx-4 v-list-item theme--light"
                    >
                      <div class="d-flex">
                        <div
                          class="v-list-item__content text-capitalize text-h6 grey--text text--darken-3"
                        >
                          <div class="v-list-item__title">expected by</div>
                        </div>
                        <div
                          class="v-list-item__content form-value text-capitalize grey--text text--darken-3"
                        >
                          <div class="v-list-item__title">
                            <span> 12/23/2020 </span>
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
                    >
                      <div class="d-flex">
                        <div
                          class="v-list-item__content text-capitalize text-h6 grey--text text--darken-3"
                        >
                          <div class="v-list-item__title">fabric number</div>
                        </div>
                        <div
                          class="v-list-item__content form-value text-capitalize grey--text text--darken-3"
                        >
                          <div class="v-list-item__title">
                            <span> 123 </span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div
                      tabindex="-1"
                      role="listitem"
                      class="d-block px-3 mx-4 v-list-item theme--light"
                    >
                      <div class="d-flex">
                        <div
                          class="v-list-item__content text-capitalize text-h6 grey--text text--darken-3"
                        >
                          <div class="v-list-item__title">description</div>
                        </div>
                        <div
                          class="v-list-item__content form-value text-capitalize grey--text text--darken-3"
                        >
                          <div class="v-list-item__title">
                            <span> 123 </span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div
                      tabindex="-1"
                      role="listitem"
                      class="d-block px-3 mx-4 v-list-item theme--light"
                    >
                      <div class="d-flex">
                        <div
                          class="v-list-item__content text-capitalize text-h6 grey--text text--darken-3"
                        >
                          <div class="v-list-item__title">source</div>
                        </div>
                        <div
                          class="v-list-item__content form-value text-capitalize grey--text text--darken-3"
                        >
                          <div class="v-list-item__title">
                            <span> 123 </span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div
                      tabindex="-1"
                      role="listitem"
                      class="d-block px-3 mx-4 v-list-item theme--light"
                    >
                      <div class="d-flex">
                        <div
                          class="v-list-item__content text-capitalize text-h6 grey--text text--darken-3"
                        >
                          <div class="v-list-item__title">collection</div>
                        </div>
                        <div
                          class="v-list-item__content form-value text-capitalize grey--text text--darken-3"
                        >
                          <div class="v-list-item__title">
                            <span> 123 </span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div
                      tabindex="-1"
                      role="listitem"
                      class="d-block px-3 mx-4 v-list-item theme--light"
                    >
                      <div class="d-flex">
                        <div
                          class="v-list-item__content text-capitalize text-h6 grey--text text--darken-3"
                        >
                          <div class="v-list-item__title">fabric length</div>
                        </div>
                        <div
                          class="v-list-item__content form-value text-capitalize grey--text text--darken-3"
                        >
                          <div class="v-list-item__title">
                            <span> 123 </span>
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
              style='height: 290px; background-size: cover; background-position: center center; background-image: url("http://res.cloudinary.com/mtmpro/image/upload/v1607100960/69c64863-1571-4466-9622-6f09cf802528.jpg");'
            ></div>
          </div>
        </div>
        <div class="row px-3">
          <div class="row d-block" id="testMe">
            <div class="col">
              <div class="pl-7 form-subheading">Coat</div>
              <div role="list" class="v-list v-sheet theme--light">
                <div class="container d-flex">
                  <div class="col pl-0">
                    <div class="py-0">
                      <div
                        tabindex="-1"
                        role="listitem"
                        class="d-block px-3 v-list-item theme--light"
                      >
                        <div class="d-flex">
                          <div
                            class="v-list-item__content text-h6 grey--text text--darken-3"
                          >
                            <div class="v-list-item__title">cd1</div>
                          </div>
                          <div
                            class="v-list-item__content form-value text-capitalize grey--text text--darken-3"
                          >
                            <div class="v-list-item__title">2</div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div class="py-0">
                      <div
                        tabindex="-1"
                        role="listitem"
                        class="d-block px-3 v-list-item theme--light"
                      >
                        <div class="d-flex">
                          <div
                            class="v-list-item__content text-h6 grey--text text--darken-3"
                          >
                            <div class="v-list-item__title">cd2</div>
                          </div>
                          <div
                            class="v-list-item__content form-value text-capitalize grey--text text--darken-3"
                          >
                            <div class="v-list-item__title">2</div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div class="py-0">
                      <div
                        tabindex="-1"
                        role="listitem"
                        class="d-block px-3 v-list-item theme--light"
                      >
                        <div class="d-flex">
                          <div
                            class="v-list-item__content text-h6 grey--text text--darken-3"
                          >
                            <div class="v-list-item__title">cd3</div>
                          </div>
                          <div
                            class="v-list-item__content form-value text-capitalize grey--text text--darken-3"
                          >
                            <div class="v-list-item__title">132</div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div class="py-0">
                      <div
                        tabindex="-1"
                        role="listitem"
                        class="d-block px-3 v-list-item theme--light"
                      >
                        <div class="d-flex">
                          <div
                            class="v-list-item__content text-h6 grey--text text--darken-3"
                          >
                            <div class="v-list-item__title">cd4</div>
                          </div>
                          <div
                            class="v-list-item__content form-value text-capitalize grey--text text--darken-3"
                          >
                            <div class="v-list-item__title">2</div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div class="py-0">
                      <div
                        tabindex="-1"
                        role="listitem"
                        class="d-block px-3 v-list-item theme--light"
                      >
                        <div class="d-flex">
                          <div
                            class="v-list-item__content text-h6 grey--text text--darken-3"
                          >
                            <div class="v-list-item__title">cd5</div>
                          </div>
                          <div
                            class="v-list-item__content form-value text-capitalize grey--text text--darken-3"
                          >
                            <div class="v-list-item__title">true</div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div class="py-0">
                      <div
                        tabindex="-1"
                        role="listitem"
                        class="d-block px-3 v-list-item theme--light highlighter"
                      >
                        <div class="d-flex">
                          <div
                            class="v-list-item__content text-h6 grey--text text--darken-3"
                          >
                            <div class="v-list-item__title">cd6</div>
                          </div>
                          <div
                            class="v-list-item__content form-value text-capitalize grey--text text--darken-3"
                          >
                            <div class="v-list-item__title"></div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div class="py-0">
                      <div
                        tabindex="-1"
                        role="listitem"
                        class="d-block px-3 v-list-item theme--light"
                      >
                        <div class="d-flex">
                          <div
                            class="v-list-item__content text-h6 grey--text text--darken-3"
                          >
                            <div class="v-list-item__title">cd7</div>
                          </div>
                          <div
                            class="v-list-item__content form-value text-capitalize grey--text text--darken-3"
                          >
                            <div class="v-list-item__title">123</div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div class="py-0">
                      <div
                        tabindex="-1"
                        role="listitem"
                        class="d-block px-3 v-list-item theme--light"
                      >
                        <div class="d-flex">
                          <div
                            class="v-list-item__content text-h6 grey--text text--darken-3"
                          >
                            <div class="v-list-item__title">cd8</div>
                          </div>
                          <div
                            class="v-list-item__content form-value text-capitalize grey--text text--darken-3"
                          >
                            <div class="v-list-item__title">2</div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div class="py-0">
                      <div
                        tabindex="-1"
                        role="listitem"
                        class="d-block px-3 v-list-item theme--light"
                      >
                        <div class="d-flex">
                          <div
                            class="v-list-item__content text-h6 grey--text text--darken-3"
                          >
                            <div class="v-list-item__title">cd9</div>
                          </div>
                          <div
                            class="v-list-item__content form-value text-capitalize grey--text text--darken-3"
                          >
                            <div class="v-list-item__title">true</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div class="col pl-0">
                    <div class="py-0">
                      <div
                        tabindex="-1"
                        role="listitem"
                        class="d-block px-3 v-list-item theme--light"
                      >
                        <div class="d-flex">
                          <div
                            class="v-list-item__content text-h6 grey--text text--darken-3"
                          >
                            <div class="v-list-item__title">cd10</div>
                          </div>
                          <div
                            class="v-list-item__content form-value text-capitalize grey--text text--darken-3"
                          >
                            <div class="v-list-item__title">2</div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div class="py-0">
                      <div
                        tabindex="-1"
                        role="listitem"
                        class="d-block px-3 v-list-item theme--light"
                      >
                        <div class="d-flex">
                          <div
                            class="v-list-item__content text-h6 grey--text text--darken-3"
                          >
                            <div class="v-list-item__title">cd11</div>
                          </div>
                          <div
                            class="v-list-item__content form-value text-capitalize grey--text text--darken-3"
                          >
                            <div class="v-list-item__title">3</div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div class="py-0">
                      <div
                        tabindex="-1"
                        role="listitem"
                        class="d-block px-3 v-list-item theme--light"
                      >
                        <div class="d-flex">
                          <div
                            class="v-list-item__content text-h6 grey--text text--darken-3"
                          >
                            <div class="v-list-item__title">cd12</div>
                          </div>
                          <div
                            class="v-list-item__content form-value text-capitalize grey--text text--darken-3"
                          >
                            <div class="v-list-item__title">123</div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div class="py-0">
                      <div
                        tabindex="-1"
                        role="listitem"
                        class="d-block px-3 v-list-item theme--light"
                      >
                        <div class="d-flex">
                          <div
                            class="v-list-item__content text-h6 grey--text text--darken-3"
                          >
                            <div class="v-list-item__title">cd13</div>
                          </div>
                          <div
                            class="v-list-item__content form-value text-capitalize grey--text text--darken-3"
                          >
                            <div class="v-list-item__title">true</div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div class="py-0">
                      <div
                        tabindex="-1"
                        role="listitem"
                        class="d-block px-3 v-list-item theme--light"
                      >
                        <div class="d-flex">
                          <div
                            class="v-list-item__content text-h6 grey--text text--darken-3"
                          >
                            <div class="v-list-item__title">cd14</div>
                          </div>
                          <div
                            class="v-list-item__content form-value text-capitalize grey--text text--darken-3"
                          >
                            <div class="v-list-item__title">true</div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div class="py-0">
                      <div
                        tabindex="-1"
                        role="listitem"
                        class="d-block px-3 v-list-item theme--light"
                      >
                        <div class="d-flex">
                          <div
                            class="v-list-item__content text-h6 grey--text text--darken-3"
                          >
                            <div class="v-list-item__title">cd15</div>
                          </div>
                          <div
                            class="v-list-item__content form-value text-capitalize grey--text text--darken-3"
                          >
                            <div class="v-list-item__title">true</div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div class="py-0">
                      <div
                        tabindex="-1"
                        role="listitem"
                        class="d-block px-3 v-list-item theme--light"
                      >
                        <div class="d-flex">
                          <div
                            class="v-list-item__content text-h6 grey--text text--darken-3"
                          >
                            <div class="v-list-item__title">cd16</div>
                          </div>
                          <div
                            class="v-list-item__content form-value text-capitalize grey--text text--darken-3"
                          >
                            <div class="v-list-item__title">3</div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div class="py-0">
                      <div
                        tabindex="-1"
                        role="listitem"
                        class="d-block px-3 v-list-item theme--light"
                      >
                        <div class="d-flex">
                          <div
                            class="v-list-item__content text-h6 grey--text text--darken-3"
                          >
                            <div class="v-list-item__title">cd17</div>
                          </div>
                          <div
                            class="v-list-item__content form-value text-capitalize grey--text text--darken-3"
                          >
                            <div class="v-list-item__title">123</div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div class="py-0">
                      <div
                        tabindex="-1"
                        role="listitem"
                        class="d-block px-3 v-list-item theme--light highlighter"
                      >
                        <div class="d-flex">
                          <div
                            class="v-list-item__content text-h6 grey--text text--darken-3"
                          >
                            <div class="v-list-item__title">cd18</div>
                          </div>
                          <div
                            class="v-list-item__content form-value text-capitalize grey--text text--darken-3"
                          >
                            <div class="v-list-item__title"></div>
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
      <div style="break-before: page;"></div>
      <div class="px-3 py-5 mb-8 v-card v-sheet v-sheet--outlined theme--light">
        <div class="row">
          <div class="px-5 col">
            <div class="pl-4 pt-2 text-h5">Garment Photos</div>
            <div role="list" class="v-list v-sheet theme--light">
              <div class="row no-gutters">
                <div class="px-2 col col-6">
                  <img
                    width="100%"
                    height="350px"
                    src="http://res.cloudinary.com/mtmpro/image/upload/v1607100957/6f251403-0c26-47f9-b747-402f7f677026.jpg"
                    class="photo elevation-3"
                    style="object-fit: contain;"
                  />
                </div>
                <div class="px-2 col col-6">
                  <img
                    width="100%"
                    height="350px"
                    src="http://res.cloudinary.com/mtmpro/image/upload/v1607100958/f30259e0-fd48-4a4c-9bf0-9369a64bb217.jpg"
                    class="photo elevation-3"
                    style="object-fit: contain;"
                  />
                </div>
                <div class="px-2 col col-6">
                  <img
                    width="100%"
                    height="350px"
                    src="http://res.cloudinary.com/mtmpro/image/upload/v1607100959/d219fabe-8111-4256-9cdd-e55dff440005.jpg"
                    class="photo elevation-3"
                    style="object-fit: contain;"
                  />
                </div>
                <div class="px-2 col col-6">
                  <img
                    width="100%"
                    height="350px"
                    src="http://res.cloudinary.com/mtmpro/image/upload/v1607100959/af8e43f6-0af9-4917-83b0-8f554347dcdc.jpg"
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
                    >
                      <div class="d-flex">
                        <div
                          class="v-list-item__content text-capitalize text-h6 grey--text text--darken-3"
                        >
                          <div class="v-list-item__title">Height</div>
                        </div>
                        <div
                          class="v-list-item__content form-value text-capitalize grey--text text--darken-3"
                        >
                          <div class="v-list-item__title">
                            <span> 6'2" </span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div
                      tabindex="-1"
                      role="listitem"
                      class="d-block px-3 mx-4 v-list-item theme--light"
                    >
                      <div class="d-flex">
                        <div
                          class="v-list-item__content text-capitalize text-h6 grey--text text--darken-3"
                        >
                          <div class="v-list-item__title">Weight</div>
                        </div>
                        <div
                          class="v-list-item__content form-value text-capitalize grey--text text--darken-3"
                        >
                          <div class="v-list-item__title">
                            <span> 195 </span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div
                      tabindex="-1"
                      role="listitem"
                      class="d-block px-3 mx-4 v-list-item theme--light"
                    >
                      <div class="d-flex">
                        <div
                          class="v-list-item__content text-capitalize text-h6 grey--text text--darken-3"
                        >
                          <div class="v-list-item__title">Shoe Size</div>
                        </div>
                        <div
                          class="v-list-item__content form-value text-capitalize grey--text text--darken-3"
                        >
                          <div class="v-list-item__title">
                            <span> 12 </span>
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
        <div class="row d-block">
          <div class="col">
            <div class="pl-7 form-subheading">Coat</div>
            <div role="list" class="v-list v-sheet theme--light">
              <div class="container d-flex">
                <div class="col pl-0">
                  <div class="py-0">
                    <div
                      tabindex="-1"
                      role="listitem"
                      class="d-block px-3 v-list-item theme--light"
                    >
                      <div class="d-flex">
                        <div
                          class="v-list-item__content text-h6 grey--text text--darken-3"
                        >
                          <div class="v-list-item__title">cm1</div>
                        </div>
                        <div
                          class="v-list-item__content form-value text-capitalize grey--text text--darken-3"
                        >
                          <div class="v-list-item__title">1</div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div class="py-0">
                    <div
                      tabindex="-1"
                      role="listitem"
                      class="d-block px-3 v-list-item theme--light"
                    >
                      <div class="d-flex">
                        <div
                          class="v-list-item__content text-h6 grey--text text--darken-3"
                        >
                          <div class="v-list-item__title">cm2</div>
                        </div>
                        <div
                          class="v-list-item__content form-value text-capitalize grey--text text--darken-3"
                        >
                          <div class="v-list-item__title">1</div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div class="py-0">
                    <div
                      tabindex="-1"
                      role="listitem"
                      class="d-block px-3 v-list-item theme--light"
                    >
                      <div class="d-flex">
                        <div
                          class="v-list-item__content text-h6 grey--text text--darken-3"
                        >
                          <div class="v-list-item__title">cm3</div>
                        </div>
                        <div
                          class="v-list-item__content form-value text-capitalize grey--text text--darken-3"
                        >
                          <div class="v-list-item__title">1</div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div class="py-0">
                    <div
                      tabindex="-1"
                      role="listitem"
                      class="d-block px-3 v-list-item theme--light"
                    >
                      <div class="d-flex">
                        <div
                          class="v-list-item__content text-h6 grey--text text--darken-3"
                        >
                          <div class="v-list-item__title">cm4</div>
                        </div>
                        <div
                          class="v-list-item__content form-value text-capitalize grey--text text--darken-3"
                        >
                          <div class="v-list-item__title">1</div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div class="py-0">
                    <div
                      tabindex="-1"
                      role="listitem"
                      class="d-block px-3 v-list-item theme--light"
                    >
                      <div class="d-flex">
                        <div
                          class="v-list-item__content text-h6 grey--text text--darken-3"
                        >
                          <div class="v-list-item__title">cm5</div>
                        </div>
                        <div
                          class="v-list-item__content form-value text-capitalize grey--text text--darken-3"
                        >
                          <div class="v-list-item__title">1</div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div class="py-0">
                    <div
                      tabindex="-1"
                      role="listitem"
                      class="d-block px-3 v-list-item theme--light"
                    >
                      <div class="d-flex">
                        <div
                          class="v-list-item__content text-h6 grey--text text--darken-3"
                        >
                          <div class="v-list-item__title">cm6</div>
                        </div>
                        <div
                          class="v-list-item__content form-value text-capitalize grey--text text--darken-3"
                        >
                          <div class="v-list-item__title">1</div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div class="py-0">
                    <div
                      tabindex="-1"
                      role="listitem"
                      class="d-block px-3 v-list-item theme--light"
                    >
                      <div class="d-flex">
                        <div
                          class="v-list-item__content text-h6 grey--text text--darken-3"
                        >
                          <div class="v-list-item__title">cm7</div>
                        </div>
                        <div
                          class="v-list-item__content form-value text-capitalize grey--text text--darken-3"
                        >
                          <div class="v-list-item__title">1</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div class="col pl-0">
                  <div class="py-0">
                    <div
                      tabindex="-1"
                      role="listitem"
                      class="d-block px-3 v-list-item theme--light"
                    >
                      <div class="d-flex">
                        <div
                          class="v-list-item__content text-h6 grey--text text--darken-3"
                        >
                          <div class="v-list-item__title">cm8</div>
                        </div>
                        <div
                          class="v-list-item__content form-value text-capitalize grey--text text--darken-3"
                        >
                          <div class="v-list-item__title">1</div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div class="py-0">
                    <div
                      tabindex="-1"
                      role="listitem"
                      class="d-block px-3 v-list-item theme--light"
                    >
                      <div class="d-flex">
                        <div
                          class="v-list-item__content text-h6 grey--text text--darken-3"
                        >
                          <div class="v-list-item__title">cm9</div>
                        </div>
                        <div
                          class="v-list-item__content form-value text-capitalize grey--text text--darken-3"
                        >
                          <div class="v-list-item__title">1</div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div class="py-0">
                    <div
                      tabindex="-1"
                      role="listitem"
                      class="d-block px-3 v-list-item theme--light"
                    >
                      <div class="d-flex">
                        <div
                          class="v-list-item__content text-h6 grey--text text--darken-3"
                        >
                          <div class="v-list-item__title">cm10</div>
                        </div>
                        <div
                          class="v-list-item__content form-value text-capitalize grey--text text--darken-3"
                        >
                          <div class="v-list-item__title">1</div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div class="py-0">
                    <div
                      tabindex="-1"
                      role="listitem"
                      class="d-block px-3 v-list-item theme--light"
                    >
                      <div class="d-flex">
                        <div
                          class="v-list-item__content text-h6 grey--text text--darken-3"
                        >
                          <div class="v-list-item__title">cm11</div>
                        </div>
                        <div
                          class="v-list-item__content form-value text-capitalize grey--text text--darken-3"
                        >
                          <div class="v-list-item__title">2</div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div class="py-0">
                    <div
                      tabindex="-1"
                      role="listitem"
                      class="d-block px-3 v-list-item theme--light"
                    >
                      <div class="d-flex">
                        <div
                          class="v-list-item__content text-h6 grey--text text--darken-3"
                        >
                          <div class="v-list-item__title">cm12</div>
                        </div>
                        <div
                          class="v-list-item__content form-value text-capitalize grey--text text--darken-3"
                        >
                          <div class="v-list-item__title">1</div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div class="py-0">
                    <div
                      tabindex="-1"
                      role="listitem"
                      class="d-block px-3 v-list-item theme--light"
                    >
                      <div class="d-flex">
                        <div
                          class="v-list-item__content text-h6 grey--text text--darken-3"
                        >
                          <div class="v-list-item__title">cm13</div>
                        </div>
                        <div
                          class="v-list-item__content form-value text-capitalize grey--text text--darken-3"
                        >
                          <div class="v-list-item__title">1</div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div class="py-0">
                    <div
                      tabindex="-1"
                      role="listitem"
                      class="d-block px-3 v-list-item theme--light"
                    >
                      <div class="d-flex">
                        <div
                          class="v-list-item__content text-h6 grey--text text--darken-3"
                        >
                          <div class="v-list-item__title">cm14</div>
                        </div>
                        <div
                          class="v-list-item__content form-value text-capitalize grey--text text--darken-3"
                        >
                          <div class="v-list-item__title">1</div>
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
      <div style="break-before: page;"></div>
      <div class="px-3 py-5 mb-8 v-card v-sheet v-sheet--outlined theme--light">
        <div class="row">
          <div class="px-5 col">
            <div class="pl-4 pt-2 text-h5">Customer Photos</div>
            <div role="list" class="v-list v-sheet theme--light">
              <div class="row no-gutters">
                <div class="px-2 col col-6">
                  <img
                    width="100%"
                    height="350px"
                    src="http://res.cloudinary.com/mtmpro/image/upload/v1607100730/c8b01749-438d-486d-9afc-100e5d1d27d4.jpg"
                    class="photo elevation-3"
                    style="object-fit: contain;"
                  />
                </div>
                <div class="px-2 col col-6">
                  <img
                    width="100%"
                    height="350px"
                    src="http://res.cloudinary.com/mtmpro/image/upload/v1607100731/53072efd-bed3-4a03-bc25-350e1440af40.jpg"
                    class="photo elevation-3"
                    style="object-fit: contain;"
                  />
                </div>
                <div class="px-2 col col-6">
                  <img
                    width="100%"
                    height="350px"
                    src="http://res.cloudinary.com/mtmpro/image/upload/v1607100732/6d401296-f9b0-443d-81be-346c9431b1fe.jpg"
                    class="photo elevation-3"
                    style="object-fit: contain;"
                  />
                </div>
                <div class="px-2 col col-6">
                  <img
                    width="100%"
                    height="350px"
                    src="http://res.cloudinary.com/mtmpro/image/upload/v1607100732/0ea90aa2-24da-4a57-a0e1-a841dc0c6433.jpg"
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
// import PhilPdf from '@/components/store/PhilPdf.vue'
// import PrintGarment from '@/components/store/PrintGarment.vue'
export default {
  components: {
    // PhilPdf,
    // PrintGarment
  },
  data() {
    return {
      garment: null
    };
  },
  created() {
    this.fetchGarmentCards();
  },
  methods: {
    async fetchGarmentCards() {
      const vm = this;
      try {
        const resp = await vm.$http.get(`/garment/1/1`);
        console.log({ resp });
        console.log(resp.data[0]);
        this.garment = resp.data[0];
        // vm.garmentCards = resp.data;
        // vm.setAvailableMM();
        // vm.setGarForMeasurements();
      } catch (error) {
        const obj = {
          message: `${error.response.status}: ${error.response.statusText}`,
          color: "error"
        };
        console.error(error);
        // vm.$root.openSnackbar(obj);
      }
    }
  }
};
</script>

<style lang="scss">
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
