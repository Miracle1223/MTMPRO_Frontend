const convertSpecialStatus = function (v) {
  switch (v) {
    case 'Shipped':
      return 'Shipped from Mfr';
    case 'Received':
      return 'Order Received';
    case 'New':
      return 'Submitted';
  }
  return v;
};

const convertOrderStatus = function (v) {
  switch (v) {
    case 'Shipped':
      return 'Shipped from Mfr';
    case 'New':
      return 'Submitted';
  }
  return v;
};

const garmentStatuses = [
  { name: 'New', color: '#d4d4d4', icon: 'mdi-octagram' }, //cdcdcd
  {
    name: 'Ready for Review',
    color: '#d3a93e', // cdb223
    icon: 'mdi-clipboard-search-outline',
  },
  {
    name: 'Submitted',
    color: '#1c4b76', //365d59 46706c
    icon: 'mdi-email-check',
  },
  {
    name: 'Fabric Ordered',
    color: '#42719e', //386a99
    icon: '$fabricIconLight', //mdi-sticker-check-outline
  },
  // { name: "Fabric Shipped", color: "#24456c", icon: "mdi-cube-send" },
  { name: 'Production Basted', color: '#5988b5', icon: 'mdi-scissors-cutting' },
  { name: 'Production', color: '#5988b5', icon: 'mdi-content-cut' }, //507eab
  {
    name: 'Rush Production',
    color: '#672635',
    icon: 'mdi-clock-alert-outline',
  },
  { name: 'Shipped from Mfr', color: '#39417e', icon: 'mdi-airplane' },
  {
    name: 'Received at Store',
    color: '#705c94',
    icon: 'mdi-package-variant',
  },
  {
    name: 'Ready for Pickup',
    color: '#917cb7', //36676d
    icon: 'mdi-sticker-check-outline',
  },
  {
    name: 'Client Contacted',
    color: '#4e847e', //36676d
    icon: 'mdi-chat-processing',
  },
  { name: 'Alterations', color: '#723d5a', icon: 'mdi-tag' }, //#b9b532
  {
    name: 'Alts Complete',
    color: '#99567a', //752626
    icon: 'mdi-tag-check',
  },

  //   {
  //   name: "Fitting Scheduled",
  //   color: "#4e847e",
  //   icon: "mdi-calendar-today",
  // },
  {
    name: 'Delivered',
    color: '#55a490',
    icon: 'mdi-check-bold',
  },
  { name: 'Shipped to Customer', color: '#55a490', icon: 'mdi-cube-send' },
  { name: 'Issue', color: '#82041a', icon: 'mdi-alert' },
  { name: 'Hold', color: '#333333', icon: 'mdi-pause' },
  { name: 'Cancelled', color: '#999999', icon: 'mdi-cancel' },
];

const orderStatuses = [
  { name: 'New', color: '#c5c5c5', icon: 'mdi-octagram' }, //cdcdcd
  { name: 'Received', color: '#5c9471', icon: 'mdi-package-variant-closed' }, //705c94
  {
    name: 'Awaiting Fabric',
    color: '#caae62', //42719e
    icon: '$fabricIconLight', //mdi-sticker-check-outline
  },
  // { name: "Fabric Shipped", color: "#24456c", icon: "mdi-cube-send" },
  { name: 'Production', color: '#5988b5', icon: 'mdi-scissors-cutting' },
  {
    name: 'Rush Production',
    color: '#672635',
    icon: 'mdi-clock-alert-outline',
  },
  { name: 'Shipped', color: '#39417e', icon: 'mdi-airplane' },
  { name: 'Issue', color: '#82041a', icon: 'mdi-alert' },
  { name: 'Cancelled', color: '#999999', icon: 'mdi-cancel' },
];

const invalidStatus = {
  name: 'Select Status',
  color: '#333333',
};

// A garment is in the "Draft" bucket when its statusWorkflow is either the
// newly-created default ('NEW') or the explicit 'Draft' value — the dashboard
// pipeline maps both to the "Draft" label.
const isDraftGarment = (g) =>
  ['draft', 'new'].includes(
    String((g && g.statusWorkflow) || '').toLowerCase()
  );

