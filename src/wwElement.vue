<template>
  <div class="pp-root" :class="themeClass" :style="rootStyle">
    <!-- summary -->
    <div v-if="content.showSummary !== false" class="pp-summaryrow">
      <div class="pp-summary" v-for="s in summary" :key="s.label">
        <span class="pp-summary__icon" :class="`pp-icn--${s.tone}`"><svg class="pp-svg" v-bind="svgAttrs"><path :d="ic(s.icon)"></path></svg></span>
        <div><span class="pp-summary__label">{{ s.label }}</span><span class="pp-summary__value">{{ s.value }}</span></div>
      </div>
      <div class="pp-summary pp-summary--progress">
        <span class="pp-summary__label">Progress</span>
        <div class="pp-progress"><div class="pp-progress__bar" :style="{ width: clampPct(content.progress) + '%' }"></div></div>
        <span class="pp-summary__value pp-summary__value--sm">{{ clampPct(content.progress) }}%</span>
      </div>
    </div>

    <!-- tracker list -->
    <div class="pp-card pp-tracker">
      <div class="pp-card__header">
        <h2 class="pp-card__heading pp-card__heading--lg">{{ content.title }}</h2>
        <button v-if="content.showAddButton !== false" class="pp-btn pp-btn--primary" type="button" @click="emit('addNew')">
          <svg class="pp-svg" v-bind="svgAttrs"><path :d="ic('plus')"></path></svg> Add New
        </button>
      </div>

      <div class="pp-jobs">
        <article v-for="(job, i) in jobs" :key="job.id || i" class="pp-job" :class="{ 'pp-job--open': openIndex === i }">
          <header class="pp-job__head">
            <span class="pp-job__avatar" :class="{ 'pp-job__avatar--placeholder': !job.avatar }">
              <img v-if="job.avatar || content.defaultAvatar" :src="job.avatar || content.defaultAvatar" :alt="job.assignee || job.title" />
              <svg v-else class="pp-svg" v-bind="svgAttrs"><path :d="ic('user')"></path></svg>
            </span>
            <span class="pp-job__num">{{ job.jobNumber || '—' }}</span>
            <div class="pp-job__menuwrap">
              <button class="pp-job__chev" type="button" aria-label="Options" @click.stop="toggleMenu(i)">
                <svg class="pp-svg" v-bind="svgAttrs"><path :d="ic('chevron-down')"></path></svg>
              </button>
              <div class="pp-menu" :class="{ 'pp-menu--open': openIndex === i }" @click.stop>
                <button class="pp-menu__item" type="button" @click="act('viewDetails', i)"><svg class="pp-svg" v-bind="svgAttrs"><path :d="ic('eye')"></path></svg> View Details</button>
                <button class="pp-menu__item" type="button" @click="act('openNewTab', i)"><svg class="pp-svg" v-bind="svgAttrs"><path :d="ic('external')"></path></svg> Open New Tab</button>
                <button class="pp-menu__item" type="button" @click="act('assignItems', i)"><svg class="pp-svg" v-bind="svgAttrs"><path :d="ic('edit')"></path></svg> Assign Items</button>
                <button class="pp-menu__item" type="button" @click="act('removeItems', i)"><svg class="pp-svg" v-bind="svgAttrs"><path :d="ic('trash')"></path></svg> Remove Items</button>
                <button v-if="isCanceled(job)" class="pp-menu__item pp-menu__item--danger" type="button" @click="act('reopen', i)"><svg class="pp-svg" v-bind="svgAttrs"><path :d="ic('refresh')"></path></svg> Re-Open</button>
                <button v-else class="pp-menu__item pp-menu__item--danger" type="button" @click="act('cancel', i)"><svg class="pp-svg" v-bind="svgAttrs"><path :d="ic('x-circle')"></path></svg> Cancel</button>
              </div>
            </div>
          </header>

          <div class="pp-job__body">
            <div class="pp-job__row" v-if="job.assignee"><svg class="pp-svg" v-bind="svgAttrs"><path :d="ic('user')"></path></svg><span>{{ job.assignee }}</span></div>
            <div class="pp-job__row" v-if="job.startDate"><svg class="pp-svg" v-bind="svgAttrs"><path :d="ic('calendar')"></path></svg><span>Start: {{ job.startDate }}</span></div>
            <div class="pp-job__row" v-if="job.endDate"><svg class="pp-svg" v-bind="svgAttrs"><path :d="ic('calendar')"></path></svg><span>End: {{ job.endDate }}</span></div>
            <div class="pp-job__row"><svg class="pp-svg" v-bind="svgAttrs"><path :d="ic('list')"></path></svg><span>Number of Tasks: {{ job.numberOfTasks != null ? job.numberOfTasks : 0 }}</span></div>
            <div class="pp-job__row"><svg class="pp-svg" v-bind="svgAttrs"><path :d="ic('check-square')"></path></svg><span>Completed Tasks: {{ job.completedTasks != null ? job.completedTasks : 0 }}</span></div>
            <div class="pp-job__row">
              <svg class="pp-svg" v-bind="svgAttrs"><path :d="ic('monitor')"></path></svg>
              <span class="pp-job__status" :class="`pp-text--${statusTone(job.status)}`">{{ job.status || '—' }}</span>
            </div>
            <div class="pp-job__row" v-if="job.tag"><svg class="pp-svg" v-bind="svgAttrs"><path :d="ic('tag')"></path></svg><span>{{ job.tag }}</span></div>
            <div class="pp-job__row"><svg class="pp-svg" v-bind="svgAttrs"><path :d="ic('dollar')"></path></svg><span>{{ content.payoutLabel }}: {{ money(job.payoutAmount) }}</span></div>
            <div class="pp-job__row"><svg class="pp-svg" v-bind="svgAttrs"><path :d="ic('dollar')"></path></svg><span>{{ content.materialLabel }}: {{ money(job.material) }}</span></div>
            <div class="pp-job__row"><svg class="pp-svg" v-bind="svgAttrs"><path :d="ic('credit-card')"></path></svg><span>{{ content.expenseLabel }}: {{ money(job.expenseAmount) }}</span></div>
          </div>

          <div class="pp-job__actions">
            <button class="pp-btn pp-btn--primary pp-job__btn" type="button" @click="act('schedule', i)">{{ content.scheduleLabel }}</button>
            <button v-if="job.assignee" class="pp-btn pp-btn--soft pp-job__btn" type="button" @click="act('assign', i)">{{ content.assignLabel }}</button>
            <button v-if="job.showPayout" class="pp-btn pp-btn--accent pp-job__btn" type="button" @click="act('processPayout', i)">{{ content.processPayoutLabel }}</button>
          </div>
        </article>

        <div v-if="!jobs.length" class="pp-empty"><svg class="pp-svg" v-bind="svgAttrs"><path :d="ic('briefcase')"></path></svg><span>No trackers yet</span></div>
      </div>
    </div>

    <!-- calendar (same data as the tracker list) -->
    <div v-if="content.showCalendar !== false" class="pp-card pp-calendar">
      <div class="pp-cal__bar">
        <div class="pp-cal__nav">
          <button class="pp-iconbtn pp-iconbtn--sm" type="button" @click="shift(-1)"><svg class="pp-svg" v-bind="svgAttrs"><path :d="ic('chevron-left')"></path></svg></button>
          <button class="pp-btn pp-btn--soft" type="button" @click="goToday">Today</button>
          <button class="pp-iconbtn pp-iconbtn--sm" type="button" @click="shift(1)"><svg class="pp-svg" v-bind="svgAttrs"><path :d="ic('chevron-right')"></path></svg></button>
        </div>
        <strong class="pp-cal__title">{{ calTitle }}</strong>
        <div class="pp-cal__views">
          <button v-for="v in ['Month','Week','Day']" :key="v" class="pp-cal__view" :class="{ 'pp-cal__view--active': v === view }" type="button" @click="setView(v)">{{ v }}</button>
        </div>
      </div>

      <!-- Month view -->
      <template v-if="view === 'Month'">
        <div class="pp-cal__grid pp-cal__grid--head"><span v-for="d in weekDays" :key="d">{{ d }}</span></div>
        <div class="pp-cal__grid">
          <div v-for="(cell, i) in calendarCells" :key="i" class="pp-cal__cell" :class="{ 'pp-cal__cell--muted': !cell.inMonth, 'pp-cal__cell--today': cell.isToday }">
            <span class="pp-cal__num">{{ cell.day }}</span>
            <span class="pp-cal__events">
              <span v-for="(e, j) in cell.events" :key="j" class="pp-cal__chip" :class="`pp-cal__chip--${e.tone || 'primary'}`" @click="emitEvent(e)">{{ e.title }}</span>
            </span>
          </div>
        </div>
      </template>

      <!-- Week / Day time-grid view -->
      <div v-else class="pp-tg" :class="{ 'pp-tg--day': view === 'Day' }">
        <div class="pp-tg__head">
          <div class="pp-tg__corner"></div>
          <div v-for="(c, ci) in gridColumns" :key="ci" class="pp-tg__colhead" :class="{ 'pp-tg__colhead--today': c.isToday }">{{ c.label }}</div>
        </div>
        <div class="pp-tg__scroll">
          <div class="pp-tg__times">
            <div v-for="h in hours" :key="h" class="pp-tg__time"><span>{{ hourLabel(h) }}</span></div>
          </div>
          <div v-for="(c, ci) in gridColumns" :key="ci" class="pp-tg__col" :class="{ 'pp-tg__col--today': c.isToday }">
            <div v-for="h in hours" :key="h" class="pp-tg__slot"></div>
            <div v-for="(e, ei) in c.events" :key="ei" class="pp-tg__event" :class="`pp-tg__event--${e.tone || 'primary'}`" :style="eventStyle(e)" @click="emitEvent(e)">
              <strong class="pp-tg__event-title">{{ e.title }}</strong>
              <span class="pp-tg__event-time">{{ eventTimeLabel(e) }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
const ICONS = {
  plus: "M12 5v14M5 12h14",
  "chevron-down": "M6 9l6 6 6-6",
  "chevron-left": "M15 18l-6-6 6-6",
  "chevron-right": "M9 18l6-6-6-6",
  user: "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
  eye: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  external: "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14 21 3",
  edit: "M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z",
  trash: "M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2",
  refresh: "M23 4v6h-6M1 20v-6h6M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15",
  "x-circle": "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM15 9l-6 6M9 9l6 6",
  briefcase: "M3 7h18a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2zM16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16",
  calendar: "M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z",
  list: "M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01",
  "check-square": "M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11",
  monitor: "M2 3h20v14H2zM8 21h8M12 17v4",
  tag: "M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82zM7 7h.01",
  dollar: "M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6",
  "credit-card": "M1 4h22v16H1zM1 10h22",
  "check-circle": "M22 11.08V12a10 10 0 1 1-5.93-9.14M22 4 12 14.01l-3-3",
};

export default {
  props: { content: { type: Object, required: true }, uid: { type: String, required: false } },
  emits: ["trigger-event"],
  data() {
    return { openIndex: -1, cursor: this.initialCursor(), view: "Month", _onDocClick: null };
  },
  mounted() {
    this._onDocClick = () => { this.openIndex = -1; };
    document.addEventListener("click", this._onDocClick);
  },
  beforeUnmount() {
    if (this._onDocClick) document.removeEventListener("click", this._onDocClick);
  },
  watch: {
    "content.calendarYear"() { this.cursor = this.initialCursor(); },
    "content.calendarMonth"() { this.cursor = this.initialCursor(); },
  },
  computed: {
    jobs() {
      const src = this.content.jobs;
      const arr = Array.isArray(src) ? src : (src && Array.isArray(src.data) ? src.data : []);
      return arr.map((r) => this.mapJob(r));
    },
    // Calendar events come from the SAME work-order collection as the cards.
    events() {
      const out = [];
      this.jobs.forEach((j, idx) => {
        if (!j._start) return;
        const sd = new Date(j._start);
        if (isNaN(sd.getTime())) return;
        const ed = j._end ? new Date(j._end) : null;
        out.push({
          date: j._start,
          start: sd,
          end: ed && !isNaN(ed.getTime()) ? ed : null,
          title: j.assignee || j.title || "Work order",
          tone: this.statusTone(j.status),
          _index: idx, id: j.id, job: j.raw,
        });
      });
      return out;
    },
    svgAttrs() {
      return { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" };
    },
    summary() {
      return [
        { label: "Total Items", value: this.content.totalItems != null ? this.content.totalItems : 0, icon: "list", tone: "info" },
        { label: "Completed", value: this.content.completedItems != null ? this.content.completedItems : 0, icon: "check-circle", tone: "success" },
        { label: "Unassigned", value: this.content.unassignedItems != null ? this.content.unassignedItems : 0, icon: "user", tone: "warning" },
      ];
    },
    today() {
      const d = this.parseDate(this.content.todayDate);
      if (d) return d;
      // Current day, taken in UTC so it lines up with UTC-dated events.
      const n = new Date();
      return new Date(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate());
    },
    weekDays() { return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]; },
    calTitle() {
      const c = this.cursor;
      if (this.view === "Day") return c.toLocaleString("en-US", { weekday: "short", month: "long", day: "numeric", year: "numeric" });
      if (this.view === "Week") {
        const s = this.weekStart(c);
        const e = this.addDays(s, 6);
        const sM = s.toLocaleString("en-US", { month: "short" });
        const eM = e.toLocaleString("en-US", { month: "short" });
        if (s.getMonth() === e.getMonth()) return `${sM} ${s.getDate()} – ${e.getDate()}, ${e.getFullYear()}`;
        return `${sM} ${s.getDate()} – ${eM} ${e.getDate()}, ${e.getFullYear()}`;
      }
      return c.toLocaleString("en-US", { month: "long", year: "numeric" });
    },
    startHour() {
      const n = Number(this.content.dayStartHour);
      return isFinite(n) ? Math.max(0, Math.min(23, Math.floor(n))) : 0;
    },
    endHour() {
      const n = Number(this.content.dayEndHour);
      const v = isFinite(n) && n > 0 ? Math.floor(n) : 24;
      return Math.max(this.startHour + 1, Math.min(24, v));
    },
    hours() {
      const a = [];
      for (let h = this.startHour; h < this.endHour; h++) a.push(h);
      return a;
    },
    gridColumns() {
      if (this.view === "Day") {
        const d = new Date(this.cursor.getFullYear(), this.cursor.getMonth(), this.cursor.getDate());
        return [this.makeColumn(d, true)];
      }
      if (this.view === "Week") {
        const s = this.weekStart(this.cursor);
        return [0, 1, 2, 3, 4, 5, 6].map((i) => this.makeColumn(this.addDays(s, i), false));
      }
      return [];
    },
    calendarCells() {
      const year = this.cursor.getFullYear();
      const month = this.cursor.getMonth();
      const first = new Date(year, month, 1);
      const start = new Date(first);
      start.setDate(1 - first.getDay());
      const byKey = {};
      this.events.forEach((e) => {
        const d = this.parseDate(e.date);
        if (!d) return;
        const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
        (byKey[key] = byKey[key] || []).push(e);
      });
      const cells = [];
      for (let i = 0; i < 42; i++) {
        const d = new Date(start);
        d.setDate(start.getDate() + i);
        const inMonth = d.getMonth() === month;
        const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
        cells.push({ day: d.getDate(), inMonth, isToday: this.sameDay(d, this.today), events: inMonth ? byKey[key] || [] : [] });
      }
      return cells;
    },
    themeClass() {
      const m = this.content.darkMode || "auto";
      return { "pp-auto": m === "auto", "pp-dark": m === "dark", "pp-light": m === "light" };
    },
    rootStyle() {
      return {
        "--pp-primary": this.content.primaryColor || "#10b981",
        "--pp-accent": this.content.accentColor || "#6366f1",
        "--pp-radius": (this.content.radius != null ? this.content.radius : 16) + "px",
      };
    },
  },
  methods: {
    ic(name) { return ICONS[name] || ""; },
    // ---- field mapping helpers ----
    getField(raw, key) {
      if (!raw || !key) return undefined;
      if (Object.prototype.hasOwnProperty.call(raw, key)) return raw[key];
      if (key.indexOf(".") !== -1) {
        return key.split(".").reduce((o, k) => (o == null ? o : o[k]), raw);
      }
      return undefined;
    },
    firstVal(v) { return Array.isArray(v) ? (v.length ? v[0] : "") : (v == null ? "" : v); },
    asText(v) {
      if (v == null) return "";
      if (Array.isArray(v)) return v.filter((x) => x != null && x !== "").join(", ");
      return String(v);
    },
    joinNames(v) {
      if (Array.isArray(v)) return v.filter((x) => x != null && x !== "").map((x) => (typeof x === "object" ? (x.name || x.label || x.title || "") : x)).filter(Boolean).join(", ");
      if (v && typeof v === "object") return v.name || v.label || v.title || "";
      return v == null ? "" : String(v);
    },
    truthy(v) {
      if (v === true) return true;
      if (typeof v === "string") return /^(true|yes|1)$/i.test(v.trim());
      if (typeof v === "number") return v !== 0;
      return false;
    },
    firstAttachmentUrl(val) {
      const arr = Array.isArray(val) ? val : (val ? [val] : []);
      const a = arr[0];
      if (!a) return "";
      if (typeof a === "string") return a;
      if (a.url) return a.url; // prefer full-resolution url
      const t = a.thumbnails;
      if (t && typeof t === "object") return (t.large && t.large.url) || (t.full && t.full.url) || (t.small && t.small.url) || "";
      return a.src || a.thumbnail_url || "";
    },
    fmtDate(str) {
      if (str == null || str === "") return "";
      const d = new Date(str);
      if (isNaN(d.getTime())) return String(str);
      // Display exactly as stored (UTC) — no local timezone conversion.
      return d.toLocaleString("en-US", { timeZone: "UTC", month: "numeric", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true });
    },
    mapJob(raw) {
      const c = this.content;
      const g = (k) => this.getField(raw, k);
      return {
        raw,
        id: this.firstVal(g(c.idField || "id")),
        avatar: this.firstAttachmentUrl(g(c.avatarField || "assignee_headshot")),
        title: this.asText(g(c.titleField || "display")),
        assignee: this.joinNames(g(c.assigneeField || "work_order_assignee_name")),
        jobNumber: this.firstVal(g(c.jobNumberField || "Job ID (from Projects)")),
        startDate: this.fmtDate(g(c.startField || "Start")),
        endDate: this.fmtDate(g(c.endField || "End")),
        numberOfTasks: g(c.numberOfTasksField || "Number of Tasks"),
        completedTasks: g(c.completedTasksField || "Completed Tasks"),
        status: this.asText(g(c.statusField || "Status")),
        tag: this.joinNames(g(c.tagField || "tag_name")),
        payoutAmount: g(c.payoutAmountField || "Payout Amount"),
        material: g(c.materialField || "Material"),
        expenseAmount: g(c.expenseAmountField || "Expense Amount Rollup"),
        processPayout: this.truthy(g(c.processPayoutField || "Process Payout")),
        trackerStatus: this.asText(g(c.trackerStatusField || "Tracker Status")),
        // Payout button: Process Payout is false AND tracker status is complete.
        showPayout: !this.truthy(g(c.processPayoutField || "Process Payout"))
          && this.statusMatches(this.asText(g(c.trackerStatusField || "Tracker Status")), c.payoutStatusMatch || "Complete"),
        _start: g(c.startField || "Start"),
        _end: g(c.endField || "End"),
      };
    },
    statusMatches(value, match) {
      const v = (value || "").toLowerCase().trim();
      const m = (match || "").toLowerCase().trim();
      if (!m) return false;
      return v === m || v.indexOf(m) !== -1;
    },
    initialCursor() {
      // Only honor an explicit year+month override; otherwise default to today
      // (UTC) so the calendar always opens on the current day — no input needed.
      const y = Number(this.content.calendarYear);
      const m = Number(this.content.calendarMonth);
      if (y && m) return new Date(y, m - 1, 1);
      const o = this.parseDate(this.content.todayDate);
      if (o) return new Date(o.getFullYear(), o.getMonth(), o.getDate());
      const n = new Date();
      return new Date(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate());
    },
    addDays(date, n) { const d = new Date(date); d.setDate(d.getDate() + n); return d; },
    weekStart(date) { const d = new Date(date.getFullYear(), date.getMonth(), date.getDate()); d.setDate(d.getDate() - d.getDay()); return d; },
    makeColumn(d, isDay) {
      const label = isDay
        ? d.toLocaleString("en-US", { weekday: "long" })
        : `${d.toLocaleString("en-US", { weekday: "short" })} ${d.getMonth() + 1}/${d.getDate()}`;
      return { date: d, label, isToday: this.sameDay(d, this.today), events: this.eventsForDay(d) };
    },
    eventsForDay(d) {
      return this.events.filter((e) => { const dd = this.parseDate(e.date); return dd && this.sameDay(dd, d); });
    },
    hourLabel(h) { const ap = h < 12 ? "am" : "pm"; let hr = h % 12; if (hr === 0) hr = 12; return hr + ap; },
    utcFloat(d) { if (!d || isNaN(d.getTime())) return this.startHour; return d.getUTCHours() + d.getUTCMinutes() / 60; },
    eventStyle(e) {
      const HOUR = 44; // px per hour, matches .pp-tg__slot height
      const sf = this.utcFloat(e.start);
      let ef = e.end ? this.utcFloat(e.end) : sf + 1;
      let s = Math.max(sf, this.startHour);
      let en = Math.min(ef, this.endHour);
      if (en <= s) en = Math.min(s + 0.75, this.endHour);
      const top = (s - this.startHour) * HOUR;
      const height = Math.max((en - s) * HOUR, 22);
      return { top: top + "px", height: height + "px" };
    },
    fmtTime(d) {
      if (!d || isNaN(d.getTime())) return "";
      return d.toLocaleTimeString("en-US", { timeZone: "UTC", hour: "numeric", minute: "2-digit", hour12: true });
    },
    eventTimeLabel(e) {
      const s = this.fmtTime(e.start);
      const en = e.end ? this.fmtTime(e.end) : "";
      return en ? `${s} – ${en}` : s;
    },
    setView(v) { this.view = v; },
    parseDate(str) {
      if (!str) return null;
      const m = String(str).match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
      if (!m) { const d = new Date(str); return isNaN(d) ? null : d; }
      return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    },
    sameDay(a, b) { return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate(); },
    clampPct(p) { return Math.max(0, Math.min(100, Number(p) || 0)); },
    money(n) {
      if (n == null || n === "") return "$0.00";
      if (typeof n === "string" && isNaN(Number(n))) return n;
      try { return new Intl.NumberFormat("en-US", { style: "currency", currency: this.content.currency || "USD", minimumFractionDigits: 2 }).format(Number(n)); }
      catch (e) { return String(n); }
    },
    isCanceled(job) { return (job.status || "").toLowerCase().includes("cancel"); },
    statusTone(status) {
      const s = (status || "").toLowerCase();
      if (s.includes("cancel")) return "danger";
      if (s.includes("finish") || s.includes("complete") || s.includes("done")) return "success";
      if (s.includes("progress")) return "warning";
      return "muted";
    },
    toggleMenu(i) { this.openIndex = this.openIndex === i ? -1 : i; },
    act(name, i) {
      this.openIndex = -1;
      const job = this.jobs[i] || {};
      this.$emit("trigger-event", { name, event: { index: i, id: job.id, job: job.raw || {} } });
    },
    emit(name) { this.$emit("trigger-event", { name, event: {} }); },
    emitEvent(e) {
      this.$emit("trigger-event", { name: "eventClick", event: { index: e._index, id: e.id, job: e.job || {} } });
    },
    shift(delta) {
      const d = new Date(this.cursor);
      if (this.view === "Month") d.setMonth(d.getMonth() + delta);
      else if (this.view === "Week") d.setDate(d.getDate() + 7 * delta);
      else d.setDate(d.getDate() + delta);
      this.cursor = d;
      this.$emit("trigger-event", { name: "monthChange", event: { year: d.getFullYear(), month: d.getMonth() + 1 } });
    },
    goToday() {
      const t = this.today; this.cursor = new Date(t.getFullYear(), t.getMonth(), t.getDate());
      this.$emit("trigger-event", { name: "monthChange", event: { year: t.getFullYear(), month: t.getMonth() + 1 } });
    },
  },
};
</script>

<style lang="scss" scoped>
.pp-root {
  --surface: #ffffff; --surface-2: #f7f9fc; --surface-3: #eef2f7; --border: #e4e9f0; --border-strong: #d4dbe6;
  --text: #1f2a37; --text-muted: #64748b; --text-subtle: #94a3b8;
  --shadow: 0 1px 2px rgba(16, 24, 40, 0.04), 0 8px 24px rgba(16, 24, 40, 0.06);
  --shadow-sm: 0 1px 2px rgba(16, 24, 40, 0.06);
  --shadow-pop: 0 12px 32px rgba(16, 24, 40, 0.16);
  --success: #10b981; --warning: #f59e0b; --danger: #ef4444; --info: #3b82f6;
  --primary: var(--pp-primary, #10b981); --accent: var(--pp-accent, #6366f1); --radius: var(--pp-radius, 16px);
  box-sizing: border-box; width: 100%; max-width: 100%; container-type: inline-size; color: var(--text);
  display: flex; flex-direction: column; gap: 28px;
  font-family: "Inter", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  -webkit-font-smoothing: antialiased; font-size: 14px; line-height: 1.45;
}
.pp-root *, .pp-root *::before, .pp-root *::after { box-sizing: border-box; }
@mixin dark {
  --surface: #161f30; --surface-2: #1b2638; --surface-3: #202c40; --border: #28344a; --border-strong: #34425c;
  --text: #e8eef7; --text-muted: #94a3b8; --text-subtle: #64748b;
  --shadow: 0 1px 2px rgba(0, 0, 0, 0.4), 0 12px 28px rgba(0, 0, 0, 0.35);
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.3);
  --shadow-pop: 0 12px 32px rgba(0, 0, 0, 0.5);
}
.pp-root.pp-dark { @include dark; }
@media (prefers-color-scheme: dark) { .pp-root.pp-auto { @include dark; } }

.pp-card { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); box-shadow: var(--shadow); padding: clamp(16px, 2.4vw, 24px); }
.pp-card__header { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 18px; flex-wrap: wrap; }
.pp-card__heading { margin: 0; font-size: 18px; font-weight: 700; color: var(--text); }

