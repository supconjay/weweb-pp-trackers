export default {
  editor: { label: { en: "Tracker + Calendar" } },
  triggerEvents: [
    { name: "addNew", label: { en: "On add new" }, event: {} },
    { name: "schedule", label: { en: "On schedule" }, event: { index: 0, id: "", job: {} } },
    { name: "assign", label: { en: "On assign" }, event: { index: 0, id: "", job: {} } },
    { name: "processPayout", label: { en: "On process payout" }, event: { index: 0, id: "", job: {} } },
    { name: "viewDetails", label: { en: "Menu: View Details" }, event: { index: 0, id: "", job: {} } },
    { name: "openNewTab", label: { en: "Menu: Open New Tab" }, event: { index: 0, id: "", job: {} } },
    { name: "assignItems", label: { en: "Menu: Assign Items" }, event: { index: 0, id: "", job: {} } },
    { name: "removeItems", label: { en: "Menu: Remove Items" }, event: { index: 0, id: "", job: {} } },
    { name: "reopen", label: { en: "Menu: Re-Open" }, event: { index: 0, id: "", job: {} } },
    { name: "cancel", label: { en: "Menu: Cancel" }, event: { index: 0, id: "", job: {} } },
    { name: "eventClick", label: { en: "On calendar event click" }, event: { index: 0, id: "", job: {} } },
    { name: "monthChange", label: { en: "On month change" }, event: { year: 2026, month: 6 } },
  ],
  properties: {
    title: { label: { en: "List title" }, type: "Text", defaultValue: "Tracker", bindable: true },
    currency: { label: { en: "Currency code" }, type: "Text", defaultValue: "USD", bindable: true },
    showAddButton: { label: { en: "Show add button" }, type: "OnOff", defaultValue: true, bindable: true },
    showSummary: { label: { en: "Show summary row" }, type: "OnOff", defaultValue: true, bindable: true },
    showCalendar: { label: { en: "Show calendar" }, type: "OnOff", defaultValue: true, bindable: true },

    // ---- summary ----
    totalItems: { label: { en: "Total items" }, type: "Number", defaultValue: 3, bindable: true },
    completedItems: { label: { en: "Completed items" }, type: "Number", defaultValue: 0, bindable: true },
    unassignedItems: { label: { en: "Unassigned items" }, type: "Number", defaultValue: 0, bindable: true },
    progress: { label: { en: "Progress %" }, type: "Number", options: { min: 0, max: 100 }, defaultValue: 35, bindable: true },

    // ---- the work-order collection (drives BOTH the cards and the calendar) ----
    jobs: {
      label: { en: "Work orders (collection)" }, type: "Array", bindable: true,
      // Accepts a plain array OR a full WeWeb collection { data: [...] }.
      // Defaults below mirror the Airtable "Project Tracker" field names.
      defaultValue: [
        { id: "rech1fB4klxYI2Vxp", display: "JOB#11 - Sarat Painting and Renovation LLC", work_order_assignee_name: ["Sarat Painting and Renovation LLC"], "Job ID (from Projects)": [11], assignee_headshot: [], Start: "", End: "", "Number of Tasks": 0, "Completed Tasks": 0, Status: "Canceled", "Tracker Status": "Canceled", tag_name: [], "Payout Amount": 0, Material: 0, "Expense Amount Rollup": 0, "Process Payout": true },
        { id: "recCOUAwrx6D8Lk3h", display: "JOB#11 - Jay Helvey", work_order_assignee_name: ["Jay Helvey"], "Job ID (from Projects)": [11], assignee_headshot: [], Start: "2026-06-22T15:47:00.000Z", End: "2026-06-22T17:47:00.000Z", "Number of Tasks": 2, "Completed Tasks": 2, Status: "In Progress", "Tracker Status": "In Progress", tag_name: ["Plumbing"], "Payout Amount": 56, Material: 2, "Expense Amount Rollup": 0, "Process Payout": false },
        { id: "recRopcYsmmTsmkUE", display: "JOB#11 - NO DUST PRO CLEANERS", work_order_assignee_name: ["NO DUST PRO CLEANERS"], "Job ID (from Projects)": [11], assignee_headshot: [], Start: "2026-06-24T15:47:00.000Z", End: "2026-06-24T17:47:00.000Z", "Number of Tasks": 0, "Completed Tasks": 0, Status: "Finish", "Tracker Status": "Complete", tag_name: [], "Payout Amount": 0, Material: 0, "Expense Amount Rollup": 0, "Process Payout": false },
      ],
    },

    defaultAvatar: { label: { en: "Default avatar (no headshot)" }, type: "Text", defaultValue: "https://static.vecteezy.com/system/resources/previews/021/738/547/non_2x/cute-contractor-or-architecture-cartoon-character-asking-questions-people-building-icon-concept-design-isolated-flat-cartoon-style-art-illustration-vector.jpg", bindable: true },

    // ---- field mapping: which key on each work order holds each value ----
    idField: { label: { en: "Field: id" }, type: "Text", defaultValue: "id", bindable: true, section: "settings" },
    avatarField: { label: { en: "Field: avatar / headshot" }, type: "Text", defaultValue: "assignee_headshot", bindable: true, section: "settings" },
    titleField: { label: { en: "Field: title (display)" }, type: "Text", defaultValue: "display", bindable: true, section: "settings" },
    assigneeField: { label: { en: "Field: assignee name" }, type: "Text", defaultValue: "work_order_assignee_name", bindable: true, section: "settings" },
    jobNumberField: { label: { en: "Field: job number" }, type: "Text", defaultValue: "Job ID (from Projects)", bindable: true, section: "settings" },
    startField: { label: { en: "Field: start" }, type: "Text", defaultValue: "Start", bindable: true, section: "settings" },
    endField: { label: { en: "Field: end" }, type: "Text", defaultValue: "End", bindable: true, section: "settings" },
    numberOfTasksField: { label: { en: "Field: number of tasks" }, type: "Text", defaultValue: "Number of Tasks", bindable: true, section: "settings" },
    completedTasksField: { label: { en: "Field: completed tasks" }, type: "Text", defaultValue: "Completed Tasks", bindable: true, section: "settings" },
    statusField: { label: { en: "Field: status" }, type: "Text", defaultValue: "Status", bindable: true, section: "settings" },
    tagField: { label: { en: "Field: tag" }, type: "Text", defaultValue: "tag_name", bindable: true, section: "settings" },
    payoutAmountField: { label: { en: "Field: payout amount" }, type: "Text", defaultValue: "Payout Amount", bindable: true, section: "settings" },
    materialField: { label: { en: "Field: material" }, type: "Text", defaultValue: "Material", bindable: true, section: "settings" },
    expenseAmountField: { label: { en: "Field: expense amount" }, type: "Text", defaultValue: "Expense Amount Rollup", bindable: true, section: "settings" },
    processPayoutField: { label: { en: "Field: process payout (bool)" }, type: "Text", defaultValue: "Process Payout", bindable: true, section: "settings" },
    trackerStatusField: { label: { en: "Field: tracker status" }, type: "Text", defaultValue: "Tracker Status", bindable: true, section: "settings" },
    payoutStatusMatch: { label: { en: "Payout button: tracker status =" }, type: "Text", defaultValue: "Complete", bindable: true, section: "settings" },

    // ---- money row labels ----
    payoutLabel: { label: { en: "Payout label" }, type: "Text", defaultValue: "Payout Amount", bindable: true },
    materialLabel: { label: { en: "Material label" }, type: "Text", defaultValue: "Material", bindable: true },
    expenseLabel: { label: { en: "Expense label" }, type: "Text", defaultValue: "Expense Amount Rollup", bindable: true },

    // ---- card action buttons ----
    scheduleLabel: { label: { en: "Schedule button label" }, type: "Text", defaultValue: "Schedule", bindable: true },
    assignLabel: { label: { en: "Assign button label" }, type: "Text", defaultValue: "Assign", bindable: true },
    processPayoutLabel: { label: { en: "Process payout button label" }, type: "Text", defaultValue: "Process Payout", bindable: true },

    // ---- calendar (leave blank/0 to auto-use the current UTC month + today) ----
    calendarYear: { label: { en: "Calendar year (0 = current)" }, type: "Number", defaultValue: 0, bindable: true },
    calendarMonth: { label: { en: "Calendar month (0 = current)" }, type: "Number", options: { min: 0, max: 12 }, defaultValue: 0, bindable: true },
    todayDate: { label: { en: "Today override (blank = auto)" }, type: "Text", defaultValue: "", bindable: true },
    dayStartHour: { label: { en: "Week/Day start hour (0-23)" }, type: "Number", options: { min: 0, max: 23, step: 1 }, defaultValue: 0, bindable: true },
    dayEndHour: { label: { en: "Week/Day end hour (1-24)" }, type: "Number", options: { min: 1, max: 24, step: 1 }, defaultValue: 24, bindable: true },

    primaryColor: { label: { en: "Primary color" }, type: "Color", defaultValue: "#10b981", bindable: true },
    accentColor: { label: { en: "Accent color" }, type: "Color", defaultValue: "#6366f1", bindable: true },
    darkMode: {
      label: { en: "Theme mode" }, type: "TextSelect",
      options: { options: [
        { value: "auto", label: { en: "Auto (system)" } },
        { value: "light", label: { en: "Light" } },
        { value: "dark", label: { en: "Dark" } },
      ] }, defaultValue: "auto", bindable: true,
    },
    radius: { label: { en: "Corner radius (px)" }, type: "Number", options: { min: 0, max: 32, step: 1 }, defaultValue: 16, bindable: true },
  },
};
