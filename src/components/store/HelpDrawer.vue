<template>
  <v-navigation-drawer
    v-model="isOpen"
    width="300"
    class="elevation-10 custom-scroll"
    :activator="activator"
    app
    right
    disable-resize-watcher
  >
    <template v-slot:prepend>
      <v-card flat>
        <v-card-title class="headline pr-1">
          Help
          <v-spacer></v-spacer>
          <v-btn
            icon
            class="grey lighten-4"
            @click="$emit('toggle', false)"
            :class="$vuetify.breakpoint.xs ? 'px-4 mr-2 d-flex' : 'mr-3'"
          >
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-card-title>
      </v-card>
    </template>
    <div ref="scrolldiv" tabindex="-1" style="outline: none !important">
      <v-card
        flat
        class="scrollable rounded-2"
        :class="$vuetify.breakpoint.xs ? 'pa-2' : 'pa-0'"
      >
        <!-- On this screen -->
        <!-- <v-card flat class="this-screen-card secondary" dark>
        <v-card-title class="white--text">On This Screen</v-card-title>
        <v-card-text class="pb-6">
          <ul>
            <li>Adding order forms</li>
            <li>Customizing order forms</li>
          </ul>
        </v-card-text>
        </v-card> -->
        <v-divider></v-divider>
        <template v-if="$auth.isStoreAdmin || $auth.isStoreOwner">
          <v-card-title>Administrators</v-card-title>
          <v-card-text class="hover-links">
            <ul>
              <!-- <li>Adding order forms</li> -->
              <li>
                <a
                  href="https://my.mtmpro.com/support-site#/107"
                  target="_blank"
                >
                  Customizing order forms
                </a>
              </li>
              <!-- <li>Required fields</li> -->
              <!-- <li>Manufacturer codes</li> -->
              <li>
                <a
                  href="https://my.mtmpro.com/support-site#/109"
                  target="_blank"
                >
                  Creating templates
                </a>
              </li>
              <li>
                <a
                  href="https://my.mtmpro.com/support-site#/127"
                  target="_blank"
                >
                  Setup for sending orders
                </a>
              </li>
              <li>
                <a
                  href="https://my.mtmpro.com/support-site#/187"
                  target="_blank"
                >
                  Managing users
                </a>
              </li>

              <!-- <li>Customer permissions</li>   -->
            </ul>
          </v-card-text>
        </template>
        <v-card-title>Clothiers</v-card-title>
        <v-card-text class="hover-links">
          <ul>
            <li>
              <a href="https://my.mtmpro.com/support-site#/37" target="_blank">
                Download the mobile app
              </a>
            </li>
            <!-- <li>Add or edit a customer</li>
            <li>Customer profile</li>
            <li>Placing an order</li>
            <li>Recording measurements</li>
            <li>Designing garments</li> -->
            <li>
              <a href="https://my.mtmpro.com/support-site#/130" target="_blank">
                Duplicating garments
              </a>
            </li>
            <!-- <li>Manage your profile</li> -->
            <li>
              <a href="https://my.mtmpro.com/support-site#/54" target="_blank">
                Locking garments
              </a>
            </li>
          </ul>
        </v-card-text>
        <v-card-title>What's New</v-card-title>
        <v-card-text class="hover-links">
          <ul>
            <li>
              <a href="https://my.mtmpro.com/support-site#/83" target="_blank">
                View release notes
              </a>
            </li>
          </ul>
        </v-card-text>
      </v-card>
    </div>
    <!-- <template v-slot:append>
    <v-card flat>
        <v-card-text>
           <v-textarea
              filled
              auto-grow
              placeholder="Type your feedback here..."
              hide-details
              outlined
              v-model="feedback"
              rows="3"
            ></v-textarea>
            <v-btn :disabled="!feedback" small depressed color="primary" class="float-right mt-2 mb-3">Send Feedback</v-btn>
        </v-card-text>
    </v-card>
    </template> -->
  </v-navigation-drawer>
</template>

<script>
  export default {
    props: {
      activator: String,
    },
    data() {
      return {
        isOpen: false,
      };
    },
    methods: {
      open() {
        this.isOpen = true;
        setTimeout(() => {
          this.$refs.scrolldiv.focus();
        }, 200);
      },
      close() {
        this.isOpen = false;
      },
    },
  };
</script>

<style scoped lang="scss">
  .this-screen-card {
    border: 2px solid;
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
</style>
