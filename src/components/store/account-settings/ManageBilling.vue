<template>
  <v-card flat>
    <v-card-text>
      <v-card
        :class="
          !subscriptionLoading &
          (!currentSubscription || !currentSubscription.subscription)
            ? 'no-subscription-card'
            : ''
        "
      >
        <v-card-title
          v-if="
            !subscriptionLoading &&
            !(!currentSubscription || !currentSubscription.subscription)
          "
        >
          Subscription Details
        </v-card-title>
        <v-card-text>
          <!-- Loading State -->
          <div v-if="subscriptionLoading" class="text-center py-4">
            <v-progress-circular
              indeterminate
              color="grey lighten-1"
              width="2"
              size="30"
            ></v-progress-circular>
            <div class="mt-2 text-body-2 grey--text">
              Loading subscription...
            </div>
          </div>

          <div v-else>
            <div
              v-if="!currentSubscription || !currentSubscription.subscription"
              class="text-center py-8"
            >
              <v-icon size="64" color="grey lighten-2">
                mdi-credit-card-outline
              </v-icon>
              <v-card-title class="pb-0 text-center justify-center">
                No Active Subscription
              </v-card-title>
              <div class="grey--text mb-4">
                Activate your subscription to manage forms, customers, and
                orders
              </div>
              <v-btn
                color="primary"
                @click="openSubscriptionModal"
                :disabled="paymentMethodsLoading"
                large
              >
                Subscribe Now
              </v-btn>
            </div>
            <div v-else>
              <v-list class="list-table" width="400">
                <v-list-item>
                  <v-list-item-content>
                    <b>Feature Tier</b>
                  </v-list-item-content>
                  <v-list-item-content>
                    {{ getPlanDisplayName() }}
                  </v-list-item-content>
                </v-list-item>
                <v-list-item>
                  <v-list-item-content>
                    <b>Paid Seats</b>
                  </v-list-item-content>
                  <v-list-item-content>
                    {{ permittedUsers }}
                  </v-list-item-content>
                </v-list-item>
                <v-list-item>
                  <v-list-item-content>
                    <b>Multi-Location</b>
                  </v-list-item-content>
                  <v-list-item-content>
                    {{ isMultiStoreEnabled ? 'Enabled' : 'Disabled' }}
                  </v-list-item-content>
                </v-list-item>
                <v-list-item v-if="isMultiStoreEnabled">
                  <v-list-item-content>
                    <b>Paid Locations</b>
                  </v-list-item-content>
                  <v-list-item-content>
                    {{ permittedLocations }}
                  </v-list-item-content>
                </v-list-item>
                <v-list-item>
                  <v-list-item-content>
                    <b>Fabric Add-On</b>
                  </v-list-item-content>
                  <v-list-item-content>
                    {{ getFabricAddonStatus() }}
                  </v-list-item-content>
                </v-list-item>
                <v-list-item>
                  <v-list-item-content>
                    <b>Active Customers</b>
                  </v-list-item-content>
                  <v-list-item-content>
                    <div class="d-flex">
                      <div>{{ activeUsersCount }}/{{ totalUsersCount }}</div>
                      <div class="ml-2 align-center">
                        <v-tooltip bottom max-width="250">
                          <template v-slot:activator="{ on }">
                            <v-icon
                              v-on="on"
                              class="ml-1"
                              size="15"
                              color="grey lighten-1"
                              style="margin-top: -1px"
                            >
                              mdi-information-outline
                            </v-icon>
                          </template>
                          <span>
                            Shows active/total customers. Active customers are
                            customers with saved measurements or at least one
                            garment in their profile. Your plan includes 1,000
                            active customers at no charge. Additional active
                            customers are billed at $50/month per 1,000.
                          </span>
                        </v-tooltip>
                      </div>
                    </div>
                  </v-list-item-content>
                </v-list-item>
                <v-list-item v-if="adminDiscount > 0">
                  <v-list-item-content>
                    <b>Administrative Discount</b>
                  </v-list-item-content>
                  <v-list-item-content>
                    ${{ adminDiscount.toFixed(2) }}
                  </v-list-item-content>
                </v-list-item>
              </v-list>

              <!-- Outstanding balance banner   -->
              <div class="outstanding-banner" v-if="hasOutstandingBalance">
                <div class="outstanding-banner__info">
                  <div class="outstanding-banner__title">
                    Outstanding balance: ${{ formatAmount(outstandingBalance) }}
                  </div>
                  <div v-if="pastDueSince" class="outstanding-banner__subtitle">
                    Past due since {{ formatInvoiceDate(pastDueSince) }}.
                  </div>
                </div>
                <v-btn
                  class="outstanding-banner__btn"
                  dark
                  :disabled="paymentMethodsLoading"
                  @click="openPayDialog"
                >
                  <v-icon left size="16">mdi-credit-card-outline</v-icon>
                  Pay Now
                </v-btn>
              </div>

              <v-card flat width="400" class="price-card">
                <v-card-text>
                  <v-card-title class="pa-0">
                    Total: ${{
                      formatAmount(
                        currentSubscription?.subscription?.totalAmount || 0
                      )
                    }}
                  </v-card-title>
                  <div
                    v-if="currentSubscription?.subscription?.currentPeriodEnd"
                    class="caption"
                  >
                    Next bill date:
                    {{
                      formatInvoiceDate(
                        currentSubscription?.subscription?.currentPeriodEnd
                      )
                    }}
                    <span
                      v-if="
                        currentSubscription?.subscription?.nextRenewalBreakdown
                      "
                    >
                      for
                      <template
                        v-if="
                          currentSubscription.subscription.nextRenewalBreakdown
                            .subtotal !==
                          currentSubscription.subscription.nextRenewalBreakdown
                            .total
                        "
                      >
                        <span
                          style="text-decoration: line-through; color: #d32f2f"
                        >
                          ${{
                            formatAmount(
                              currentSubscription.subscription
                                .nextRenewalBreakdown.subtotal
                            )
                          }}
                        </span>
                        / ${{
                          formatAmount(
                            currentSubscription.subscription
                              .nextRenewalBreakdown.total
                          )
                        }}
                      </template>
                      <template v-else>
                        ${{
                          formatAmount(
                            currentSubscription.subscription
                              .nextRenewalBreakdown.total
                          )
                        }}
                      </template>
                    </span>
                  </div>
                  <div
                    v-if="
                      currentSubscription.subscription.isPlanChangeScheduled
                    "
                    class="caption mt-1"
                  >
                    <v-icon size="12">mdi-calendar-clock</v-icon>
                    Plan change scheduled — switching to
                    <strong>{{ getScheduledPlanDisplayName() }}</strong>
                  </div>
                </v-card-text>
              </v-card>
            </div>
          </div>
        </v-card-text>
        <v-card-actions
          v-if="
            !subscriptionLoading &&
            currentSubscription &&
            currentSubscription.subscription
          "
          class="pb-6"
        >
          <v-btn
            class="primary"
            @click="openSubscriptionModal"
            :disabled="paymentMethodsLoading"
          >
            <v-icon left size="16">mdi-currency-usd</v-icon>
            Change Plan
          </v-btn>
        </v-card-actions>
      </v-card>
      <!-- <v-card>
        <v-card-title>Billing Contact</v-card-title>
        <v-card-text>
          <div>Billing Contact</div>
          <div>Email Address</div>
        </v-card-text>
        <v-card-actions>
          <v-btn class="primary">Update Subscription</v-btn>
        </v-card-actions>
      </v-card> -->
      <v-card class="mt-6">
        <v-card-title>Payment Methods</v-card-title>
        <v-card-text class="pb-6">
          <div class="d-flex align-center mb-6">
            <v-icon size="17" class="mr-1">mdi-lock</v-icon>
            Secure payments powered by
            <img
              src="@/assets/imgs/stripe.png"
              alt="Stripe"
              height="20px"
              class="ml-1"
            />
          </div>

          <!-- Loading State -->
          <div v-if="paymentMethodsLoading" class="text-center py-4">
            <v-progress-circular
              indeterminate
              color="grey lighten-1"
              width="2"
              size="30"
            ></v-progress-circular>
            <div class="mt-2 text-body-2 grey--text">
              Loading payment methods...
            </div>
          </div>

          <!-- Add Payment Method Component -->
          <add-payment-method
            v-if="showAddPaymentMethod"
            @cancel="handleAddPaymentCancel"
            @paymentMethodAdded="handlePaymentMethodAdded"
            class="mt-4"
          />

          <!-- Payment Cards - Hide when adding payment method -->
          <v-row v-if="!showAddPaymentMethod && !paymentMethodsLoading">
            <!-- Dynamic Payment Method Cards -->
            <v-col
              v-for="paymentMethod in validPaymentMethods"
              :key="paymentMethod.id"
              cols="12"
              sm="6"
              lg="4"
            >
              <v-card flat class="existing-payment-card">
                <div class="card-header">
                  <div class="card-brand">
                    {{ getCardBrandName(paymentMethod.card?.brand) }}
                  </div>
                  <div class="card-actions">
                    <!-- Status Indicators (Non-clickable) -->
                    <v-chip
                      v-if="paymentMethod.is_primary"
                      small
                      color="success"
                      text-color="white"
                      class="mr-2"
                    >
                      Primary
                    </v-chip>
                    <v-chip
                      v-if="paymentMethod.is_backup"
                      small
                      color="orange"
                      text-color="white"
                      class="mr-2"
                    >
                      Backup
                    </v-chip>

                    <!-- 3-Dot Menu for All Actions -->
                    <v-menu
                      offset-y
                      :value="openMenuId === paymentMethod.id"
                      @input="openMenuId = $event ? paymentMethod.id : null"
                      :close-on-content-click="false"
                      transition="slide-y-transition"
                    >
                      <template v-slot:activator="{ on, attrs }">
                        <v-btn
                          icon
                          small
                          class="menu-btn"
                          v-bind="attrs"
                          v-on="on"
                        >
                          <v-icon size="16" color="grey">
                            mdi-dots-vertical
                          </v-icon>
                        </v-btn>
                      </template>
                      <v-list dense>
                        <!-- Status Change Options -->
                        <v-list-item
                          v-if="
                            !paymentMethod.is_primary &&
                            validPaymentMethods.length > 1
                          "
                          @click="
                            updatePaymentMethodStatus(
                              paymentMethod.id,
                              'primary'
                            )
                          "
                          :disabled="
                            processingPaymentMethodId === paymentMethod.id
                          "
                        >
                          <v-list-item-icon>
                            <v-progress-circular
                              v-if="
                                processingPaymentMethodId ===
                                  paymentMethod.id &&
                                currentAction === 'primary'
                              "
                              indeterminate
                              size="16"
                              width="2"
                              color="success"
                            ></v-progress-circular>
                            <v-icon v-else color="success" size="16">
                              mdi-star
                            </v-icon>
                          </v-list-item-icon>
                          <v-list-item-content>
                            <v-list-item-title>
                              Set as Primary
                            </v-list-item-title>
                          </v-list-item-content>
                        </v-list-item>

                        <v-list-item
                          v-if="
                            !paymentMethod.is_backup &&
                            validPaymentMethods.length > 1
                          "
                          @click="
                            updatePaymentMethodStatus(
                              paymentMethod.id,
                              'backup'
                            )
                          "
                          :disabled="
                            processingPaymentMethodId === paymentMethod.id
                          "
                        >
                          <v-list-item-icon>
                            <v-progress-circular
                              v-if="
                                processingPaymentMethodId ===
                                  paymentMethod.id && currentAction === 'backup'
                              "
                              indeterminate
                              size="16"
                              width="2"
                              color="orange"
                            ></v-progress-circular>
                            <v-icon v-else color="orange" size="16">
                              mdi-shield
                            </v-icon>
                          </v-list-item-icon>
                          <v-list-item-content>
                            <v-list-item-title>Set as Backup</v-list-item-title>
                          </v-list-item-content>
                        </v-list-item>

                        <!-- Divider if there are status options -->
                        <v-divider
                          v-if="
                            validPaymentMethods.length > 1 &&
                            (!paymentMethod.is_primary ||
                              !paymentMethod.is_backup)
                          "
                        ></v-divider>

                        <!-- Delete Option -->
                        <v-list-item
                          @click="openDeleteDialog(paymentMethod)"
                          :disabled="
                            processingPaymentMethodId === paymentMethod.id
                          "
                        >
                          <v-list-item-icon>
                            <v-progress-circular
                              v-if="
                                processingPaymentMethodId ===
                                  paymentMethod.id && currentAction === 'delete'
                              "
                              indeterminate
                              size="16"
                              width="2"
                              color="error"
                            ></v-progress-circular>
                            <v-icon v-else color="error" size="16">
                              mdi-trash-can-outline
                            </v-icon>
                          </v-list-item-icon>
                          <v-list-item-content>
                            <v-list-item-title>Delete Card</v-list-item-title>
                          </v-list-item-content>
                        </v-list-item>
                      </v-list>
                    </v-menu>
                  </div>
                </div>
                <div class="card-number">
                  {{ formatCardNumber(paymentMethod.card?.last4) }}
                </div>
                <div class="card-expiry">
                  Valid Thru:
                  {{
                    formatExpiryDate(
                      paymentMethod.card?.exp_month,
                      paymentMethod.card?.exp_year
                    )
                  }}
                </div>
              </v-card>
            </v-col>

            <!-- Add Card Button - Always show at the end -->
            <v-col cols="12" sm="6" lg="4">
              <v-card
                flat
                class="existing-add-card"
                @click="showAddPaymentMethod = true"
              >
                <div class="add-card-content">
                  <v-icon size="24" color="grey">mdi-plus</v-icon>
                  <div class="add-card-text">Add card</div>
                </div>
              </v-card>
            </v-col>
          </v-row>
        </v-card-text>
      </v-card>
      <v-card class="mt-6">
        <v-card-title class="d-flex align-center">
          <span>Billing History</span>
          <v-spacer></v-spacer>
          <v-select
            v-model="billingHistoryFilter"
            :items="billingFilterOptions"
            item-text="text"
            item-value="value"
            outlined
            dense
            hide-details
            class="billing-filter-select"
            @change="fetchBillingHistory"
          ></v-select>
        </v-card-title>
        <v-card-text>
          <!-- Loading State -->
          <div v-if="billingHistoryLoading" class="text-center py-4">
            <v-progress-circular
              indeterminate
              color="primary"
            ></v-progress-circular>
            <div class="mt-2 text-body-2 grey--text">
              Loading billing history...
            </div>
          </div>

          <v-list v-else>
            <!-- No Invoices State -->
            <div v-if="billingHistory.length === 0" class="text-center py-8">
              <v-icon size="48" color="grey lighten-1" class="mb-3">
                mdi-receipt-text-outline
              </v-icon>
              <div class="text-body-1 grey--text">No invoices found</div>
            </div>

            <!-- Invoice List -->
            <v-list-item v-for="invoice in billingHistory" :key="invoice.id">
              <v-list-item-content>
                <v-list-item-title>
                  Invoice #{{ invoice.invoiceNumber }}
                </v-list-item-title>
                <v-list-item-subtitle>
                  Date: {{ formatInvoiceDate(invoice.transactionDate) }}
                </v-list-item-subtitle>
              </v-list-item-content>
              <v-list-item-content class="text-right">
                <v-list-item-title>
                  ${{ formatInvoiceAmount(invoice.amount) }}
                </v-list-item-title>
                <v-list-item-subtitle>
                  <v-chip
                    v-if="isInvoiceOverdue(invoice.status)"
                    x-small
                    color="error"
                    text-color="white"
                  >
                    Overdue
                  </v-chip>
                  <template v-else>
                    Status: {{ formatInvoiceStatus(invoice.status) }}
                  </template>
                </v-list-item-subtitle>
              </v-list-item-content>
              <v-list-item-action>
                <v-btn text small @click="downloadInvoice(invoice)">
                  Download
                </v-btn>
              </v-list-item-action>
            </v-list-item>
          </v-list>
        </v-card-text>
      </v-card>
    </v-card-text>

    <!-- Subscription Modal -->
    <subscription-modal
      ref="subscriptionModal"
      @subscriptionChanged="handleSubscriptionChanged"
      @paymentMethodAdded="handlePaymentMethodsSync"
      @close="handleSubscriptionModalClosed"
    />

    <!-- Pay Outstanding Balance Dialog -->
    <v-dialog v-model="payDialog" max-width="460" persistent>
      <v-card>
        <v-card-title class="pb-0">Pay Outstanding Balance</v-card-title>
        <v-card-text>
          <div class="mb-4">
            Amount due:
            <strong>${{ formatAmount(outstandingBalance) }}</strong>
          </div>

          <!-- Choose an existing payment method -->
          <template v-if="!showAddCardInPayDialog">
            <div
              v-if="validPaymentMethods.length"
              class="grey--text text--darken-1 mb-1"
            >
              Choose a payment method to charge:
            </div>
            <div v-else class="text-body-2 grey--text text--darken-1 mb-1">
              No saved payment methods. Add one to continue.
            </div>

            <v-radio-group
              v-model="selectedPayMethodId"
              hide-details
              class="mt-1"
              :disabled="payProcessing"
            >
              <v-radio
                v-for="pm in validPaymentMethods"
                :key="pm.id"
                :value="pm.id"
              >
                <template v-slot:label>
                  <span class="d-flex align-center">
                    {{ getCardBrandName(pm.card?.brand) }} ••••
                    {{ pm.card?.last4 }}
                    <v-chip
                      v-if="pm.is_primary"
                      x-small
                      color="success"
                      text-color="white"
                      class="ml-2"
                    >
                      Primary
                    </v-chip>
                  </span>
                </template>
              </v-radio>
            </v-radio-group>

            <v-btn
              depressed
              class="mt-4"
              :disabled="payProcessing"
              @click="showAddCardInPayDialog = true"
            >
              <v-icon left size="16">mdi-plus</v-icon>
              Add another payment method
            </v-btn>
          </template>

          <!-- Add a new card inline -->
          <add-payment-method
            v-else
            class="mt-2"
            @cancel="showAddCardInPayDialog = false"
            @paymentMethodAdded="handlePayDialogCardAdded"
          />
        </v-card-text>

        <v-card-actions v-if="!showAddCardInPayDialog" class="px-6 pb-4 pt-4">
          <v-spacer></v-spacer>
          <v-btn
            color="primary"
            :loading="payProcessing"
            :disabled="!selectedPayMethodId || payProcessing"
            @click="payOutstandingBalance"
          >
            Pay ${{ formatAmount(outstandingBalance) }}
          </v-btn>
          <v-btn text :disabled="payProcessing" @click="payDialog = false">
            Cancel
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Delete Payment Method Dialog -->
    <dialog-delete-item
      ref="deletePaymentMethodModal"
      item="Payment Method"
      :body-text="`This will remove the payment method ending in ${
        paymentMethodToDelete?.card?.last4 || '****'
      } from your account.`"
      :is-loading="processingPaymentMethodId === paymentMethodToDelete?.id"
      @remove="confirmDeletePaymentMethod"
    />
  </v-card>
</template>

<script>
  import { globalErrorShow } from '@/utils/utils';
  import { mapGetters } from 'vuex';
  import AddPaymentMethod from './AddPaymentMethod.vue';
  import SubscriptionModal from './SubscriptionModal.vue';
  import DialogDeleteItem from '../DialogDeleteItem.vue';

  export default {
    components: {
      AddPaymentMethod,
      SubscriptionModal,
      DialogDeleteItem,
    },
    data() {
      return {
        users: [],
        activeUsersCount: 0,
        inActiveUsersCount: 0,
        totalUsersCount: 0,
        showAddPaymentMethod: false,
        paymentMethods: [],
        paymentMethodsLoading: false,
        paymentMethodToDelete: null,
        deletingPaymentMethod: false,
        updatingPaymentMethod: false,
        processingPaymentMethodId: null,
        openMenuId: null,
        currentAction: null,
        billingHistoryFilter: 'last_6_months',
        payDialog: false,
        selectedPayMethodId: null,
        payProcessing: false,
        showAddCardInPayDialog: false,
        currentSubscription: null,
        subscriptionLoading: false,
        billingHistoryLoading: false,
        billingHistory: [],
      };
    },
    mounted() {
      this.getStoreUsers();
      this.getBarData();
      this.fetchPaymentMethods();
      this.fetchCurrentSubscription();
      this.fetchBillingHistory();

      // Deep link: /account?tab=billing&manageplan=true opens the plan modal directly.
      // The flag stays in the URL while the modal is open and is removed on close.
      if (this.$route.query.manageplan === 'true') {
        this.$nextTick(() => this.openSubscriptionModal());
      }
    },
    computed: {
      ...mapGetters(['storeId', 'store', 'isMultiStoreEnabled']),
      currentPlan() {
        if (this.currentSubscription && this.currentSubscription.subscription) {
          const planId = this.currentSubscription.subscription.metadata?.planId;
          return planId ? parseInt(planId) : null;
        }
        return null;
      },
      permittedUsers() {
        return this.store?.permittedUsers || 0;
      },
      permittedLocations() {
        return this.store?.permittedLocations || 0;
      },
      billingTier() {
        const total = this.totalUsersCount || 0;
        return total === 0 ? 1000 : Math.ceil(total / 1000) * 1000;
      },

      freeCount() {
        return this.billingTier - this.totalUsersCount;
      },

      adminDiscount() {
        return this.store?.adminDiscount || 0;
      },

      outstandingBalance() {
        return this.currentSubscription?.subscription?.outstandingBalance || 0;
      },

      hasOutstandingBalance() {
        return this.outstandingBalance > 0;
      },

      pastDueSince() {
        return this.currentSubscription?.subscription?.pastDueSince || null;
      },

      validPaymentMethods() {
        const filtered = this.paymentMethods.filter(
          (pm) => pm && pm.id && pm.card
        );

        // Sort payment methods: primary first, then backup, then others
        return filtered.sort((a, b) => {
          if (a.is_primary && !b.is_primary) return -1;
          if (!a.is_primary && b.is_primary) return 1;
          if (a.is_backup && !b.is_backup) return -1;
          if (!a.is_backup && b.is_backup) return 1;
          return 0;
        });
      },

      billingFilterOptions() {
        return [
          { text: 'All Time', value: 'all_time' },
          { text: 'Current Month', value: 'current_month' },
          { text: 'Last 6 Months', value: 'last_6_months' },
          { text: 'This Year', value: 'this_year' },
        ];
      },

      series() {
        return [
          {
            name: 'Active',
            data: [this.activeUsersCount],
          },
          {
            name: 'Inactive',
            data: [this.inActiveUsersCount],
          },
          {
            name: 'Left',
            data: [this.freeCount],
          },
        ];
      },

      chartOptions() {
        return {
          chart: {
            stacked: true,
            stackType: 'normal',
            toolbar: { show: true },
          },

          plotOptions: {
            bar: {
              horizontal: true,
              barHeight: '70%',
              dataLabels: {
                position: 'center',
              },
            },
          },

          xaxis: {
            max: this.billingTier,
            labels: { show: false },
            axisBorder: { show: false },
            axisTicks: { show: false },
          },

          yaxis: { show: false },

          grid: { show: false },

          legend: { show: false },

          tooltip: {
            x: {
              show: false,
            },
            y: {
              formatter: (val) => `${val} customers`,
            },
          },

          colors: ['#1bd902', '#a14040', '#a69797'],

          fill: {
            type: 'solid',
          },

          stroke: {
            width: 1,
            colors: ['#333'],
          },

          dataLabels: {
            enabled: true,
            formatter: (val) => (val > 0 ? val : ''),
            style: {
              colors: ['#fff'],
              fontSize: '12px',
              fontWeight: 600,
            },
          },
        };
      },
    },
    methods: {
      launchPortal(url) {
        window.open(url, '_blank', 'noreferrer');
        this.close();
      },
      getPlanDisplayName() {
        if (!this.currentSubscription?.subscription) return '';

        const subscription = this.currentSubscription.subscription;

        // Define tier mappings (same as SubscriptionModal)
        const tierDefinitions = {
          freemium: 'Free',
          business: 'Business',
          premier: 'Premier',
          concierge: 'Concierge',
          scale: 'Scale',
        };

        if (subscription.planType) {
          const planType = subscription.planType.toLowerCase();
          if (tierDefinitions[planType]) {
            return tierDefinitions[planType];
          }
        }

        const planName = subscription.planName;
        if (!planName) return '';

        const nameLower = planName.toLowerCase();
        for (const key in tierDefinitions) {
          if (nameLower.includes(key)) {
            return tierDefinitions[key];
          }
        }

        return planName;
      },

      getScheduledPlanDisplayName() {
        const sub = this.currentSubscription?.subscription;
        if (!sub) return '';

        const tierDefinitions = {
          freemium: 'Free',
          business: 'Business',
          premier: 'Premier',
          concierge: 'Concierge',
        };

        if (sub.scheduledPlanType) {
          const mapped = tierDefinitions[sub.scheduledPlanType.toLowerCase()];
          if (mapped) return mapped;
        }

        return sub.scheduledPlanName || '';
      },
      async getBarData() {
        const vm = this;
        try {
          const resp = await vm.$http.get(`/customers/users/${vm.storeId}`);
          vm.activeUsersCount = resp.data.active;
          vm.inActiveUsersCount = resp.data.inactive;
          vm.totalUsersCount = resp.data.total;
        } catch (error) {
          globalErrorShow(vm, error);
        }
      },
      async getStoreUsers() {
        const vm = this;
        try {
          const resp = await vm.$http.get(
            `/stores/users/${vm.storeId}?includeDisabledUsers=true`
          );
          let filteredData = [];

          resp.data.forEach((el) => {
            let obj = {};
            obj['name'] =
              el.user_metadata.firstName + ' ' + el.user_metadata.lastName;
            obj['firstName'] = el.user_metadata.firstName;
            obj['lastName'] = el.user_metadata.lastName;
            obj['email'] = el.email;
            obj['id'] = el.user_id;
            obj['avatar'] = el.picture;
            obj['noAvatar'] = el.user_metadata.firstName
              .substring(0, 2)
              .toUpperCase();
            obj['type'] = '';
            if (
              el.app_metadata.roles &&
              (el.app_metadata.roles[0] === 'mtmproStoreAdmin' ||
                el.app_metadata.roles[0] === 'mtmproGlobalAdmin')
            ) {
              obj.type = 'Admin';
            } else if (
              el.app_metadata.roles &&
              el.app_metadata.roles[0] === 'mtmproStoreOwner'
            ) {
              obj.type = 'Owner';
            } else if (
              el.app_metadata.roles &&
              el.app_metadata.roles[0] === 'mtmproStoreUser'
            ) {
              obj.type = 'Associate';
            } else {
              obj.type = 'Other';
            }
            obj['isActive'] =
              obj.type !== 'Associate' ? true : el.isActive ? true : false;
            obj.isOrderSubmission = el.isOrderSubmission;
            obj.hasFullAccess = el.hasFullAccess;
            obj.blocked = el.blocked ? true : false;
            filteredData.push(obj);
          });

          vm.users = filteredData.filter((el) => !el.blocked);
          vm.diabledUsers = filteredData.filter((el) => el.blocked);
        } catch (error) {
          globalErrorShow(vm, error);
        }
      },
      getFabricAddonStatus() {
        // Check if Fabric PO is enabled in store
        const isPOEnabled = this.store?.isPOEnabled || false;

        if (!isPOEnabled) {
          return 'Disabled';
        }

        // If enabled, check if it's included with plan
        const metadata = this.currentSubscription?.subscription?.metadata;
        if (metadata?.fabricAddonIncludedInPlan === 'true') {
          return 'Included with plan';
        }

        return 'Enabled';
      },
      handleAddPaymentCancel() {
        // Handle when user cancels adding payment method
        console.log('Payment method addition cancelled');
        this.showAddPaymentMethod = false;
      },
      async handlePaymentMethodAdded(paymentMethod) {
        // Handle successful payment method addition

        const obj = {
          message: 'Payment method added successfully',
          color: 'success',
        };
        this.$root.openSnackbar(obj);

        this.showAddPaymentMethod = false;

        // Refresh payment methods list
        this.fetchPaymentMethods();

        // Only re-fetch subscription and billing history if a subscription exists
        // and has a payment issue — Stripe may retry the charge and resolve the status
        const sub = this.currentSubscription?.subscription;
        if (sub && (sub.status === 'past_due' || sub.status === 'incomplete')) {
          // Poll up to 4 times (at 2s, 4s, 8s, 16s) waiting for backend to reflect
          // Stripe's payment retry result before updating InternalApp's warning bar
          await this.pollSubscriptionUntilActive();
        }
      },
      toggleAddPaymentMethod() {
        this.showAddPaymentMethod = !this.showAddPaymentMethod;
      },
      openSubscriptionModal() {
        this.showAddPaymentMethod = false;
        this.$refs.subscriptionModal.open();
        // Reflect the open modal in the URL so it can be copied / deep-linked back.
        if (this.$route.query.manageplan !== 'true') {
          this.$router
            .replace({
              query: {
                ...this.$route.query,
                tab: 'billing',
                manageplan: 'true',
              },
            })
            .catch(() => {});
        }
      },

      handleSubscriptionModalClosed() {
        // Drop the flag from the URL when the modal closes.
        if (this.$route.query.manageplan) {
          const query = { ...this.$route.query };
          delete query.manageplan;
          this.$router.replace({ query }).catch(() => {});
        }
      },
      handleSubscriptionChanged(subscriptionData) {
        this.fetchCurrentSubscription();
        this.fetchBillingHistory();
      },
      openPayDialog() {
        this.showAddCardInPayDialog = false;
        // Pre-select the primary card, falling back to the first available.
        const primary = this.validPaymentMethods.find((pm) => pm.is_primary);
        this.selectedPayMethodId =
          (primary && primary.id) ||
          (this.validPaymentMethods[0] && this.validPaymentMethods[0].id) ||
          null;
        // No saved cards — jump straight to the add-card step.
        if (!this.validPaymentMethods.length) {
          this.showAddCardInPayDialog = true;
        }
        this.payDialog = true;
      },
      async payOutstandingBalance() {
        const vm = this;
        if (!vm.selectedPayMethodId) return;
        vm.payProcessing = true;

        try {
          const resp = await vm.$http.post(
            `/stripe/pay-outstanding/${vm.storeId}`,
            { paymentMethodId: vm.selectedPayMethodId }
          );

          if (resp.data && resp.data.success) {
            // Response carries refreshed subscription data; sync Vuex so
            // InternalApp's warning bar reacts immediately.
            if (resp.data.data) {
              vm.currentSubscription = resp.data.data;
              vm.$store.commit('setCurrentSubscription', resp.data.data);
            } else {
              await vm.fetchCurrentSubscription();
            }
            vm.$root.openSnackbar({
              message: 'Payment successful',
              color: 'success',
            });
            vm.payDialog = false;
            vm.fetchBillingHistory();
            vm.fetchPaymentMethods();
          } else {
            vm.$root.openSnackbar({
              message: (resp.data && resp.data.message) || 'Payment failed',
              color: 'error',
              timeout: 6000,
            });
            // Reflect any partial change (e.g. some invoices paid).
            if (resp.data && resp.data.data) {
              vm.currentSubscription = resp.data.data;
              vm.$store.commit('setCurrentSubscription', resp.data.data);
            } else {
              await vm.fetchCurrentSubscription();
            }
          }
        } catch (error) {
          globalErrorShow(vm, error);
        } finally {
          vm.payProcessing = false;
        }
      },
      async handlePayDialogCardAdded() {
        // Adding a card already triggers the backend to pay open invoices when
        // the subscription is past_due. Refresh, then close if the balance
        // cleared — otherwise pre-select the new (now primary) card for retry.
        this.$root.openSnackbar({
          message: 'Payment method added',
          color: 'success',
        });
        this.showAddCardInPayDialog = false;
        await this.fetchPaymentMethods();
        await this.pollSubscriptionUntilActive();
        this.fetchBillingHistory();

        if (!this.hasOutstandingBalance) {
          this.payDialog = false;
        } else {
          const primary = this.validPaymentMethods.find((pm) => pm.is_primary);
          this.selectedPayMethodId =
            (primary && primary.id) ||
            (this.validPaymentMethods[0] && this.validPaymentMethods[0].id) ||
            this.selectedPayMethodId;
        }
      },
      // Polls the subscription endpoint after a payment method action,
      // waiting for Stripe's retry to resolve past_due/incomplete status.
      async pollSubscriptionUntilActive(maxAttempts = 2, delay = 2000) {
        for (let attempt = 1; attempt <= maxAttempts; attempt++) {
          await new Promise((resolve) => setTimeout(resolve, delay));
          await this.fetchCurrentSubscription();
          const status = this.currentSubscription?.subscription?.status;
          if (status && status !== 'past_due' && status !== 'incomplete') {
            this.fetchBillingHistory();
            return;
          }
        }
      },
      handlePaymentMethodsSync(updatedMethods) {
        if (Array.isArray(updatedMethods)) {
          this.paymentMethods = updatedMethods;
        }
      },
      async fetchCurrentSubscription() {
        const vm = this;
        vm.subscriptionLoading = true;

        try {
          const resp = await vm.$http.get(
            `/stripe/subscriptions/${vm.storeId}`
          );

          if (resp.data && resp.data.data) {
            vm.currentSubscription = resp.data.data;
            // Keep Vuex store in sync so InternalApp's banner reacts immediately
            vm.$store.commit('setCurrentSubscription', resp.data.data);
          }
        } catch (error) {
          const obj = {
            message: 'Failed to load subscription',
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        } finally {
          vm.subscriptionLoading = false;
        }
      },
      async fetchBillingHistory() {
        const vm = this;
        vm.billingHistoryLoading = true;

        try {
          const resp = await vm.$http.get(
            `/stripe/invoices/${vm.storeId}?range=${vm.billingHistoryFilter}`
          );

          if (resp.data && resp.data.data) {
            vm.billingHistory = Array.isArray(resp.data.data)
              ? resp.data.data
              : [];
          } else {
            vm.billingHistory = [];
          }
        } catch (error) {
          const obj = {
            message: 'Failed to load billing history',
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
          vm.billingHistory = [];
        } finally {
          vm.billingHistoryLoading = false;
        }
      },
      async fetchPaymentMethods() {
        const vm = this;
        vm.paymentMethodsLoading = true;

        try {
          const resp = await vm.$http.get(
            `/stripe/payment-methods/${vm.storeId}`
          );

          if (resp.data && resp.data.data) {
            vm.paymentMethods = Array.isArray(resp.data.data)
              ? resp.data.data
              : [];
          } else {
            vm.paymentMethods = [];
          }
        } catch (error) {
          console.error('Error fetching payment methods:', error);
          const obj = {
            message: 'Failed to load payment methods',
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
          vm.paymentMethods = [];
        } finally {
          vm.paymentMethodsLoading = false;
        }
      },
      async deletePaymentMethod(paymentMethodId) {
        const vm = this;
        vm.processingPaymentMethodId = paymentMethodId;

        try {
          await vm.$http.delete(
            `/stripe/payment-methods/${vm.storeId}/${paymentMethodId}`
          );

          const obj = {
            message: 'Payment method removed successfully',
            color: 'success',
          };
          vm.$root.openSnackbar(obj);

          vm.$refs.deletePaymentMethodModal.cancel();
          vm.paymentMethodToDelete = null;

          // Refresh payment methods list
          vm.fetchPaymentMethods();
        } catch (error) {
          console.error('Error deleting payment method:', error);
          const obj = {
            message: 'Failed to remove payment method',
            color: 'error',
          };
          vm.$root.openSnackbar(obj);
        } finally {
          vm.processingPaymentMethodId = null;
          vm.currentAction = null;
        }
      },
      openDeleteDialog(paymentMethod) {
        // Block deletion if active subscription and this is the only card
        if (
          this.currentSubscription?.subscription &&
          this.validPaymentMethods.length === 1
        ) {
          const obj = {
            message:
              'You have an active subscription. Please add another card before deleting this one.',
            color: 'warning',
            timeout: 5000,
          };
          this.$root.openSnackbar(obj);
          this.openMenuId = null;
          return;
        }

        this.paymentMethodToDelete = paymentMethod;
        this.currentAction = 'delete';
        const cardInfo = `${this.getCardBrandName(
          paymentMethod.card?.brand
        )} ending in ${paymentMethod.card?.last4}`;
        this.$refs.deletePaymentMethodModal.open(cardInfo);
        this.openMenuId = null;
      },
      confirmDeletePaymentMethod() {
        if (this.paymentMethodToDelete) {
          // Don't close the dialog here - let the deletePaymentMethod handle it
          this.deletePaymentMethod(this.paymentMethodToDelete.id);
        }
      },
      async updatePaymentMethodStatus(paymentMethodId, status) {
        const vm = this;
        vm.processingPaymentMethodId = paymentMethodId;
        vm.currentAction = status; // Track which action is being performed

        try {
          let payload = {};

          if (status === 'primary') {
            payload.is_primary = true;
          } else if (status === 'backup') {
            payload.is_backup = true;
          }

          await vm.$http.put(
            `/stripe/payment-methods/${vm.storeId}/${paymentMethodId}`,
            payload
          );

          const statusMessages = {
            primary: 'Payment method set as primary',
            backup: 'Payment method set as backup',
          };

          const obj = {
            message: statusMessages[status],
            color: 'success',
          };
          vm.$root.openSnackbar(obj);

          // Close menu only on success
          vm.openMenuId = null;

          // Refresh payment methods list
          vm.fetchPaymentMethods();

          // Only re-fetch subscription and billing history if a subscription exists
          // and has a payment issue — setting a new primary may trigger Stripe to retry the charge
          const sub = vm.currentSubscription?.subscription;
          if (
            sub &&
            (sub.status === 'past_due' || sub.status === 'incomplete')
          ) {
            await vm.pollSubscriptionUntilActive();
          }
        } catch (error) {
          console.error('Error updating payment method status:', error);
          const obj = {
            message: 'Failed to update payment method status',
            color: 'error',
          };
          vm.$root.openSnackbar(obj);

          // Don't close menu on error - let user see the error and try again
        } finally {
          vm.processingPaymentMethodId = null;
          vm.currentAction = null;
        }
      },
      formatCardNumber(last4) {
        if (!last4) return '**** **** **** ****';
        return `**** **** **** ${last4}`;
      },
      formatExpiryDate(expMonth, expYear) {
        if (!expMonth || !expYear) return 'N/A';
        return `${expMonth}/${expYear}`;
      },
      getCardBrandName(brand) {
        if (!brand) return 'Card';

        const brandNames = {
          visa: 'Visa',
          mastercard: 'Mastercard',
          amex: 'American Express',
          discover: 'Discover',
          diners: 'Diners Club',
          jcb: 'JCB',
          unionpay: 'UnionPay',
        };
        return (
          brandNames[brand] || brand.charAt(0).toUpperCase() + brand.slice(1)
        );
      },
      formatInvoiceAmount(amountInCents) {
        if (!amountInCents) return '0.00';
        return (amountInCents / 100).toFixed(2);
      },
      formatAmount(amountInCents) {
        if (!amountInCents) return '0.00';
        return (amountInCents / 100).toFixed(2);
      },
      formatInvoiceDate(dateString) {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const year = date.getFullYear();
        return `${month}/${day}/${year}`;
      },
      isInvoiceOverdue(status) {
        return String(status || '').toLowerCase() === 'open';
      },
      formatInvoiceStatus(status) {
        if (!status) return '';
        return status.charAt(0).toUpperCase() + status.slice(1);
      },
      downloadInvoice(invoice) {
        if (invoice.invoiceUrl) {
          window.open(invoice.invoiceUrl, '_blank', 'noopener,noreferrer');
        } else {
          const obj = {
            message: 'Invoice URL not available',
            color: 'warning',
          };
          this.$root.openSnackbar(obj);
        }
      },
    },
  };
</script>

<style lang="scss" scoped>
  .no-subscription-card {
    border: 3px solid var(--v-error-base);
  }
  /* Main Bar Container */
  .legend {
    width: 22px;
    height: 14px;
    border: 1px solid #333;
  }

  .legend.active {
    background: #1bd902;
  }

  .legend.inactive {
    background: #a14040;
  }

  .legend.free {
    background: #a69797;
  }

  /* Existing Cards Styling */
  .existing-payment-card {
    background: linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%);
    border-radius: 16px;
    padding: 20px;
    color: white;
    height: 160px;
    width: 100%;
    max-width: 300px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
    transition:
      transform 0.2s ease,
      box-shadow 0.2s ease;
    margin: 0 auto;
    position: relative;
  }

  .existing-payment-card:hover {
    transform: translateY(-4px);
    box-shadow: 0 12px 32px rgba(0, 0, 0, 0.4);
  }

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 16px;
    flex-wrap: nowrap; /* Don't wrap on small screens */
    gap: 8px;
  }

  .card-actions {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 4px;
    flex-shrink: 0; /* Prevent actions from shrinking */
  }

  .delete-btn {
    opacity: 0;
    transition: opacity 0.2s ease;
    cursor: pointer;
  }

  .delete-btn:hover {
    background-color: rgba(244, 67, 54, 0.1) !important;
  }

  .existing-payment-card:hover .delete-btn {
    opacity: 1;
  }

  .existing-visa-card {
    background: linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%);
    border-radius: 16px;
    padding: 20px;
    color: white;
    height: 160px;
    width: 100%;
    max-width: 300px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
    cursor: pointer;
    transition:
      transform 0.2s ease,
      box-shadow 0.2s ease;
    margin: 0 auto;
  }

  .existing-visa-card:hover {
    transform: translateY(-4px);
    box-shadow: 0 12px 32px rgba(0, 0, 0, 0.4);
  }

  .card-brand {
    font-size: 18px;
    font-weight: 700;
    letter-spacing: 1px;
    flex: 1;
    min-width: 0;
    white-space: nowrap; /* Keep text on one line */
    overflow: hidden; /* Hide overflow */
    text-overflow: ellipsis; /* Show ... for long text */
    margin-right: 8px; /* Space between brand and actions */
  }

  .card-number {
    font-size: 18px;
    font-weight: 500;
    letter-spacing: 2px;
    margin-bottom: 16px;
    font-family: 'Courier New', monospace;
  }

  .card-expiry {
    font-size: 12px;
    opacity: 0.9;
    font-weight: 400;
  }

  .existing-add-card {
    border: 2px dashed #ccc !important;
    border-radius: 16px;
    height: 160px;
    width: 100%;
    max-width: 300px;
    cursor: pointer;
    transition: all 0.2s ease;
    background: #fafafa;
    margin: 0 auto;
  }

  .existing-add-card:hover {
    border-color: #1976d2 !important;
    background: #f5f5f5;
    transform: translateY(-2px);
  }

  .add-card-content {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 100%;
  }

  .add-card-text {
    margin-top: 12px;
    color: #666;
    font-size: 14px;
    font-weight: 500;
  }
  .price-card::v-deep {
    background-color: #fafafa;
    border: 1px solid rgb(224 224 224);
    border-radius: $border-radius-root !important;
    margin-top: 12px;
  }

  .outstanding-banner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    max-width: 400px;
    margin-top: 12px;
    padding: 14px 16px;
    background-color: #fdf2f2;
    border-left: 4px solid #8a1c1c;
    border-radius: $border-radius-root;
  }

  .outstanding-banner__title {
    font-weight: 700;
    color: #8a1c1c;
    line-height: 1.3;
  }

  .outstanding-banner__subtitle {
    font-size: 13px;
    color: #8a1c1c;
    opacity: 0.85;
  }

  .outstanding-banner__btn.v-btn {
    background-color: #8a1c1c !important;
    color: #fff !important;
    flex-shrink: 0;
  }

  @media (max-width: 600px) {
    .outstanding-banner {
      flex-direction: column;
      align-items: stretch;
    }

    .outstanding-banner__btn.v-btn {
      width: 100%;
    }
  }

  /* Responsive adjustments */
  @media (max-width: 600px) {
    .existing-payment-card,
    .existing-visa-card,
    .existing-add-card {
      max-width: 100%;
      margin-bottom: 16px;
    }

    .existing-payment-card,
    .existing-visa-card {
      padding: 16px;
    }

    .card-number {
      font-size: 16px;
      letter-spacing: 1.5px;
    }

    .card-header {
      flex-direction: row; /* Keep horizontal layout */
      align-items: center; /* Center align items */
      gap: 8px;
    }

    .card-brand {
      font-size: 16px;
      flex: 1; /* Take available space */
      min-width: 0; /* Allow shrinking */
    }

    .card-actions {
      flex-shrink: 0; /* Don't shrink actions */
      flex-direction: row;
      align-items: center;
      gap: 4px;
    }

    .card-expiry {
      font-size: 11px;
    }

    .card-actions .v-chip {
      font-size: 10px;
      height: 20px;
    }

    .menu-btn {
      opacity: 1 !important;
    }
  }

  /* Extra small devices */
  @media (max-width: 400px) {
    .card-header {
      flex-direction: row; /* Keep horizontal layout */
      align-items: center;
      gap: 6px;
    }

    .card-brand {
      font-size: 14px;
      flex: 1;
      min-width: 0;
    }

    .card-actions {
      flex-shrink: 0;
      gap: 2px;
    }

    .card-actions .v-chip {
      font-size: 9px;
      height: 18px;
    }
  }

  .menu-btn {
    opacity: 1; /* Always visible */
    transition: opacity 0.2s ease;
    cursor: pointer;
  }

  .menu-btn:hover {
    background-color: rgba(158, 158, 158, 0.1) !important;
  }

  /* Responsive adjustments */
  @media (max-width: 600px) {
    .payment-card {
      min-height: 140px;
      padding: 16px;
    }

    .card-number {
      font-size: 18px;
    }

    .add-card-placeholder {
      min-height: 140px;
    }
  }
</style>

<style scoped>
  .billing-filter-select {
    max-width: 200px;
    min-width: 160px;
  }

  .billing-filter-select .v-input__control {
    min-height: 40px;
  }
</style>
