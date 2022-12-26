<template>
  <div>
    <v-card-title class="title headline"> What's New </v-card-title>
    <!-- Item -->
    <div>
      <v-card-subtitle class="caps pb-4">12/26/22</v-card-subtitle>
      <v-card-text class="pt-0">
        <div class="font-weight-bold grey--text text--darken-3">
          <v-chip x-small color="success" dark class="new-chip">New</v-chip
          >Checkmark Field with Logic
        </div>
        Introduced a new checkmark field type. This field has a default value of
        "No" with an updated value of "Yes" when selected. Logic has been added
        for the field, so that other fields may be toggled on and off depending
        on the checkmark's value.
        <b
          >Replacing existing yes/no selectors with this field type may provide
          faster and more consistent results.</b
        ><br /><br />
        <div class="font-weight-bold grey--text text--darken-3">
          <v-chip x-small color="success" dark class="new-chip">New</v-chip
          >Shortcut '+ New' Button in Main Menu
        </div>
        The button is displayed in the upper right corner of the screen and can
        be accessed quickly to add new customers and orders.<br /><br />
        <div class="font-weight-bold grey--text text--darken-3">
          <v-chip x-small color="purple darken-2" dark class="new-chip"
            >Update</v-chip
          >UI Update
        </div>
        Major UI updates throughout.
      </v-card-text>
    </div>
    <v-divider class="mt-4"></v-divider>
    <!-- Item -->
    <div>
      <v-card-subtitle class="caps pb-4">12/12/22</v-card-subtitle>
      <v-card-text class="pt-0">
        <div class="font-weight-bold grey--text text--darken-3">
          <v-chip x-small color="purple darken-2" dark class="new-chip"
            >Update</v-chip
          >PDF and Review Screen Legibility
        </div>
        Major refinements in the review screen and printed PDF to increase
        legibility and ease of visual scanning.
      </v-card-text>
    </div>
    <v-divider class="mt-4"></v-divider>
    <!-- Item -->
    <div>
      <v-card-subtitle class="caps pb-4">11/22/22</v-card-subtitle>
      <v-card-text class="pt-0">
        <div class="font-weight-bold grey--text text--darken-3">
          <v-chip x-small color="success" class="new-chip">New</v-chip>Export
          Order Form to Excel
        </div>
        Export your entire order form using an export button in the form
        builder. Exported forms are in Excel Sheet format. They include a list
        of all style options, codes and translations, and measurements. This is
        designed to review and improve your existing forms, or collaborate with
        your manufacturers.
        <br /><br />
        <div class="font-weight-bold grey--text text--darken-3">
          <v-chip x-small color="success" class="new-chip">New</v-chip>"Is any
          of" Logic Selector
        </div>
        Logic selector that will show/hide a field when any desired options from
        a list are chosen.
      </v-card-text>
    </div>
    <v-divider class="mt-4"></v-divider>
    <!-- Item -->
    <div>
      <v-card-subtitle class="caps pb-2">11/14/22</v-card-subtitle>
      <v-card-text class="pt-0">
        <ul>
          <li>
            <v-chip x-small color="success" class="new-chip">New</v-chip>
            Lock multiple garments at the same time from the Garments screen
          </li>
          <li>UI updates on garment cards, order forms, and image galleries</li>
          <li>Bug fixes and UI improvements</li>
        </ul>
      </v-card-text>
    </div>
    <!-- Item -->
    <div>
      <v-card-subtitle class="caps pb-2">11/11/22</v-card-subtitle>
      <v-card-text class="pt-0">
        <ul>
          <li>
            <v-chip x-small color="success" class="new-chip">New</v-chip>
            Order form logic
          </li>
          <li>Bug fixes and UI improvements</li>
        </ul>
      </v-card-text>
    </div>
    <!-- Item -->
    <div>
      <v-card-subtitle class="caps pb-2">11/4/22</v-card-subtitle>
      <v-card-text class="pt-0">
        <ul>
          <li>
            <v-chip x-small color="success" class="new-chip">New</v-chip>
            Added the ability to create copies of Templates and Try-On Sizes in
            the settings.
          </li>
        </ul>
      </v-card-text>
    </div>

    <!-- Item -->
    <div>
      <v-card-subtitle class="caps pb-2">10/28/22</v-card-subtitle>
      <v-card-text class="pt-0">
        <ul>
          <li>
            <v-chip x-small color="success" class="new-chip">New</v-chip>
            Calendars and timers (Beta)
          </li>
          <li>Added copy icon to garment card for faster access</li>
          <li>Bug fixes and UI improvements</li>
        </ul>
      </v-card-text>
    </div>
    <!-- Item -->
    <div>
      <v-card-subtitle class="caps pb-2">10/17/22</v-card-subtitle>
      <v-card-text class="pt-0">
        <ul>
          <li>
            <v-chip x-small color="success" class="new-chip">New</v-chip>
            Special section for measurements in the form builder, which
            automatically repeats on every garment once filled in (ideal for
            posture measurements).
          </li>
          <li>
            <v-chip x-small color="success" class="new-chip">New</v-chip>
            Prompt to lock garment (now required) when garements are manually
            moved to 'Submitted' or 'Production' status.
          </li>
          <li>
            <v-chip x-small color="success" class="new-chip">New</v-chip>
            Status 'Ready for Pickup'.
          </li>
          <li>Update print format for alterations tickets</li>
          <li>
            Update to PDF print format, which now includes the date on each
            garment
          </li>
          <li>Bug fixes and UI improvements</li>
        </ul>
      </v-card-text>
    </div>
    <!-- Item -->
    <div>
      <v-card-subtitle class="caps pb-2">10/5/22</v-card-subtitle>
      <v-card-text class="pt-0">
        <ul>
          <li>
            <v-chip x-small color="success" class="new-chip">New</v-chip
            >Improved user interface for Garment Statuses in Settings
          </li>
          <li>
            <v-chip x-small color="success" class="new-chip">New</v-chip>Updated
            available Garment Statuses
          </li>
          <li>
            <v-chip x-small color="success" class="new-chip">New</v-chip>Added
            Slack Community access for administrators in the user menu
          </li>
          <li>
            Fixed display issue for measurement checkmark on garment cards
          </li>
          <li>Bug fixes and performance improvements</li>
        </ul>
      </v-card-text>
    </div>
    <!-- Item -->
    <div>
      <v-card-subtitle class="caps pb-2">9/22/22</v-card-subtitle>
      <v-card-text class="pt-0">
        <ul>
          <!-- <li>
            <v-chip x-small color="success" class="new-chip">New</v-chip>Added
            timers is the Admin Setting > Statuses, which can be displayed on
            the Calendar, and will highlight on expiration on the Garments
            screen.
          </li>
          <li>
            <v-chip x-small color="success" class="new-chip">New</v-chip
            >Calendar feature to track due dates and when timers are expired.
            This feature is available for professional subscriptions.
          </li>
          <li>
            <v-chip x-small color="success" class="new-chip">New</v-chip
            >Garments with statuses marked as "Submitted" or "Production" will
            prompt user and automatically lock.
          </li>
          <li>
            Added "Fabric Ordered" status and automated transition if fabric PO
            is sent through MTMPRO.
          </li>
          <li>Removed "Fitting Scheduled" status</li> -->
          <li>Added on-screen guides for form builder and edit field modals</li>
          <li>Customer preview card on hover in Customer screen</li>
          <li>Upgrade and pricing information in Admin Settings</li>
          <li>Bug fixes and performance improvements</li>
        </ul>
      </v-card-text>
    </div>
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
    </div>
    <!-- Item -->
    <div>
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
