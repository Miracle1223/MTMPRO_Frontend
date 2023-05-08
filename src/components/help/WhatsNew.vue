<template>
  <div>
    <v-card-title class="headline"> What's New </v-card-title>
    <!-- Item -->
    <div>
      <v-card-subtitle class="caps pb-4">5/9/23</v-card-subtitle>
      <v-card-text class="pt-0">
        <div class="font-weight-bold grey--text text--darken-3">
          <v-chip x-small color="success" dark class="new-chip">New</v-chip
          >Order Additional Fabric
        </div>
        On the fabric order screen, there is a button that can be used to order
        additional cuts of fabric.
        <br /><br />
        <div class="font-weight-bold grey--text text--darken-3">
          <v-chip x-small color="success" dark class="new-chip">New</v-chip>Hide
          Posture Section
        </div>
        Optionally toggle the posture section on or off in the form builder for
        any specific garment. This may be done, for example, on a pant that does
        not need to show the posture section on the finished order when ordered
        as a separate garment.
        <br /><br />
        <div class="font-weight-bold grey--text text--darken-3">
          <v-chip x-small color="success" dark class="new-chip">New</v-chip>Copy
          Field in Form Builder
        </div>
        Button added in the form builder to copy a field from any other form in
        the user's account. The 'Save Field' feature has been fully depreciated.
        <br /><br />
        <div class="font-weight-bold grey--text text--darken-3">
          <v-chip x-small color="success" dark class="new-chip">New</v-chip>
          Preview PDF on Fabric Order Screen
        </div>
        In the menu for any fabric on the fabric order screen, user can now
        preview the PDF for the given garment. This was added to double check
        the garment details as needed to validate the correct fabric quatinities
        are being ordered.
        <br /><br />
        <div class="font-weight-bold grey--text text--darken-3">
          <v-chip x-small color="purple darken-2" dark class="new-chip"
            >Update</v-chip
          >Update Fabric Quantity - Unit Conversion
        </div>
        On the fabric order screen, When updating fabric quantity for a pending
        fabric, the length can be viewed and entered as designated unit in the
        settings. If unit conversion is enabled, the converted unit will be
        displayed below.
        <br /><br />
        <div class="font-weight-bold grey--text text--darken-3">
          <v-chip x-small color="purple darken-2" dark class="new-chip"
            >Update</v-chip
          >Order Screen UX
        </div>
        Improved UX so that when closing a style or measurement modal, the page
        will not refresh and the user is returned to the previous scroll
        position.
        <br /><br />
        <div class="font-weight-bold grey--text text--darken-3">
          <v-chip x-small color="purple darken-2" dark class="new-chip"
            >Update</v-chip
          >Status Renamed to Draft
        </div>
        Updated naming of status for new garments.
        <div>
          New<v-icon size="16" class="mx-2">mdi-arrow-right</v-icon>Draft
        </div>
      </v-card-text>
    </div>
    <v-divider class="mt-4"></v-divider>
    <!-- Item -->
    <div>
      <v-card-subtitle class="caps pb-4">4/19/23</v-card-subtitle>
      <v-card-text class="pt-0">
        <div class="font-weight-bold grey--text text--darken-3">
          <v-chip x-small color="success" dark class="new-chip">New</v-chip
          >Fabric Length Conversion
        </div>
        In the fabric supplier settings, you can add the ability to
        automatically convert fabric lengths when ordering fabric. For example,
        a user can enter the fabric length in yards, and it will automatically
        be displayed in meters on the purchase order as well as the finished
        garment order.
      </v-card-text>
    </div>
    <v-divider class="mt-4"></v-divider>
    <!-- Item -->
    <div>
      <v-card-subtitle class="caps pb-4">4/13/23</v-card-subtitle>
      <v-card-text class="pt-0">
        <div class="font-weight-bold grey--text text--darken-3">
          <v-chip x-small color="success" dark class="new-chip">New</v-chip
          >Manual Fabric Confirmation
        </div>
        You can manually confirm fabrics in the Fabric Order screen for fabrics
        that have a submitted PO. Use the ... menu to see the new option and
        manually mark the fabric as confirmed.
      </v-card-text>
    </div>
    <v-divider class="mt-4"></v-divider>
    <!-- Item -->
    <div>
      <v-card-subtitle class="caps pb-4">4/5/23</v-card-subtitle>
      <v-card-text class="pt-0">
        <div class="font-weight-bold grey--text text--darken-3">
          <v-chip x-small color="success" dark class="new-chip">New</v-chip
          >Review Process (Beta)
        </div>
        Available for select users, this feature allows a rep to mark orders for
        review, and send an in-app notification to an administrator to review
        and process the garment orders.
        <br /><br />
        <div class="font-weight-bold grey--text text--darken-3">
          <v-chip x-small color="success" dark class="new-chip">New</v-chip
          >Order Numbers
        </div>
        MTMPRO will automatically assign an order number to each order. This
        number is designed for internal reference purposes only, and does not
        show up on any submitted garment orders or fabric purchase orders.
        <br /><br />
        <div class="font-weight-bold grey--text text--darken-3">
          <v-chip x-small color="success" dark class="new-chip">New</v-chip
          >Customer and Order Store Origins
        </div>
        For accounts with multi-store capabilities, MTMPRO will automatically
        assign customers and orders to specific store locations, based on the
        assigned location of the user creating the customer or order. This is
        used for internal tracking and sorting purposes, and provides additional
        granularity when managing data for multiple stores.
        <br /><br />
        <div class="font-weight-bold grey--text text--darken-3">
          <v-chip x-small color="success" dark class="new-chip">New</v-chip
          >Quick Access Edit Form Button
        </div>
        New button in the 'Manufacturers & Forms' tab in the settings provides
        faster access to editing order forms.
        <br /><br />
        <div class="font-weight-bold grey--text text--darken-3">
          <v-chip x-small color="purple darken-2" dark class="new-chip"
            >Update</v-chip
          >Naming Conventions
        </div>
        Updated naming of items in the interface to better align with industry
        terminology and user expectations.
        <ul>
          <li>
            Linking Measurements<v-icon size="16" class="mx-2"
              >mdi-arrow-right</v-icon
            >Connected Measurements
          </li>
          <li>
            Fabric Source<v-icon size="16" class="mx-2">mdi-arrow-right</v-icon
            >Fabric Supplier
          </li>
          <li>
            Fabric Quantity<v-icon size="16" class="mx-2"
              >mdi-arrow-right</v-icon
            >Fabric Length
          </li>
          <li>
            Fabric Ordering<v-icon size="16" class="mx-2"
              >mdi-arrow-right</v-icon
            >Purchase Orders
          </li>
        </ul>
        <br />
        <div class="font-weight-bold grey--text text--darken-3">
          <v-chip x-small color="purple darken-2" dark class="new-chip"
            >Update</v-chip
          >User Interface
        </div>
        Updated styling throughout for better legibility, with major updates in
        the order detail screen, garments screen, and settings.
        <br /><br />
        <div class="font-weight-bold grey--text text--darken-3">
          <v-chip x-small color="purple darken-2" dark class="new-chip"
            >Update</v-chip
          >Send to Production
        </div>
        Complete redesign when selecting garments for production, with elements
        for faster selection and reduced liklihood of errors. Improved error
        reporting with specific issues reported for each garment and fabric.
      </v-card-text>
    </div>
    <v-divider class="mt-4"></v-divider>
    <!-- Item -->
    <div>
      <v-card-subtitle class="caps pb-4">1/24/23</v-card-subtitle>
      <v-card-text class="pt-0">
        <div class="font-weight-bold grey--text text--darken-3">
          <v-chip x-small color="success" dark class="new-chip">New</v-chip
          >Alterations Field Type
        </div>
        Added a new field specifically for alterations. The field allows you to
        select options to take in/let out, increase/decrease, etc. along with a
        measurement increment. Some manufacturers that use this type of field
        include Hickey Freeman, Castangia.
        <br /><br />
        <div class="font-weight-bold grey--text text--darken-3">
          <v-chip x-small color="success" dark class="new-chip">New</v-chip>Hide
          Fixed Value Fields
        </div>
        Added the ability to hide the Fixed Value field type when entering
        orders, but always display them on PDFs. This allows you to add fixed
        values to order forms that can be toggled with logic, and hidden from
        view when editing a garment.
        <br /><br />
        <div class="font-weight-bold grey--text text--darken-3">
          <v-chip x-small color="success" dark class="new-chip">New</v-chip
          >Toggle Off Measurement Change Highlighting
        </div>
        Added toggle to prevent MTMPRO from automatically highlighting
        measurements when a customers measurements change from a previously
        submitted order. We have also refined the functionality of this feature
        for greater accuracy when enabled. The toggle switch can be found in
        <b>Settings > Manufacturer Settings > Ordfer Forms Tab</b> at the bottom
        of the screen. <br /><br />
        <div class="font-weight-bold grey--text text--darken-3">
          <v-chip x-small color="purple darken-2" dark class="new-chip"
            >Update</v-chip
          >Field Type Menu
        </div>
        In the form builder when selecting a field type, a new menu will display
        with the field types categorized, and updated descriptions.
      </v-card-text>
    </div>
    <v-divider class="mt-4"></v-divider>
    <!-- Item -->
    <div>
      <v-card-subtitle class="caps pb-4">1/17/23</v-card-subtitle>
      <v-card-text class="pt-0">
        <div class="font-weight-bold grey--text text--darken-3">
          <v-chip x-small color="success" dark class="new-chip">New</v-chip
          >Automatically Updated Fabric Ordered Status
        </div>
        When CMT a fabric order is submitted through MTMPRO,
        <b>
          the system will automatically update the garment status to "Fabric
          Ordered" </b
        >. If there are 2 fabrics on a garment, the system will only update the
        status to "Fabric Ordered" if both fabric orders have been submitted.
        <br /><br />
        <div class="font-weight-bold grey--text text--darken-3">
          <v-chip x-small color="success" dark class="new-chip">New</v-chip>Auto
          Next on Select
        </div>
        When selecting measurement or style options on new orders, the system
        will automatically move you to the next item for any Single Select field
        type. The transition is on a brief timer, which will give you time to
        double check, deselect, or change your selection. This feature can be
        toggled off in the new "Options" menu in the upper right corner. Note
        that settings will save independently for each user, and can be saved
        separately for style and measurement forms.
        <br /><br />
        <div class="font-weight-bold grey--text text--darken-3">
          <v-chip x-small color="success" dark class="new-chip">New</v-chip
          >Billing Portal
        </div>
        Added a billing portal to view the account's subscription tier and
        update payment methods. This is visible to Account Owners only.
        <br /><br />
        <div class="font-weight-bold grey--text text--darken-3">
          <v-chip x-small color="purple darken-2" dark class="new-chip"
            >Update</v-chip
          >Profile Menu
        </div>
        Update the profile menu to contain the permission level of the user.
      </v-card-text>
    </div>
    <v-divider class="mt-4"></v-divider>
    <!-- Item -->
    <div>
      <v-card-subtitle class="caps pb-4">1/13/23</v-card-subtitle>
      <v-card-text class="pt-0">
        <div class="font-weight-bold grey--text text--darken-3">
          <v-chip x-small color="success" dark class="new-chip">New</v-chip
          >Try-on Sizes
        </div>
        Added new Try-on Size module in the Settings. Try-on garments function
        as templates, and are designed to work together with the new "Try-on +
        Adjustment" field type. Applying a try-on size is done from the
        measurements form. This action will load the desired template and
        automatically display the selected size in the order form, as well as
        the printable PDF.
        <br /><br />
        <div class="font-weight-bold grey--text text--darken-3">
          <v-chip x-small color="success" dark class="new-chip">New</v-chip
          >Small Size Image Gallery
        </div>
        Added smaller image size to the image gallery options. There are now 4
        size options total. The small size will display 4 columns across instead
        of 3. This is designed for smaller trimming options such as thread
        colors.
        <br /><br />
        <div class="font-weight-bold grey--text text--darken-3">
          <v-chip x-small color="success" dark class="new-chip">New</v-chip
          >Account Owner
        </div>
        Added new user type "Owner" for account owners, which is displayed in
        the Team Member settings. Additional functionality for this user type
        coming soon.
        <br /><br />
        <div class="font-weight-bold grey--text text--darken-3">
          <v-chip x-small color="success" dark class="new-chip">New</v-chip
          >Available Seats Remaining
        </div>
        Added available seats in Settings > Team Members, which is connected to
        the account subscription.<br /><br />
        <div class="font-weight-bold grey--text text--darken-3">
          <v-chip x-small color="success" dark class="new-chip">New</v-chip
          >Adjust Pending Fabric Quantity
        </div>
        Users can adjust the desired fabric quantity for CMT fabric orders that
        are pending and have not yet been submitted. The adjustment is made with
        the menu on the pending fabric line-item (as indicated by an orange
        circle) in the Fabric Orders screen. Updating the quantity will
        automatically update the pending purchase order, as well as the garment
        on file, even if the garment has been previously locked.<br /><br />
        <div class="font-weight-bold grey--text text--darken-3">
          <v-chip x-small color="success" dark class="new-chip">New</v-chip
          >Disable Fabric Source
        </div>
        Users can now disable any unwanted fabric source in the settings under
        Settings > Fabric Sources > Manage. Making a fabric source inactive will
        disable it when creating new garments. If a fabric source was used on a
        previous garment and is later made inactive, then the garment record
        will not be effected.<br /><br />
        <div class="font-weight-bold grey--text text--darken-3">
          <v-chip x-small color="purple darken-2" dark class="new-chip"
            >Update</v-chip
          >Mobile Phone UI
        </div>
        Improvements to mobile phone interface for entering orders and capturing
        measurements.
        <br /><br />
        <div class="font-weight-bold grey--text text--darken-3">
          <v-chip x-small color="purple darken-2" dark class="new-chip"
            >Update</v-chip
          >Garment List for Custom Forms
        </div>
        When adding new custom forms for a manufacturer, the garment list has
        been reorganized and given relevant header sections for faster
        reference.
      </v-card-text>
    </div>
    <v-divider class="mt-4"></v-divider>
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
