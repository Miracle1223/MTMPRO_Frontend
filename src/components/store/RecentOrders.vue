<template>
  <v-card flat :width="cardWidth" class="mb-0">
    <!-- Recent Orders section -->
    <v-card-text class="caption pb-0 px-5">Recent Orders</v-card-text>
    <v-list dense class="my-0">
      <template v-if="recentOrders.length">
        <v-list-item
          v-for="recentOrder in recentOrders"
          :key="`order-${recentOrder.order.id}`"
          class="pl-4 pr-2"
          @click="navigateToOrder(recentOrder, storeId)"
        >
          <v-list-item-content
            style="max-width: 20px; margin-right: 8px"
            class="vertical"
            @click.stop
          >
            <v-icon size="16" color="grey lighten-1">mdi-folder-open</v-icon>
          </v-list-item-content>
          <v-list-item-content style="min-width: 154px" class="pr-2">
            <v-list-item-title>
              {{ recentOrder.order.customer | name }}
            </v-list-item-title>
          </v-list-item-content>
          <v-list-item-content style="min-width: 54px">
            <v-list-item-title>
              <date-span :date="recentOrder.order.createdDate" />
            </v-list-item-title>
          </v-list-item-content>
          <v-list-item-content>
            <v-list-item-title>
              {{ `${storeId}${recentOrder.order.aliasId}` }}
            </v-list-item-title>
          </v-list-item-content>
          <v-list-item-content class="pr-3">
            <v-list-item-title>
              <span class="mr-1">
                {{ recentOrder.order.garments.length }}
              </span>
              garments
            </v-list-item-title>
          </v-list-item-content>
        </v-list-item>
      </template>
      <div v-else class="es-row pl-4 pr-3 py-2">
        <div class="es-row__ico">
          <v-icon size="18" color="#9c9890">mdi-cart-outline</v-icon>
        </div>
        <div class="es-row__title">No recent orders yet</div>
      </div>
    </v-list>

    <v-divider class="mt-1"></v-divider>

    <!-- Customer Profiles section -->
    <v-card-text class="caption pb-0 px-5 pt-3">Customer Profiles</v-card-text>
    <v-list dense class="my-0">
      <template v-if="recentCustomers.length">
        <v-list-item
          v-for="recentCustomer in recentCustomers"
          :key="`customer-${recentCustomer.customer.id}`"
          class="pl-4 pr-2"
          @click="navigateToCustomer(recentCustomer)"
        >
          <v-list-item-content
            style="max-width: 20px; margin-right: 8px"
            class="vertical"
            @click.stop
          >
            <v-icon size="16" color="grey lighten-1">mdi-account-circle</v-icon>
          </v-list-item-content>
          <v-list-item-content>
            <v-list-item-title>
              {{ recentCustomer.customer | name }}
            </v-list-item-title>
          </v-list-item-content>
        </v-list-item>
      </template>
      <div v-else class="es-row pl-4 pr-3 py-2">
        <div class="es-row__ico">
          <v-icon size="18" color="#9c9890">mdi-account-outline</v-icon>
        </div>
        <div class="es-row__title">No recent customer profiles yet</div>
      </div>
    </v-list>

    <v-divider class="mt-1"></v-divider>

    <!-- Settings section -->
    <v-card-text class="caption pb-0 px-5 pt-3">Settings</v-card-text>
    <v-list dense class="my-0">
      <template v-if="recentSettings.length">
        <v-list-item
          v-for="recentSetting in recentSettings"
          :key="`setting-${recentSetting.setting.key}`"
          class="pl-4 pr-2"
          @click="navigateToSetting(recentSetting)"
        >
          <v-list-item-content
            style="max-width: 20px; margin-right: 8px"
            class="vertical"
            @click.stop
          >
            <v-icon size="16" color="grey lighten-1">
              {{ recentSetting.setting.icon || 'mdi-cog' }}
            </v-icon>
          </v-list-item-content>
          <v-list-item-content>
            <v-list-item-title>
              <template
                v-for="(part, i) in recentSetting.setting.label.split(' > ')"
              >
                <v-icon
                  v-if="i > 0"
                  :key="`sep-${recentSetting.setting.key}-${i}`"
                  size="14"
                  color="grey lighten-1"
                  class="mx-1"
                >
                  mdi-chevron-right
                </v-icon>
                <span :key="`text-${recentSetting.setting.key}-${i}`">
                  {{ part }}
                </span>
              </template>
            </v-list-item-title>
          </v-list-item-content>
        </v-list-item>
      </template>
      <div v-else class="es-row pl-4 pr-3 py-2">
        <div class="es-row__ico">
          <v-icon size="18" color="#9c9890">mdi-cog-outline</v-icon>
        </div>
        <div class="es-row__title">No recent settings yet</div>
      </div>
    </v-list>

    <!-- Empty state when all lists are empty -->
    <v-card-text
      v-if="
        !recentOrders.length &&
        !recentCustomers.length &&
        !recentSettings.length
      "
      class="py-4 text-center"
    >
      <div>
        <v-icon size="48" color="grey lighten-1">mdi-history</v-icon>
      </div>
      <div class="mt-2 caption grey--text text--darken-1">
        Orders and customer profiles you open will appear here.
      </div>
    </v-card-text>
  </v-card>
</template>

<script>
  import { mapGetters, mapActions } from 'vuex';
  import { filters } from '@/utils/filters';

  export default {
    filters,
    props: {
      loading: {
        default: false,
        type: Boolean,
      },
    },
    computed: {
      ...mapGetters([
        'storeId',
        'recentOrders',
        'recentCustomers',
        'recentSettings',
      ]),
      cardWidth() {
        // Wider when there are order rows (they have more columns); collapse
        // to the narrow width when only the customer list (or nothing) is
        // showing, matching how PinnedOrders.vue sizes itself.
        return this.recentOrders.length ? '420' : '328';
      },
    },
    methods: {
      ...mapActions(['getRecentOrders', 'getRecentCustomers']),
      navigateToOrder(recentOrder, storeId) {
        const orderAliasId = recentOrder.order.aliasId;
        this.$router.push(`/orders/${storeId}/${orderAliasId}`);
        this.$emit('close');
      },
      navigateToCustomer(recentCustomer) {
        const customerId = recentCustomer.customer.id;
        this.$router.push(`/customers/${customerId}`);
        this.$emit('close');
      },
      navigateToSetting(recentSetting) {
        const route = recentSetting.setting.route;
        // Avoid NavigationDuplicated errors when already on the target route.
        this.$router.push(route).catch(() => {});
        this.$emit('close');
      },
    },
  };
</script>

<style scoped lang="scss">
  .vertical {
    pointer-events: none;
  }

  /* Empty-state row — mirrors the dashboard `.es` look (soft pill icon,
     display-font muted title) but laid out as a single left-aligned row
     so it fits the narrow menu surface. */
  .es-row {
    display: flex;
    align-items: center;
    gap: 12px;
    color: var(--mtm-fg-5, #6b6660);
  }
  .es-row__ico {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    background: rgba(0, 0, 0, 0.04);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: var(--mtm-fg-4, #9c9890);
    flex-shrink: 0;
  }
  .es-row__title {
    font-family: var(--mtm-font-display, inherit);
    font-size: 0.9rem;
    color: var(--mtm-fg-2, #3f3b36);
    font-weight: 400;
    letter-spacing: var(--mtm-ls-tight, normal);
  }
</style>
