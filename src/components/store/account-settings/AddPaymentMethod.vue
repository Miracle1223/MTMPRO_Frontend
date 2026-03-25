<template>
  <v-card flat>
    <v-card-title v-if="!inline">Add Card Payment Method</v-card-title>
    <v-card-text class="px-6">
      <!-- Loading indicator -->
      <div v-if="!isStripeLoaded" class="text-center py-4">
        <v-progress-circular
          color="primary"
          indeterminate
          :size="40"
          :width="3"
        />
        <div class="mt-2 text-caption">Loading payment form...</div>
      </div>

      <!-- Stripe Elements -->
      <div v-show="isStripeLoaded">
        <!-- Card Number Row -->
        <v-row class="mb-4">
          <v-col cols="12">
            <div class="field-row">
              <label class="field-label">
                Card Number
                <span class="required">*</span>
              </label>
              <div
                id="card-number-element"
                class="stripe-field-input"
                :class="{ 'stripe-field-error': cardNumberError }"
              ></div>
              <div v-if="cardNumberError" class="stripe-error-message mt-1">
                {{ cardNumberError }}
              </div>
            </div>
          </v-col>
        </v-row>

        <!-- Expiry and CVC Row -->
        <div class="expiry-cvc-row mb-4">
          <div class="expiry-field">
            <div class="field-row">
              <label class="field-label">
                Expiry Date
                <span class="required">*</span>
              </label>
              <div
                id="card-expiry-element"
                class="stripe-field-input small-field"
                :class="{ 'stripe-field-error': cardExpiryError }"
              ></div>
              <div v-if="cardExpiryError" class="stripe-error-message mt-1">
                {{ cardExpiryError }}
              </div>
            </div>
          </div>

          <div class="cvc-field">
            <div class="field-row">
              <label class="field-label">
                CVC No
                <span class="required">*</span>
              </label>
              <div
                id="card-cvc-element"
                class="stripe-field-input small-field"
                :class="{ 'stripe-field-error': cardCvcError }"
              ></div>
              <div v-if="cardCvcError" class="stripe-error-message mt-1">
                {{ cardCvcError }}
              </div>
            </div>
          </div>
        </div>

        <!-- Divider Line -->
        <v-divider class="my-4"></v-divider>
      </div>
    </v-card-text>

    <v-card-actions v-if="!inline" class="px-6">
      <v-spacer></v-spacer>
      <v-btn text @click="cancel" :disabled="loading">Cancel</v-btn>
      <v-btn
        color="primary"
        @click="savePaymentMethod"
        :loading="loading"
        :disabled="!allFieldsComplete"
        elevation="0"
      >
        Save Card
      </v-btn>
    </v-card-actions>
  </v-card>
</template>