.pp-btn { display: inline-flex; align-items: center; justify-content: center; gap: 7px; padding: 9px 16px; border-radius: 10px; border: 1px solid transparent; font-size: 13px; font-weight: 600; cursor: pointer; white-space: nowrap; font-family: inherit; transition: filter .15s, background .15s; }
.pp-btn .pp-svg { width: 16px; height: 16px; }
.pp-btn--primary { background: var(--primary); color: #fff; box-shadow: 0 6px 16px color-mix(in srgb, var(--primary) 35%, transparent); }
.pp-btn--primary:hover { filter: brightness(1.06); }
.pp-btn--soft { background: color-mix(in srgb, var(--primary) 14%, transparent); color: var(--primary); }
.pp-btn--soft:hover { background: color-mix(in srgb, var(--primary) 22%, transparent); }
.pp-btn--accent { background: var(--accent); color: #fff; box-shadow: 0 6px 16px color-mix(in srgb, var(--accent) 35%, transparent); }
.pp-btn--accent:hover { filter: brightness(1.06); }

/* summary */
.pp-summaryrow { display: grid; grid-template-columns: 1fr; gap: 14px; }
.pp-summary { display: flex; align-items: center; gap: 12px; padding: 18px; background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); box-shadow: var(--shadow-sm); }
.pp-summary__icon { display: grid; place-items: center; width: 42px; height: 42px; border-radius: 12px; flex: none; }
.pp-summary__icon .pp-svg { width: 20px; height: 20px; }
.pp-icn--info { background: color-mix(in srgb, var(--info) 14%, transparent); color: var(--info); }
.pp-icn--success { background: color-mix(in srgb, var(--success) 14%, transparent); color: var(--success); }
.pp-icn--warning { background: color-mix(in srgb, var(--warning) 14%, transparent); color: var(--warning); }
.pp-summary__label { display: block; font-size: 12px; color: var(--text-muted); font-weight: 600; }
.pp-summary__value { display: block; font-size: 22px; font-weight: 800; color: var(--text); }
.pp-summary__value--sm { font-size: 14px; }
.pp-summary--progress { flex-direction: column; align-items: stretch; justify-content: center; gap: 8px; }
.pp-progress { height: 8px; border-radius: 999px; background: var(--surface-3); overflow: hidden; }
.pp-progress__bar { height: 100%; border-radius: 999px; background: linear-gradient(90deg, var(--primary), color-mix(in srgb, var(--primary) 60%, var(--accent))); transition: width .5s ease; }

/* job cards */
.pp-jobs { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 280px), 1fr)); gap: 18px; }
.pp-job { position: relative; display: flex; flex-direction: column; border: 1px solid var(--border); border-radius: 14px; background: var(--surface-2); padding: 16px; transition: border-color .15s, box-shadow .15s; }
.pp-job--open { z-index: 3; }
.pp-job:hover { border-color: var(--border-strong); box-shadow: var(--shadow-sm); z-index: 4; }
.pp-job__head { display: grid; grid-template-columns: 1fr auto; grid-template-rows: auto auto; align-items: start; gap: 4px 8px; margin-bottom: 14px; }
.pp-job__avatar { grid-row: 1 / 3; grid-column: 1; justify-self: center; display: grid; place-items: center; width: 76px; height: 76px; border-radius: 14px; overflow: hidden; background: var(--surface-3); color: var(--text-subtle); border: 1px solid var(--border); }
.pp-job__avatar img { width: 100%; height: 100%; object-fit: cover; }
.pp-job__avatar--placeholder { background: var(--surface); }
.pp-job__avatar--placeholder img { object-fit: contain; padding: 4px; }
.pp-job__avatar .pp-svg { width: 34px; height: 34px; }
.pp-job__num { grid-column: 1; justify-self: center; font-weight: 700; color: var(--text); font-size: 14px; }
.pp-job__menuwrap { grid-row: 1; grid-column: 2; position: relative; }
.pp-job__chev { display: grid; place-items: center; width: 30px; height: 30px; border-radius: 8px; border: none; background: transparent; color: var(--text-muted); cursor: pointer; transition: background .15s; }
.pp-job__chev:hover { background: var(--surface-3); }
.pp-job__chev .pp-svg { width: 18px; height: 18px; }

