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
                <v-icon size="17">mdi-bookmark-off</v-icon>
              </v-btn>
            </v-list-item-action>
          </v-list-item>
        </transition-group>
      </draggable>
      <v-card-text v-else class="py-6 text-center bookmarks-empty">
        <div class="bookmarks-empty__ico">
          <v-icon :size="22" color="#9c9890">mdi-bookmark-outline</v-icon>
        </div>
        <div class="bookmarks-empty__title">No bookmarks yet</div>
        <div class="bookmarks-empty__body">
          Bookmark any order to keep it here for quick access.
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
  /* Mirrors the dashboard's CardEmpty block - icon in a soft pill, title,
     muted caption - rebuilt locally rather than reused. That component's CSS
     is namespaced under .dash-root and its --mtm-* variables are declared
     there too, so it renders unstyled anywhere else. The title deliberately
     stays on the body font; the dashboard's display font is Montserrat. */
  .bookmarks-empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
  }
  .bookmarks-empty__ico {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: rgba(0, 0, 0, 0.04);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 6px;
  }
  .bookmarks-empty__title {
    font-size: 0.95rem;
    font-weight: 400;
    color: rgba(0, 0, 0, 0.78);
    letter-spacing: -0.014rem;
  }
  .bookmarks-empty__body {
    font-size: 0.8rem;
    line-height: 1.5;
    color: rgba(0, 0, 0, 0.48);
    max-width: 270px;
  }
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
