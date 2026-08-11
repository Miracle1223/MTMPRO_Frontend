<template>
  <v-card flat :width="pinnedOrders.length ? '420' : '328'" class="mb-0">
    <v-list dense class="my-0">
      <draggable
        v-if="pinnedOrders.length"
        :list="pinnedOrders"
        animation="200"
        :options="{ animation: 200, scroll: true }"
        handle=".handle"
        force-fallback="true"
        @change="updateDragSortOrder"
      >
        <transition-group name="field" tag="div">
          <v-list-item
            v-for="pinnedOrder in pinnedOrders"
            :key="pinnedOrder.id"
            class="px-2"
            @click="navigateToOrder(pinnedOrder, storeId)"
          >
            <v-list-item-content
              style="max-width: 20px; margin-right: 8px"
              class="move vertical"
              @click.stop
            >
              <v-icon
                @click.stop="handleClickDrag"
                @mousedown.stop
                @touchstart.stop
                class="handle move vertical"
                size="20"
                v-ripple="false"
                color="grey lighten-1"
              >
                mdi-drag-vertical
              </v-icon>
            </v-list-item-content>
            <v-list-item-content style="min-width: 154px" class="pr-2">
              <v-list-item-title>
                {{ pinnedOrder.order.customer | name }}
              </v-list-item-title>
            </v-list-item-content>
            <v-list-item-content style="min-width: 54px">
              <v-list-item-title>
                <date-span :date="pinnedOrder.order.createdDate" />
              </v-list-item-title>
            </v-list-item-content>
            <v-list-item-content>
              <v-list-item-title>
                {{ `${storeId}${pinnedOrder.order.aliasId}` }}
              </v-list-item-title>
            </v-list-item-content>
            <v-list-item-content class="pr-3">
              <v-list-item-title>
                <span class="mr-2">
                  {{ pinnedOrder.order.garments.length }}
                </span>
                items
              </v-list-item-title>
            </v-list-item-content>
            <v-list-item-action style="max-width: max-content" class="ml-0">
              <v-btn icon text small @click.stop="unpinOrder(pinnedOrder)">
                <v-icon size="17">mdi-star-off</v-icon>
              </v-btn>
            </v-list-item-action>
          </v-list-item>
        </transition-group>
      </draggable>
      <v-card-text v-else class="py-6 text-center">
        <div>
          <img src="/pin2.png" style="width: 80px; height: auto" />
        </div>
        <div class="mt-2">
          No favorites added yet.
          <br />
          <router-link to="/help/53" class="underline">
            Learn more about favorites
          </router-link>
        </div>
      </v-card-text>
    </v-list>
  </v-card>
</template>

<script>
  import { mapGetters, mapActions } from 'vuex';
  import { filters } from '@/utils/filters';
  import draggable from 'vuedraggable';

  export default {
    components: {
      draggable,
    },
    data() {
      return {};
    },
    filters,
    props: {
      loading: {
        default: false,
        type: Boolean,
      },
    },
    computed: {
      ...mapGetters(['storeId', 'pinnedOrders']),
    },
    methods: {
      ...mapActions(['pinOrder', 'updateOrder', 'getPinnedOrders']),
      async updateDragSortOrder() {
        await this.updateOrder(this.pinnedOrders.map((po) => po.id));
        await this.getPinnedOrders(this.$auth.user.sub);
      },
      async unpinOrder(pinnedOrder) {
        await this.pinOrder({
          userId: this.$auth.user.sub,
          orderId: pinnedOrder.order.id,
          isPinned: false,
        });
        await this.getPinnedOrders(this.$auth.user.sub);
      },
      navigateToOrder(pinnedOrder, storeId) {
        const orderAliasId = pinnedOrder.order.aliasId;
        this.$router.push(`/orders/${storeId}/${orderAliasId}`);
        this.$emit('close');
      },
      handleClickDrag(e) {
        e.stopPropagation();
      },
    },
  };
</script>

<style scoped lang="scss">
  .move.vertical {
    cursor: ns-resize !important;
  }
  .handle:after {
    opacity: 0 !important;
  }
  .v-list-item::v-deep {
    button.mdi-drag-vertical {
      transition: color 0s;
    }
    &.sortable-chosen {
      &:before {
        display: none; //hides background color on click
      }

      button.mdi-drag-vertical {
        color: black !important;
      }
    }
  }
</style>
