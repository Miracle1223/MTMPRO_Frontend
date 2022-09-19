<template>
  <div>
    <v-card-title class="title headline"> What's New </v-card-title>
    <!-- Item -->
    <div>
      <v-card-subtitle class="caps pb-2">9/14/22</v-card-subtitle>
      <v-card-text class="pt-0">
        <ul>
          <li>
            Form builder UX/UI improvements, including field sequence autosaving
          </li>
          <li>Removed inactive manufacturers from Garments filters list</li>
        </ul>
      </v-card-text>
      <v-card-subtitle class="caps pb-2">9/12/22</v-card-subtitle>
      <v-card-text class="pt-0">
        <ul>
          <li>
            <v-chip x-small color="success" class="new-chip">New</v-chip>Added
            'Field Templates' which can save form fields and be loaded across
            different order forms
          </li>
          <li>
            <v-chip x-small color="success" class="new-chip">New</v-chip
            >Addition of new help module
          </li>
          <li>
            Linking measurements 'Auto-link' toggle on measurement form now
            saves the toggle setting
          </li>
        </ul>
      </v-card-text>
    </div>
  </div>
</template>
<script>
export default {};
</script>
<style lang="scss">
.new-chip {
  max-height: 18px;
  padding: 0 5px;
  margin-right: 6px;
}
</style>
