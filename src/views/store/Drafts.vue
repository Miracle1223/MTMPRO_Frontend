<template>
  <v-container>
    <v-sheet>
      <v-card-title class="pt-2 headline">Drafts</v-card-title>
      <v-card-text
        :class="$vuetify.breakpoint.smAndUp ? 'd-flex align-center' : ''"
        class="pb-0 pt-2"
      >
        <v-text-field
          placeholder="Search Drafts"
          v-model="search"
          outlined
          hide-details
          prepend-inner-icon="mdi-magnify"
          dense
          :style="$vuetify.breakpoint.smAndUp ? 'max-width:200px' : ''"
          autoCorrect="off"
          autoComplete="off"
          autofocus
        ></v-text-field>
        <v-spacer></v-spacer>
        <DraftsColumns ref="draftsColumns" :cols="headers" />
      </v-card-text>
      <v-card-text>
        <v-data-table
          ref="dataTable"
          :fields="'Date'"
          :headers="filteredHeaders"
          :items="items"
          :items-per-page="rowsPerPage"
          :footer-props="{ 'items-per-page-options': [rowsPerPage] }"
          :search="search"
          sort-by="created"
          :sort-desc="true"
          class="elevation-0 custom-action-icon pl-4"
          no-data-text="No orders have garments in draft."
        >
          <template v-slot:[`item.orderNo`]="{ item }">
            <router-link :to="'/orders/' + storeId + '/' + item.aliasId">
              {{ orderNumber(item) }}
            </router-link>
          </template>
          <template v-slot:[`item.created`]="{ item }">
            <date-span :date="item.created" />
          </template>
          <template v-slot:[`item.createdBy`]="{ item }">
            {{ item.createdByFirstName }}
          </template>
          <template v-slot:[`item.draftCount`]="{ item }">
            <v-chip small label :color="item.draftChipColor">
              {{ item.draftCount }}
            </v-chip>
          </template>
          <template v-slot:[`item.statusDelta`]="{ item }">
            <div
              v-if="item.statusDelta != null && item.isExpired"
              class="expired-day"
            >
              {{ item.statusDelta }}
            </div>
            <div v-else-if="item.statusDelta != null">
              {{ item.statusDelta }}
            </div>
            <span v-else class="grey--text">—</span>
          </template>
          <template v-slot:[`item.retNeedBy`]="{ item }">
            <date-span v-if="item.retNeedBy" :date="item.retNeedBy" />
            <span v-else class="grey--text">—</span>
          </template>
          <template v-slot:[`item.custNeedBy`]="{ item }">
            <date-span v-if="item.custNeedBy" :date="item.custNeedBy" />
            <span v-else class="grey--text">—</span>
          </template>
          <template v-slot:[`item.isRush`]="{ item }">
            <StatusIcons v-if="item.isRush" :garment="{ priority: 'rush' }" />
          </template>
          <template v-slot:[`item.paymentStatus`]="{ item }">
            <v-chip
              x-small
              label
              :color="paymentMeta(item.paymentStatus).bg"
              :text-color="paymentMeta(item.paymentStatus).text"
              class="payment-chip text-uppercase font-weight-medium"
            >
              <span
                class="payment-dot mr-1"
                :style="{
                  backgroundColor: paymentMeta(item.paymentStatus).dot,
                }"
              ></span>
              {{ paymentMeta(item.paymentStatus).label }}
            </v-chip>
          </template>
          <template v-slot:[`item.notes`]="{ item }">
            <v-menu
              transition="slide-y-reverse-transition"
              offset-x
              max-width="380px"
              open-on-hover
              left
            >
              <template v-slot:activator="{ on }">
                <v-btn
                  small
                  text
                  v-on="on"
                  v-if="item.notes"
                  style="cursor: default"
                >
                  <v-icon left size="17" color="grey darken-1" class="mr-1">
                    mdi-text-long
                  </v-icon>
                  View Notes
                </v-btn>
              </template>
              <v-card>
                <v-card-text class="notes-text pa-3">
                  <span v-html="item.notes"></span>
                </v-card-text>
              </v-card>
            </v-menu>
          </template>
          <template v-slot:[`item.action`]="{ item }">
            <v-tooltip bottom>
              <template v-slot:activator="{ on }">
                <v-icon
                  v-if="$vuetify.breakpoint.mdAndUp"
                  v-on="on"
                  class="mr-2 hover-icon"
                  size="17"
                  color="grey"
                  @click="navToOrderDetailNewTab(item, item.customer)"
                >
                  mdi-open-in-new
                </v-icon>
              </template>
              <span>Open in new tab</span>
            </v-tooltip>
            <v-btn
              small
              elevation="1"
              @click="navToOrderDetail(item, item.customer)"
              class="float-right"
              :block="$vuetify.breakpoint.smAndDown"
            >
              View Order
            </v-btn>
          </template>
        </v-data-table>
      </v-card-text>
    </v-sheet>
  </v-container>