.pp-menu { position: absolute; top: 30px; right: 0; min-width: 184px; padding: 6px; background: var(--surface); border: 1px solid var(--border); border-radius: 12px; box-shadow: var(--shadow-pop); z-index: 10; display: flex; flex-direction: column; gap: 2px; transform-origin: top right; opacity: 0; visibility: hidden; transform: translateY(-6px) scale(.97); transition: opacity .16s ease, transform .16s ease, visibility 0s linear .16s; }
.pp-job__menuwrap:hover .pp-menu, .pp-menu--open { opacity: 1; visibility: visible; transform: translateY(0) scale(1); transition: opacity .2s ease .14s, transform .2s ease .14s, visibility 0s; }
.pp-menu__item { display: flex; align-items: center; gap: 10px; padding: 9px 11px; border: none; background: transparent; border-radius: 8px; color: var(--info); font-size: 13.5px; font-weight: 600; cursor: pointer; font-family: inherit; text-align: left; white-space: nowrap; transition: background .12s; }
.pp-menu__item:hover { background: color-mix(in srgb, var(--info) 12%, transparent); }
.pp-menu__item .pp-svg { width: 16px; height: 16px; flex: none; }
.pp-menu__item--danger { color: var(--danger); }
.pp-menu__item--danger:hover { background: color-mix(in srgb, var(--danger) 12%, transparent); }

