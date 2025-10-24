<template>
  <div class="pa-2 password-checker subtitle-1">
    <div>
      <v-icon
        class="mr-1"
        :color="contains_lowercase ? 'success' : 'grey lighten-2'"
      >
        mdi-check-circle
      </v-icon>
      1 Lowercase Letter
    </div>
    <div>
      <v-icon
        class="mr-1"
        :color="contains_uppercase ? 'success' : 'grey lighten-2'"
      >
        mdi-check-circle
      </v-icon>
      1 Uppercase Letter
    </div>
    <div>
      <v-icon
        class="mr-1"
        :color="contains_number ? 'success' : 'grey lighten-2'"
      >
        mdi-check-circle
      </v-icon>
      1 Number
    </div>
    <div>
      <v-icon
        class="mr-1"
        :color="contains_eight_characters ? 'success' : 'grey lighten-2'"
      >
        mdi-check-circle
      </v-icon>
      8 Characters
    </div>
  </div>
</template>

<script>
  export default {
    name: 'PasswordChecker',
    props: {
      contains_lowercase: { type: Boolean, required: true },
      contains_uppercase: { type: Boolean, required: true },
      contains_number: { type: Boolean, required: true },
      contains_eight_characters: { type: Boolean, required: true },
    },
  };
</script>

<style scoped>
  .password-checker ::v-deep(.v-icon) {
    margin-top: -3px;
  }
</style>