</template>

<script>
  import { globalErrorShow } from '@/utils/utils';
  import { mapGetters, mapActions } from 'vuex';
  import { filters } from '@/utils/filters';
  import { isDraftGarment } from '@/utils/statusUtils';
  import StatusIcons from '@/components/store/status/StatusIcons.vue';
  import DraftsColumns from '@/components/store/order/DraftsColumns.vue';
  export default {
    name: 'Drafts',
    components: {
      StatusIcons,
      DraftsColumns,
    },
    filters,
    created() {
      this.fetchAllOrders();
      if (this.$auth && this.$auth.user) {
        this.getDraftsColumnSetting(this.$auth.user.sub);
      }
    },
    mounted() {
      this.calcRowsPerPage();
      window.addEventListener('resize', this.onResize);
    },
    beforeDestroy() {
      window.removeEventListener('resize', this.onResize);
      clearTimeout(this._resizeTimer);
    },
    data() {
      return {
        // Default left-to-right column order. Each entry keeps a stable `id`
        // so saved per-user column configs still map correctly even though the
        // array order here defines the default sequence.
        headers: [
          { id: 1, text: 'Order Date', value: 'created', show: true },
          { id: 2, text: 'Customer', value: 'user', show: true },
          { id: 3, text: 'Order #', value: 'orderNo', show: true },
          { id: 5, text: 'Drafts', value: 'draftCount', show: true },
          { id: 6, text: 'Age', value: 'statusDelta', show: true },
          {
            id: 9,
            text: 'Rush',
            value: 'isRush',
            align: 'center',
            sortable: false,
            show: true,
          },
          { id: 4, text: 'Rep', value: 'createdBy', show: true },
          { id: 7, text: 'Ret Need By', value: 'retNeedBy', show: true },
          { id: 8, text: 'Cust Need By', value: 'custNeedBy', show: true },
          { id: 10, text: 'Notes', value: 'notes', show: true },
          { id: 12, text: 'Payment', value: 'paymentStatus', show: true },
          {
            id: 11,
            text: '',
            value: 'action',
            sortable: false,
            align: 'right',
            width: '136px',
            show: true,
            action: true,
          },
        ],
        rowsPerPage: 14,
        orders: [],
        search: '',
      };
    },
    computed: {
      ...mapGetters(['storeId', 'ongoingCustomer', 'draftsColumnSetting']),
      // Columns shown in the table, driven by the saved per-user Drafts column
      // setting (visibility + order). Falls back to the default `show` flags
      // when the user has no saved config. The action column is always last.
      filteredHeaders() {
        const actionHeaders = this.headers.filter((h) => h.action);
        const nonAction = this.headers.filter((h) => !h.action);
        const setting = this.draftsColumnSetting || [];
        let visible;
        if (setting.length) {
          const orderMap = new Map(setting.map((id, i) => [id, i]));
          visible = nonAction
            .filter((h) => orderMap.has(h.id))
            .sort((a, b) => orderMap.get(a.id) - orderMap.get(b.id));
        } else {
          visible = nonAction.filter((h) => h.show);
        }
        return [...visible, ...actionHeaders];
      },
      items() {
        let items = [];
        if (this.orders.length) {
          this.orders.forEach((item) => {
            const draftGarments = (item.garments || []).filter(isDraftGarment);
            // Only orders with at least one draft garment belong in this view.
            if (!draftGarments.length) return;
            let obj = {};
            obj.id = item.id;
            obj.created = item.createdDate;
            obj.reference = item.reference ? item.reference : 'N/A';
            const total = item.garments ? item.garments.length : 0;
            obj.draftCount = `${draftGarments.length}/${total}`;
            // Chip shade by number of draft garments: 1-2 light, 3-4 medium,
            // 5+ slightly darker (all blue-grey).
            const draftNum = draftGarments.length;
            obj.draftChipColor =
              draftNum >= 5
                ? 'blue-grey lighten-3'
                : draftNum >= 3
                ? 'blue-grey lighten-4'
                : 'blue-grey lighten-5';
            // Timer (mirrors Garments view): show the longest time-in-Draft
            // across this order's draft garments, and flag expired if any of
            // them is past the store's configured Draft timer.
            const deltas = draftGarments
              .map((g) => g.statusDelta)
              .filter((d) => d != null);
            obj.statusDelta = deltas.length ? Math.max(...deltas) : null;
            obj.isExpired = draftGarments.some((g) => g.isExpired);
            // Soonest retailer need-by among draft garments (ignore empties).
            const retDates = draftGarments
              .map((g) => g.retNeedByDate)
              .filter(Boolean)
              .sort((a, b) => new Date(a).getTime() - new Date(b).getTime());
            obj.retNeedBy = retDates.length ? retDates[0] : null;
            // Soonest customer need-by (form field 'expected by') among drafts.
            const custDates = draftGarments
              .map((g) => this.custNeedByValue(g))
              .filter(Boolean)
              .sort((a, b) => new Date(a).getTime() - new Date(b).getTime());
            obj.custNeedBy = custDates.length ? custDates[0] : null;
            // Rush if any draft garment is flagged rush (backend resolves
            // this from the 'priority' form field for drafts).
            obj.isRush = draftGarments.some((g) => g.isRush);
            obj.user = filters.name(item.customer);
            obj.customer = item.customer;
            obj.createdBy = item.storeUserPicture;
            obj.aliasId = item.aliasId;
            obj.createdByFirstName = item.storeUserFirstName;
            obj.createdByLastName = item.storeUserLastName;
            obj.notes = item.note;
            obj.paymentStatus = item.paymentStatus || 'open';
            obj.orderNo = `${this.storeId}${item.aliasId}`;
            items.push(obj);
          });
          items.sort((a, b) => {
            return (
              new Date(b.created).getTime() - new Date(a.created).getTime()
            );
          });
          return items;
        } else {
          return items;
        }
      },
    },
    methods: {
      ...mapActions({
        setLoading: 'setLoading',
        fetchCustomerWithNoLoading: 'customer/fetchCustomerWithNoLoading', // will setOngoingCustomer
        getDraftsColumnSetting: 'getDraftsColumnSetting',
      }),
      orderNumber(item) {
        const storeId = this.storeId;
        const aliasId = item.aliasId;
        return storeId + aliasId;
      },
      // Payment status chip styling: soft pill with a leading colored dot.
      paymentMeta(status) {
        const map = {
          open: {
            label: 'Unpaid',
            bg: '#edf1f5',
            dot: '#5b7089',
            text: '#3f4f61',
          },
          balance_due: {
            label: 'Balance Due',
            bg: '#ece3d0',
            dot: '#8a6d2f',
            text: '#6b5526',
          },
          paid: {
            label: 'Paid',
            bg: '#e1efe8',
            dot: '#2f7d5c',
            text: '#256048',
          },
        };
        return map[status] || map.open;
      },
      // Size the paginated page so the table + footer fill the viewport
      // without overflowing it; recomputed on resize and after data loads.
      calcRowsPerPage() {
        this.$nextTick(() => {
          const cmp = this.$refs.dataTable;
          const root = cmp && cmp.$el;
          if (!root) return;
          const tableTop = root.getBoundingClientRect().top;
          const footerEl = root.querySelector('.v-data-footer');
          const headerEl = root.querySelector('thead');
          const rowEl = root.querySelector('tbody tr');
          const footerH = footerEl ? footerEl.offsetHeight : 59;
          const headerH = headerEl ? headerEl.offsetHeight : 48;
          const rowH = (rowEl && rowEl.offsetHeight) || 48;
          const margin = 16; // breathing room above the viewport bottom
          const avail =
            window.innerHeight - tableTop - headerH - footerH - margin;
          this.rowsPerPage = Math.max(5, Math.floor(avail / rowH));
        });
      },
      onResize() {
        clearTimeout(this._resizeTimer);
        this._resizeTimer = setTimeout(this.calcRowsPerPage, 150);
      },
      // Customer need-by lives in the garment's 'expected by' form field,
      // surfaced by the backend via the gtfs_expected_by view relation.
      custNeedByValue(garment) {
        const rows = (garment && garment.gtfs_expected_by) || [];
        const hit = rows.find((r) => r && r.value);
        return hit ? hit.value : null;
      },
      async fetchAllOrders() {
        const vm = this;
        vm.setLoading(true);
        try {
          const resp = await vm.$http.get(
            '/orders/store/' + parseInt(vm.storeId) + '/drafts'
          );
          vm.orders = resp.data;
        } catch (error) {
          globalErrorShow(vm, error);
        } finally {
          vm.setLoading(false);
          vm.calcRowsPerPage();
        }
      },
      async navToOrderDetail(order, customer) {
        if (
          this.ongoingCustomer &&
          Object.keys(this.ongoingCustomer).length &&
          this.ongoingCustomer.id === customer.id
        ) {
          this.$router.push(`/orders/${this.storeId}/${order.aliasId}`);
        } else {
          await this.fetchCustomerWithNoLoading({ customerId: customer.id });
          this.$router.push(`/orders/${this.storeId}/${order.aliasId}`);
        }
      },
      async navToOrderDetailNewTab(order, customer) {
        const ntLink = this.$router.resolve(
          `/orders/${this.storeId}/${order.aliasId}`
        );
        if (
          this.ongoingCustomer &&
          Object.keys(this.ongoingCustomer).length &&
          this.ongoingCustomer.id === customer.id
        ) {
          window.open(ntLink.href, '_blank');
        } else {
          await this.fetchCustomerWithNoLoading({ customerId: customer.id });
          window.open(ntLink.href, '_blank');
        }
      },
    },
  };
</script>

<style scoped lang="scss">
  // Pagination/footer to the bottom-left instead of the default right.
  ::v-deep .v-data-footer {
    justify-content: flex-start;
  }

  // Soft payment-status pill with a leading colored dot.
  .payment-chip {
    letter-spacing: 0.04em;
  }
  .payment-dot {
    display: inline-block;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    flex: 0 0 auto;
  }

  // Matches the Garments view's expired-timer pill.
  .expired-day {
    padding: 4px 8px;
    border-radius: 4px;
    background: var(--v-error-base);
    color: white;
    width: fit-content;
    line-height: 1.2;
  }

  tbody tr {
    .hover-icon {
      opacity: 0;
      margin-top: 4px;
    }

    &:hover .hover-icon {
      opacity: 1;
    }
  }
</style>
