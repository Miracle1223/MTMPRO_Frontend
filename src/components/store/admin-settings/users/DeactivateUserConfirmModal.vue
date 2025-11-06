<template>
  <v-dialog v-model="dialog" max-width="430">
    <v-card class="pa-1">
      <v-card-title>Disable User Account</v-card-title>
      <v-card-text class="pt-0">
        <div class="font-weight-bold grey--text text--darken-2 mb-4">
          {{ fullName }}
        </div>
        <p>
          This action will prevent {{ fullName }} from accessing MTMPRO. Their
          name may still be visible on previous orders and garment histories.
        </p>
        <p>
          The user can be reactivated at any time if there are available user
          seats available on your account.
        </p>
        <div>
          What should happen when this user is deactivated?
          <v-radio-group
            v-model="deactivationOption"
            dense
            hide-details
            class="pt-0 mt-2"
          >
            <v-radio
              :value="'unassign'"
              label="Unassign this user from every customer they’re assigned to."
              color="primary"
              class="mt-6"
            />
            <v-radio
              :value="'reassign'"
              label="Unassign this user and assign other users to the same customers."
              color="primary"
            />
            <v-card
              flat
              class="ml-8"
              :disabled="deactivationOption === 'unassign'"
            >
              <div>Which user(s) should be assigned to the customers?</div>
              <v-select multiple chips deletable-chips></v-select>
            </v-card>
          </v-radio-group>
        </div>
      </v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn text @click="close()">Go Back</v-btn>
        <v-btn
          color="error"
          dark
          depressed
          :loading="loading"
          @click="deactivate()"
        >
          Confirm Deactivation
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
  export default {
    props: {
      loading: {
        type: Boolean,
        default: false,
      },
    },
    data() {
      return {
        dialog: false,
        user: null,
        deactivationOption: 'unassign',
      };
    },
    computed: {
      fullName() {
        if (this.user) {
          return this.user.name;
        }
        return '';
      },
    },
    methods: {
      open(user) {
        this.dialog = true;
        this.user = user;
      },
      close() {
        this.dialog = false;
      },
      deactivate() {
        this.$emit('deactivate');
      },
    },
  };
</script>