const importantStatuses = [
  'New',
  'Review',
  'Submitted',
  'Fabric Ordered', // only if isPOEnabled
  'Alterations', // only if isAltsEnabled
  'Issue',
  'Hold',
  'Shipped to Customer',
  'Delivered',
  'Cancelled',
];

//OLD STATUSES
// const garmentStatuses = [
//   { name: "New", color: "#cdcdcd", icon: "mdi-octagram" },
//   {
//     name: "Ready for Review",
//     color: "#d3a93e", // cdb223
//     icon: "mdi-clipboard-search-outline",
//   },
//   {
//     name: "Garment Submitted",
//     color: "#1c4b76", //365d59 46706c
//     icon: "mdi-email-check",
//   },
//   // {
//   //   name: "Fabric Ordered",
//   //   color: "#386a99", //365d59
//   //   icon: "mdi-sticker-check-outline",
//   // },
//   // { name: "Fabric Shipped", color: "#24456c", icon: "mdi-cube-send" },
//   { name: "In Production", color: "#507eab", icon: "mdi-content-cut" }, //638db5
//   // {
//   //   name: "In Rush Production",
//   //   color: "#672635",
//   //   icon: "mdi-clock-alert-outline",
//   // },
//   { name: "Shipped from Mfr", color: "#39417e", icon: "mdi-airplane" },
//   {
//     name: "Received at Store",
//     color: "#705c94",
//     icon: "mdi-package-variant",
//   },
//   { name: "Alterations", color: "#723d5a", icon: "mdi-tag" }, //#b9b532
//   {
//     name: "Alterations Complete",
//     color: "#99567a", //752626
//     icon: "mdi-tag-check",
//   },
//   {
//     name: "Client Contacted",
//     color: "#36676d", //386270
//     icon: "mdi-chat-processing",
//   },
//   {
//     name: "Fitting Scheduled",
//     color: "#4e847e",
//     icon: "mdi-calendar-today",
//   },
//   // {
//   //   name: "Second Fitting Shipped to Mfr",
//   //   color: "#333333",
//   //   icon: "mdi-package-variant-closed",
//   //   prependIcon: "mdi-numeric-2",
//   // },
//   // {
//   //   name: "Second Fitting in Production",
//   //   color: "#333333",
//   //   icon: "mdi-content-cut",
//   //   prependIcon: "mdi-numeric-2",
//   // },
//   // {
//   //   name: "Second Fitting Shipped from Mfr",
//   //   color: "#333333",
//   //   icon: "mdi-airplane",
//   //   prependIcon: "mdi-numeric-2",
//   // },
//   // {
//   //   name: "Second Fitting Received at Store",
//   //   color: "#516658",
//   //   icon: "mdi-package-variant",
//   //   prependIcon: "mdi-numeric-2",
//   // },

//   // {
//   //   name: "Shipped to Client",
//   //   color: "#333333",
//   //   icon: "mdi-truck-check",
//   // },
//   {
//     name: "Delivered to Client",
//     color: "#55a490",
//     icon: "mdi-check-bold",
//   },

//   { name: "Issue", color: "#82041a", icon: "mdi-alert" },
//   // { name: "Question", color: "#9c3f21", icon: "mdi-help-rhombus" },
//   { name: "Hold", color: "#333333", icon: "mdi-pause" },
//   { name: "Cancelled", color: "#999999", icon: "mdi-cancel" },
// ];

// const invalidStatus = {
//   name: "Select Status",
//   color: "#333333",
// };

// const importantStatuses = [
//   "New",
//   "Ready for Review",
//   "Garment Submitted",
//   "Alterations",
//   "Issue",
//   "Delivered to Client",
// ];

export {
  garmentStatuses,
  orderStatuses,
  invalidStatus,
  importantStatuses,
  convertSpecialStatus,
  convertOrderStatus,
  isDraftGarment,
};