<script>
  import { stripePromise } from '@/plugins/stripe';

  export default {
    name: 'AddPaymentMethod',

    props: {
      inline: {
        type: Boolean,
        default: false,
      },
    },

    data() {
      return {
        loading: false,
        stripe: null,
        cardNumberElement: null,
        cardExpiryElement: null,
        cardCvcElement: null,
        cardNumberComplete: false,
        cardExpiryComplete: false,
        cardCvcComplete: false,
        cardNumberError: null,
        cardExpiryError: null,
        cardCvcError: null,
        isStripeLoaded: false,
      };
    },
    computed: {
      allFieldsComplete() {
        return (
          this.cardNumberComplete &&
          this.cardExpiryComplete &&
          this.cardCvcComplete
        );
      },
    },
    async mounted() {
      // Add multiple attempts to ensure Stripe loads properly
      let attempts = 0;
      const maxAttempts = 3;

      const tryInitialize = async () => {
        attempts++;
        try {
          await this.initializeStripe();
        } catch (error) {
          console.error(
            `Stripe initialization attempt ${attempts} failed:`,
            error
          );
          if (attempts < maxAttempts) {
            setTimeout(tryInitialize, 1000);
          }
        }
      };

      setTimeout(tryInitialize, 500);
    },
    beforeDestroy() {
      // Clean up Stripe elements
      if (this.cardNumberElement) this.cardNumberElement.unmount();
      if (this.cardExpiryElement) this.cardExpiryElement.unmount();
      if (this.cardCvcElement) this.cardCvcElement.unmount();
    },
    methods: {
      async initializeStripe() {
        try {
          console.log('Initializing Stripe...');
          this.stripe = await stripePromise;

          if (!this.stripe) {
            throw new Error('Failed to load Stripe');
          }

          console.log('Stripe loaded successfully');
          const elements = this.stripe.elements();

          // Common styling for all elements
          const elementStyles = {
            style: {
              base: {
                fontSize: '16px',
                color: '#424242',
                fontFamily: 'Roboto, sans-serif',
                fontWeight: '400',
                fontSmoothing: 'antialiased',
                '::placeholder': {
                  color: '#9e9e9e',
                },
              },
              invalid: {
                color: '#f44336',
                iconColor: '#f44336',
              },
            },
          };

          // Create separate elements
          console.log('Creating Stripe elements...');
          this.cardNumberElement = elements.create('cardNumber', {
            ...elementStyles,
            showIcon: true,
          });
          this.cardExpiryElement = elements.create('cardExpiry', elementStyles);
          this.cardCvcElement = elements.create('cardCvc', elementStyles);

          // Wait for next tick and then mount
          await this.$nextTick();

          // Check if elements exist before mounting
          const cardNumberEl = document.getElementById('card-number-element');
          const cardExpiryEl = document.getElementById('card-expiry-element');
          const cardCvcEl = document.getElementById('card-cvc-element');

          console.log('DOM elements found:', {
            cardNumber: !!cardNumberEl,
            cardExpiry: !!cardExpiryEl,
            cardCvc: !!cardCvcEl,
          });

          if (cardNumberEl && cardExpiryEl && cardCvcEl) {
            console.log('Mounting Stripe elements...');

            try {
              this.cardNumberElement.mount('#card-number-element');
              this.cardExpiryElement.mount('#card-expiry-element');
              this.cardCvcElement.mount('#card-cvc-element');

              this.isStripeLoaded = true;
              console.log('Stripe elements mounted successfully');

              // Add a small delay before setting up event listeners
              setTimeout(() => {
                // Listen for changes on card number
                this.cardNumberElement.on('change', (event) => {
                  console.log('Card number changed:', event);
                  this.cardNumberComplete = event.complete;
                  this.cardNumberError = event.error
                    ? event.error.message
                    : null;
                  this.$emit('cardComplete', this.allFieldsComplete);
                });

                // Listen for changes on expiry
                this.cardExpiryElement.on('change', (event) => {
                  console.log('Card expiry changed:', event);
                  this.cardExpiryComplete = event.complete;
                  this.cardExpiryError = event.error
                    ? event.error.message
                    : null;
                  this.$emit('cardComplete', this.allFieldsComplete);
                });

                // Listen for changes on CVC
                this.cardCvcElement.on('change', (event) => {
                  console.log('Card CVC changed:', event);
                  this.cardCvcComplete = event.complete;
                  this.cardCvcError = event.error ? event.error.message : null;
                  this.$emit('cardComplete', this.allFieldsComplete);
                });

                // Focus on the first field to test
                this.cardNumberElement.focus();
              }, 100);
            } catch (mountError) {
              console.error('Error mounting Stripe elements:', mountError);
              throw mountError;
            }
          } else {
            console.error('Stripe elements not found in DOM');
            const obj = {
              message: 'Failed to find payment form elements',
              color: 'error',
            };
            this.$root.openSnackbar(obj);
          }
        } catch (error) {
          console.error('Error initializing Stripe:', error);
          const obj = {
            message: 'Failed to initialize payment system',
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        }
      },

      cancel() {
        this.resetForm();
        this.$emit('cancel');
      },

      resetForm() {
        this.cardNumberComplete = false;
        this.cardExpiryComplete = false;
        this.cardCvcComplete = false;
        this.cardNumberError = null;
        this.cardExpiryError = null;
        this.cardCvcError = null;
        this.loading = false;

        // Clear the elements
        if (this.cardNumberElement) this.cardNumberElement.clear();
        if (this.cardExpiryElement) this.cardExpiryElement.clear();
        if (this.cardCvcElement) this.cardCvcElement.clear();
      },

      async savePaymentMethod() {
        console.log('Save button clicked!');
        console.log('Field completion status:', {
          cardNumber: this.cardNumberComplete,
          cardExpiry: this.cardExpiryComplete,
          cardCvc: this.cardCvcComplete,
          allComplete: this.allFieldsComplete,
        });

        if (!this.allFieldsComplete) {
          console.log('Fields not complete, cannot save');
          const obj = {
            message: 'Please complete all card fields',
            color: 'warning',
          };
          this.$root.openSnackbar(obj);
          return;
        }

        this.loading = true;
        console.log('Starting payment method creation...');

        try {
          // Create payment method with Stripe using card number element
          console.log('Creating payment method with Stripe...');
          const { error, paymentMethod } =
            await this.stripe.createPaymentMethod({
              type: 'card',
              card: this.cardNumberElement,
            });

          if (error) {
            console.error('Stripe error:', error);
            throw new Error(error.message);
          }

          // Send payment method to your backend
          await this.sendPaymentMethodToBackend(paymentMethod);

          this.$emit('paymentMethodAdded', paymentMethod);
          this.resetForm();
        } catch (error) {
          console.error('Error saving payment method:', error);
          const obj = {
            message: error.message || 'Failed to save payment method',
            color: 'error',
          };
          this.$root.openSnackbar(obj);
        } finally {
          this.loading = false;
          console.log('Save process completed');
        }
      },

      async sendPaymentMethodToBackend(paymentMethod) {
        if (!paymentMethod || !paymentMethod.id) {
          throw new Error('Invalid payment method - missing ID');
        }

        const payload = {
          paymentMethodId: paymentMethod.id,
        };

        try {
          const response = await this.$http.post(
            `/stripe/payment-methods/${this.$store.getters.storeId}`,
            payload
          );

          if (response.data && response.data.success === false) {
            throw new Error(
              response.data.message || 'Unable to save card. Please try again.'
            );
          }
        } catch (error) {
          throw new Error(
            error.message || 'Failed to save payment method to server'
          );
        }
      },
    },
  };
</script>

<style scoped>
  .field-row {
    margin-bottom: 16px;
  }

  .field-label {
    font-size: 14px;
    color: rgba(0, 0, 0, 0.87);
    margin-bottom: 8px;
    display: block;
    font-weight: 500;
  }

  /* Style the required asterisk */
  .required {
    color: #f44336;
    font-weight: bold;
    margin-left: 2px;
  }

  /* Flexbox layout for expiry and CVC */
  .expiry-cvc-row {
    display: flex;
    gap: 20px;
    flex-wrap: wrap;
  }

  .expiry-field,
  .cvc-field {
    flex: 0 0 auto;
    min-width: 140px;
  }

  .expiry-field {
    width: 160px;
  }

  .cvc-field {
    width: 120px;
  }

  /* Mobile responsive */
  @media (max-width: 600px) {
    .expiry-cvc-row {
      flex-direction: column;
      gap: 16px;
    }

    .expiry-field,
    .cvc-field {
      width: 100%;
      max-width: none;
    }
  }

  .stripe-field-input {
    border: 1px solid rgba(0, 0, 0, 0.38);
    border-radius: 4px;
    padding: 16px;
    background: white;
    transition: border-color 0.3s ease;
    min-height: 56px;
    width: 100%;
    position: relative;
  }

  /* Ensure Stripe elements can render properly */
  .stripe-field-input .StripeElement {
    width: 100%;
    height: 100%;
    padding: 0;
    border: none;
    background: transparent;
  }

  .stripe-field-input .StripeElement--focus {
    outline: none;
  }

  .stripe-field-input.small-field {
    max-width: 200px;
  }

  .stripe-field-input:hover {
    border-color: rgba(0, 0, 0, 0.87);
  }

  .stripe-field-input:focus-within {
    border-color: #1976d2;
    border-width: 2px;
  }

  .stripe-field-input.stripe-field-error {
    border-color: #f44336;
  }

  .stripe-error-message {
    color: #f44336;
    font-size: 12px;
  }

  .text-uppercase {
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }
</style>
