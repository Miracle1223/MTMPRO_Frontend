<template>
  <v-card flat>
    <v-card-text class="password-checker explainer">
      <div class="mb-1">
        <v-icon
          class="mr-1"
          :color="contains_lowercase ? 'success' : 'grey lighten-2'"
          :size="iconSize"
        >
          mdi-check-circle
        </v-icon>
        1 Lowercase Letter
      </div>

      <div class="mb-1">
        <v-icon
          class="mr-1"
          :color="contains_uppercase ? 'success' : 'grey lighten-2'"
          :size="iconSize"
        >
          mdi-check-circle
        </v-icon>
        1 Uppercase Letter
      </div>

      <div class="mb-1">
        <v-icon
          class="mr-1"
          :color="contains_number ? 'success' : 'grey lighten-2'"
          :size="iconSize"
        >
          mdi-check-circle
        </v-icon>
        1 Number
      </div>

      <div class="mb-1">
        <v-icon
          class="mr-1"
          :color="contains_special ? 'success' : 'grey lighten-2'"
          :size="iconSize"
        >
          mdi-check-circle
        </v-icon>
        1 Special Character (!@#$%^&*)
      </div>

      <div>
        <v-icon
          class="mr-1"
          :color="contains_eight_characters ? 'success' : 'grey lighten-2'"
          :size="iconSize"
        >
          mdi-check-circle
        </v-icon>
        8 Characters
      </div>
    </v-card-text>
  </v-card>
</template>

<script>
  export default {
    data() {
      return {
        iconSize: 17,
      };
    },
    name: 'PasswordChecker',
    props: {
      contains_lowercase: { type: Boolean, required: true },
      contains_uppercase: { type: Boolean, required: true },
      contains_number: { type: Boolean, required: true },
      contains_special: { type: Boolean, required: true }, // NEW
      contains_eight_characters: { type: Boolean, required: true },
    },
  };
</script>

<style scoped>
  .password-checker ::v-deep(.v-icon) {
    margin-top: -3px;
  }
</style>