.pp-job__body { display: flex; flex-direction: column; gap: 9px; padding: 14px 2px; border-top: 1px solid var(--border); }
.pp-job__row { display: flex; align-items: center; gap: 9px; font-size: 13px; color: var(--text-muted); }
.pp-job__row .pp-svg { width: 15px; height: 15px; flex: none; color: var(--text-subtle); }
.pp-job__title { color: var(--text); font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pp-job__status { font-weight: 700; }
.pp-job__actions { margin-top: auto; display: flex; flex-direction: column; gap: 8px; }
.pp-job__btn { width: 100%; }

.pp-text--success { color: var(--success); }
.pp-text--danger { color: var(--danger); }
.pp-text--warning { color: var(--warning); }
.pp-text--muted { color: var(--text-muted); }

.pp-empty { grid-column: 1 / -1; display: flex; flex-direction: column; align-items: center; gap: 10px; padding: 48px 16px; color: var(--text-subtle); }
.pp-empty .pp-svg { width: 34px; height: 34px; }

/* calendar */
.pp-iconbtn { display: inline-grid; place-items: center; border-radius: 9px; border: 1px solid var(--border); background: var(--surface); color: var(--text-muted); cursor: pointer; transition: background .15s, color .15s; }
.pp-iconbtn:hover { background: var(--surface-3); color: var(--text); }
.pp-iconbtn--sm { width: 32px; height: 32px; }
.pp-iconbtn .pp-svg { width: 16px; height: 16px; }
.pp-cal__bar { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 14px; flex-wrap: wrap; }
.pp-cal__nav { display: flex; align-items: center; gap: 8px; }
.pp-cal__title { font-size: 16px; font-weight: 700; color: var(--text); }
.pp-cal__views { display: flex; gap: 4px; padding: 4px; background: var(--surface-2); border-radius: 10px; }
.pp-cal__view { border: none; background: transparent; color: var(--text-muted); padding: 6px 12px; border-radius: 7px; font-size: 12.5px; font-weight: 600; cursor: pointer; font-family: inherit; }
.pp-cal__view--active { background: var(--surface); color: var(--text); box-shadow: var(--shadow-sm); }
.pp-cal__grid { display: grid; grid-template-columns: repeat(7, 1fr); }
.pp-cal__grid--head { margin-bottom: 4px; }
.pp-cal__grid--head span { text-align: center; padding: 6px 0; font-size: 11.5px; font-weight: 700; color: var(--text-subtle); text-transform: uppercase; letter-spacing: .04em; }
.pp-cal__cell { min-height: 88px; border: 1px solid var(--border); margin: -0.5px 0 0 -0.5px; padding: 6px; display: flex; flex-direction: column; gap: 4px; background: var(--surface); min-width: 0; }
.pp-cal__cell--muted { background: var(--surface-2); }
.pp-cal__cell--muted .pp-cal__num { color: var(--text-subtle); }
.pp-cal__cell--today { background: color-mix(in srgb, var(--primary) 8%, var(--surface)); }
.pp-cal__num { font-size: 12.5px; font-weight: 600; color: var(--text); text-align: right; padding: 0 2px; }
.pp-cal__cell--today .pp-cal__num { align-self: flex-end; display: grid; place-items: center; width: 22px; height: 22px; border-radius: 50%; background: var(--primary); color: #fff; }
.pp-cal__events { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.pp-cal__chip { font-size: 10.5px; font-weight: 600; padding: 2px 6px; border-radius: 5px; cursor: pointer; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; background: color-mix(in srgb, var(--primary) 16%, transparent); color: var(--primary); }
.pp-cal__chip--info { background: color-mix(in srgb, var(--info) 16%, transparent); color: var(--info); }
.pp-cal__chip--success { background: color-mix(in srgb, var(--success) 16%, transparent); color: var(--success); }
.pp-cal__chip--warning { background: color-mix(in srgb, var(--warning) 16%, transparent); color: var(--warning); }
.pp-cal__chip--danger { background: color-mix(in srgb, var(--danger) 16%, transparent); color: var(--danger); }
.pp-cal__chip--muted { background: var(--surface-3); color: var(--text-muted); }

/* time grid (week / day) */
.pp-tg { border: 1px solid var(--border); border-radius: 12px; overflow: hidden; }
.pp-tg__head { display: flex; border-bottom: 1px solid var(--border); background: var(--surface-2); }
.pp-tg__corner { width: 56px; flex: none; border-right: 1px solid var(--border); }
.pp-tg__colhead { flex: 1 1 0; min-width: 0; text-align: center; padding: 8px 4px; font-size: 12px; font-weight: 700; color: var(--text-muted); border-left: 1px solid var(--border); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pp-tg__colhead:first-of-type { border-left: none; }
.pp-tg__colhead--today { color: var(--primary); background: color-mix(in srgb, var(--primary) 8%, transparent); }
.pp-tg__scroll { display: flex; max-height: 560px; overflow-y: auto; }
.pp-tg__times { width: 56px; flex: none; border-right: 1px solid var(--border); }
.pp-tg__time { height: 44px; position: relative; }
.pp-tg__time span { position: absolute; top: -8px; right: 6px; font-size: 10.5px; font-weight: 600; color: var(--text-subtle); background: var(--surface); padding: 0 2px; }
.pp-tg__time:first-child span { top: 2px; }
.pp-tg__col { flex: 1 1 0; min-width: 0; position: relative; border-left: 1px solid var(--border); }
.pp-tg__col:first-of-type { border-left: none; }
.pp-tg__col--today { background: color-mix(in srgb, var(--primary) 6%, transparent); }
.pp-tg__slot { height: 44px; border-top: 1px solid var(--border); }
.pp-tg__slot:first-child { border-top: none; }
.pp-tg__event { position: absolute; left: 3px; right: 3px; padding: 3px 6px; border-radius: 6px; overflow: hidden; cursor: pointer; display: flex; flex-direction: column; gap: 1px; border-left: 3px solid currentColor; background: color-mix(in srgb, var(--primary) 16%, var(--surface)); color: var(--primary); transition: filter .15s; }
.pp-tg__event:hover { filter: brightness(0.97); }
.pp-tg__event-title { font-size: 11.5px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: var(--text); }
.pp-tg__event-time { font-size: 10px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pp-tg__event--info { background: color-mix(in srgb, var(--info) 16%, var(--surface)); color: var(--info); }
.pp-tg__event--success { background: color-mix(in srgb, var(--success) 16%, var(--surface)); color: var(--success); }
.pp-tg__event--warning { background: color-mix(in srgb, var(--warning) 16%, var(--surface)); color: var(--warning); }
.pp-tg__event--danger { background: color-mix(in srgb, var(--danger) 16%, var(--surface)); color: var(--danger); }
.pp-tg__event--muted { background: var(--surface-3); color: var(--text-muted); }
.pp-svg { display: block; }

/* Responsive to the element's own width */
@container (min-width: 480px) { .pp-summaryrow { grid-template-columns: repeat(2, 1fr); } }
@container (min-width: 760px) { .pp-summaryrow { grid-template-columns: repeat(4, 1fr); } }
@container (max-width: 560px) {
  .pp-cal__cell { min-height: 60px; }
  .pp-cal__chip { font-size: 0; padding: 3px; }
  .pp-cal__chip::before { content: ""; display: block; width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
}
@supports not (container-type: inline-size) {
  @media (min-width: 760px) { .pp-summaryrow { grid-template-columns: repeat(4, 1fr); } }
  @media (max-width: 560px) {
    .pp-cal__cell { min-height: 60px; }
    .pp-cal__chip { font-size: 0; padding: 3px; }
    .pp-cal__chip::before { content: ""; display: block; width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
  }
}
</style>
