<template>
  <v-card flat>
    <v-card-title class="headline pb-4">Garment Status</v-card-title>
    <v-card-text class="pb-3">
      Settings for workflow statuses on each garment
      <a
        href="https://my.mtmpro.com/support-site#/109"
        target="_blank"
        class="ml-2"
        >Learn more</a
      >
      <v-icon size="16" color="grey" class="ml-1">mdi-open-in-new</v-icon>
    </v-card-text>
    <v-card-text class="pt-3">
      <v-list outlined max-width="550">
        <v-list-item>
          <v-list-item-icon class="mr-3"
            ><v-icon>mdi-hexagram</v-icon></v-list-item-icon
          >
          <v-list-item-content> New </v-list-item-content>
          <v-list-item-action-text>Visible</v-list-item-action-text>
        </v-list-item>
        <v-list-item>
          <v-list-item-icon class="mr-3"
            ><v-icon>mdi-email-check-outline</v-icon></v-list-item-icon
          >
          <v-list-item-content> Garment Submitted </v-list-item-content>
          <v-list-item-action-text>Visible</v-list-item-action-text>
        </v-list-item>
        <v-list-item>
          <v-list-item-icon class="mr-3"
            ><v-icon :color="!defaultTrue ? 'grey' : ''"
              >mdi-emoticon-cool</v-icon
            ></v-list-item-icon
          >
          <v-list-item-content>
            <div :class="{ 'grey--text': !defaultTrue }">Status Name</div>
          </v-list-item-content>
          <v-list-item-action
            ><v-switch
              dense
              inset
              color="black"
              label="Visible"
              v-model="defaultTrue"
            ></v-switch
          ></v-list-item-action>
        </v-list-item>
      </v-list>
    </v-card-text>
  </v-card>
</template>

<script lang="ts">
export default {
  components: {},
  data() {
    return {
      defaultTrue: true,
    };
  },
  methods: {
    someMethod() {},
  },
};
</script>

<style scoped lang="scss"></style>
