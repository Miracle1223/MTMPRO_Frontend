<template>
  <v-card max-width="400" min-width="400" width="400" class="notification-menu">
    <!-- Item -->
    <div v-for="(notie, i) in notifications" :key="notie.id">
      <div class="pl-8 pr-6 pt-3 pb-5">
        <div class="d-flex flex-row">
          <div>
            <v-card-text class="pa-0 d-flex align-center relative">
              <div
                @click="setRead(notie)"
                @mouseenter="setHover(notie, true)"
                @mouseleave="setHover(notie, false)"
                class="cursor-pointer absolute"
                style="left: -24px; top: 3px"
              >
                <div
                  class="d-flex align-center justify-center"
                  style="height: 20px; width: 20px"
                >
                  <v-icon
                    v-if="!notie.isRead && !notie.readHover"
                    size="10"
                    color="blue"
                    style="transition: none"
                  >
                    mdi-circle
                  </v-icon>
                  <v-icon
                    v-else-if="notie.isRead && notie.readHover"
                    size="10"
                    color="grey lighten-2"
                    style="transition: none"
                  >
                    mdi-circle
                  </v-icon>
                  <v-icon
                    v-else-if="!notie.isRead && notie.readHover"
                    size="16"
                    color="blue"
                    style="transition: none"
                  >
                    mdi-check-circle-outline
                  </v-icon>
                </div>
              </div>
              <div
                @click="setRead(notie)"
                @mouseenter="setHover(notie, true)"
                @mouseleave="setHover(notie, false)"
                class="black--text font-weight-bold ml-n5 pl-5 cursor-pointer"
              >
                {{ notie.type | notieTitle }}
              </div>
              <div class="grey--text text-lighten-1 ml-auto">
                {{ notie.createdDate | notieDate }}
              </div>
              <div></div>
            </v-card-text>
            <v-card-text class="py-0 px-0 black--text">
              Order #{{ notie | notieOrderNumber }}
            </v-card-text>
            <div class="d-flex flex-row">
              <v-card-text class="pa-0" v-if="notie.type == 1">
                {{ notie.fromUserName }} has marked garments in order
                {{ notie | notieOrderNumber }} for review.
                <a
                  href="#"
                  class="underline"
                  @click.prevent="
                    $router.push(
                      `/orders/${notie.storeId}/${notie.orderAliasId}`
                    )
                  "
                >
                  View Order
                </a>
              </v-card-text>
            </div>
          </div>
          <div class="d-flex align-start">
            <div class="mr-n3 ml-1 d-flex" style="margin-top: -2px">
              <v-btn
                v-if="!notie.promptDelete"
                icon
                small
                @click="notie.promptDelete = true"
              >
                <v-icon size="16" color="error">mdi-trash-can-outline</v-icon>
              </v-btn>
              <div class="d-flex flex-column" v-if="notie.promptDelete">
                <v-btn icon small>
                  <!-- Delete when confirmed -->
                  <v-icon size="16" color="error" @click="remove(notie)">
                    mdi-check
                  </v-icon>
                </v-btn>
                <v-btn icon small @click="notie.promptDelete = false">
                  <v-icon size="16">mdi-close</v-icon>
                </v-btn>
              </div>
            </div>
          </div>
        </div>
      </div>

      <v-divider v-if="notifications.length != i + 1" />
    </div>
    <div v-if="!notifications.length">
      <v-card-text>No notifications</v-card-text>
    </div>
  </v-card>
</template>

<script>
  import { mapGetters, mapActions } from 'vuex';
  import { filters } from '@/utils/filters';

  export default {
    data() {
      return {
        // notifications: [
        //   {
        //     title: "Ready for Review",
        //     timestamp: "2/27/23 3:45pm",
        //     ref: "Order #214",
        //     message:
        //       "Jonathan Smith has marked order 251 for Andrew Jaffke for review. <a href='#'>View Order</a>",
        //     read: false,
        //     promptDelete: false,
        //     readHover: false,
        //   },
        //   {
        //     title: "Issue",
        //     timestamp: "2/27/23 3:46pm",
        //     ref: "Garment #214",
        //     message:
        //       'YongZheng has marked a garment for Andrew Jaffke with the issue "Fabric is damaged. Need replacement."',
        //     read: true,
        //     promptDelete: false,
        //     readHover: false,
        //   },
        // ],
      };
    },
    filters,
    props: {
      loading: {
        default: false,
        type: Boolean,
      },
    },
    computed: {
      ...mapGetters(['storeId', 'notifications']),
    },
    methods: {
      ...mapActions([
        'setNotificationHover',
        'setNotificationRead',
        'removeNotification',
      ]),
      setHover(notie, hover) {
        this.setNotificationHover({
          notificationId: notie.id,
          hover,
        });
      },
      async setRead(notie) {
        const vm = this;
        const isRead = !notie.isRead;
        try {
          await vm.$http.put(
            `/stores/notifications/read/${vm.storeId}/${notie.id}`,
            { isRead }
          );
          vm.setNotificationRead({
            notificationId: notie.id,
            isRead,
          });
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
      async remove(notie) {
        const vm = this;
        try {
          await vm.$http.delete(
            `/stores/notifications/${vm.storeId}/${notie.id}`
          );
          vm.removeNotification(notie.id);
        } catch (error) {
          const obj = {
            message: `${error.response.statusText}`,
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        }
      },
    },
  };
</script>

<style scoped lang="scss"></style>
