<template>
  <v-container v-if="loading" class="pa-6">
    <v-skeleton-loader type="heading, list-item-avatar-three-line@3" />
  </v-container>

  <v-container v-else class="email-campaigns pa-4 pa-sm-6">
    <!-- Page header -->
    <div class="d-flex align-center flex-wrap mb-1">
      <v-card-title class="pa-0 headline">MTMPRO Email Campaigns</v-card-title>
      <v-spacer />
      <div class="d-flex align-center mr-4" :class="`${sgStatus.color}--text`">
        <v-progress-circular
          v-if="sendgrid.checking"
          indeterminate
          size="14"
          width="2"
          color="grey"
          class="mr-1"
        />
        <v-icon v-else small :color="sgStatus.color" class="mr-1">
          {{ sgStatus.icon }}
        </v-icon>
        <span class="caption">SendGrid {{ sgStatus.label }}</span>
      </div>
      <v-btn
        color="primary"
        :loading="saving"
        :disabled="!selected"
        @click="save"
      >
        <v-icon left small>mdi-content-save-outline</v-icon>
        Save changes
      </v-btn>
    </div>
    <p
      class="explainer grey--text text--darken-1 mb-6"
      style="max-width: 720px"
    >
      Automated email sequences triggered by account events, synced with
      SendGrid. Each condition runs one campaign. Reference a SendGrid template
      by ID, verify it's connected, then chain delays and follow-up emails.
    </p>

    <v-row>
      <!-- LEFT: trigger conditions -->
      <v-col cols="12" md="4" lg="3">
        <v-card outlined>
          <v-card-title class="pb-0">Triggers</v-card-title>
          <v-card-text class="pt-0 mt-n1">
            {{ liveCount }} live · {{ pausedCount }} paused
          </v-card-text>
          <v-list class="pt-0">
            <v-list-item-group v-model="selectedKey" mandatory color="primary">
              <v-list-item
                v-for="c in campaigns"
                :key="c.triggerKey"
                :value="c.triggerKey"
              >
                <v-list-item-icon class="mr-3">
                  <v-icon
                    :color="c.triggerKey === selectedKey ? 'primary' : 'grey'"
                  >
                    {{ iconFor(c.triggerKey) }}
                  </v-icon>
                </v-list-item-icon>
                <v-list-item-content>
                  <v-list-item-title class="body-2 font-weight-medium">
                    {{ c.conditionTitle }}
                  </v-list-item-title>
                  <v-list-item-subtitle class="caption">
                    {{ summaryFor(c) }}
                  </v-list-item-subtitle>
                </v-list-item-content>
                <v-list-item-action>
                  <v-chip
                    x-small
                    label
                    :color="c.status === 'live' ? 'success' : 'grey lighten-2'"
                    :text-color="
                      c.status === 'live' ? 'white' : 'grey darken-1'
                    "
                  >
                    {{ c.status === 'live' ? 'Live' : 'Paused' }}
                  </v-chip>
                </v-list-item-action>
              </v-list-item>
            </v-list-item-group>
          </v-list>
        </v-card>
      </v-col>

      <!-- RIGHT: campaign builder -->
      <v-col v-if="selected" cols="12" md="8" lg="9">
        <v-card outlined>
          <!-- Builder header -->
          <v-card-text class="pb-0">
            <div class="d-flex align-start flex-wrap">
              <div class="flex-grow-1" style="min-width: 240px">
                <v-card-title class="pa-0">
                  {{ selected.conditionTitle }}
                </v-card-title>
              </div>
              <div class="d-flex flex-column align-end">
                <div class="d-flex align-center">
                  <span
                    class="caption font-weight-bold mr-2"
                    :class="
                      selected.status === 'live'
                        ? 'success--text'
                        : 'grey--text'
                    "
                  >
                    {{ selected.status === 'live' ? 'LIVE' : 'PAUSED' }}
                  </span>
                  <v-switch
                    :input-value="selected.status === 'live'"
                    inset
                    dense
                    hide-details
                    color="success"
                    class="mt-0 pt-0"
                    @change="toggleStatus"
                  />
                </div>
                <div class="d-flex align-center mt-1">
                  <span class="caption grey--text">
                    {{ emailCount }} emails · {{ delayCount }} delays
                  </span>
                </div>
              </div>
            </div>

            <!-- First-send timing on its own row so expanding the Scheduled
                 controls never shifts the status / counts block above. -->
            <div class="d-flex align-center flex-wrap mt-3" style="gap: 8px">
              <span class="caption grey--text text--darken-1">First email</span>
              <v-btn-toggle
                v-model="selected.sendTiming"
                mandatory
                dense
                color="primary"
              >
                <v-btn small value="immediate">Immediately</v-btn>
                <v-btn small value="scheduled">Scheduled</v-btn>
              </v-btn-toggle>
              <template v-if="selected.sendTiming === 'scheduled'">
                <span class="caption grey--text">at</span>
                <v-text-field
                  v-model="selected.sendTime"
                  type="time"
                  dense
                  hide-details
                  outlined
                  style="width: 116px"
                />
                <span class="caption grey--text">
                  in the retailer's timezone
                </span>
                <span class="caption grey--text">on</span>
                <v-btn-toggle
                  v-model="selected.sendDays"
                  multiple
                  dense
                  color="warning"
                  class="dow-toggle"
                >
                  <v-btn
                    v-for="(d, di) in dayLetters"
                    :key="di"
                    :value="di"
                    x-small
                  >
                    {{ d }}
                  </v-btn>
                </v-btn-toggle>
                <span class="caption grey--text">
                  {{ dowSummary(selected.sendDays) }}
                </span>
              </template>
            </div>
          </v-card-text>

          <v-divider class="mt-4" />

          <!-- Sequence rail -->
          <v-card-text>
            <v-timeline dense class="pt-0 email-timeline">
              <!-- Trigger start node -->
              <v-timeline-item small fill-dot color="warning" icon="mdi-flash">
                <div class="caps warning--text">Trigger</div>
                <div class="body-2 grey--text text--darken-2">
                  {{ selected.triggerDescription }}
                </div>
              </v-timeline-item>

              <!-- Steps -->
              <v-timeline-item
                v-for="(step, i) in selected.steps"
                :key="step.id || 'new-' + i"
                small
                fill-dot
                :color="dotColor(step)"
                :icon="dotIcon(step)"
              >
                <!-- EMAIL step -->
                <v-card v-if="step.type === 'email'" outlined>
                  <div class="d-flex align-center px-4 py-2 grey lighten-5">
                    <span class="caps">Email {{ emailIndex(i) }}</span>
                    <v-spacer />
                    <v-btn icon x-small @click="removeStep(i)">
                      <v-icon small>mdi-close</v-icon>
                    </v-btn>
                  </div>
                  <v-divider />
                  <div class="pa-4">
                    <v-text-field
                      v-model="step.refTitle"
                      label="Reference title"
                      placeholder="e.g. Welcome email"
                      outlined
                      dense
                      hide-details
                      class="mb-4"
                    />
                    <div class="d-flex align-start">
                      <v-text-field
                        v-model="step.sendgridId"
                        label="SendGrid template ID"
                        placeholder="Paste template ID (d-xxxxxxxx...)"
                        prepend-inner-icon="mdi-identifier"
                        outlined
                        dense
                        hide-details
                        class="mr-2 mono"
                        @input="onIdInput(step)"
                      />
                      <v-btn
                        color="primary"
                        height="40"
                        :loading="step._verifying"
                        @click="verify(step)"
                      >
                        <v-icon left small>mdi-sync</v-icon>
                        Verify
                      </v-btn>
                    </div>

                    <!-- verify states -->
                    <v-alert
                      v-if="step.verify === 'connected' && step.template"
                      text
                      dense
                      color="success"
                      border="left"
                      icon="mdi-check-circle"
                      class="mt-3 mb-0"
                    >
                      <div class="d-flex align-center mb-1">
                        <span
                          class="body-2 font-weight-medium success--text text--darken-1"
                        >
                          Connected to SendGrid
                        </span>
                        <v-chip
                          x-small
                          label
                          color="success"
                          text-color="white"
                          class="ml-2"
                        >
                          Active
                        </v-chip>
                      </div>
                      <div class="detail-grid caption">
                        <span class="grey--text">Template</span>
                        <span class="text--primary">
                          {{ step.template.name }}
                        </span>
                        <span class="grey--text">Subject</span>
                        <span class="text--primary">
                          {{ step.template.subject }}
                        </span>
                        <span class="grey--text">Last edited</span>
                        <span class="text--primary">
                          {{ step.template.edited }}
                        </span>
                      </div>
                    </v-alert>
                    <v-alert
                      v-else-if="step.verify === 'error'"
                      text
                      dense
                      type="error"
                      class="mt-3 mb-0 caption"
                    >
                      No active template found for this ID. Check the ID in your
                      SendGrid dashboard - it should look like
                      <span class="mono">d-1a2b3c…</span>
                    </v-alert>
                  </div>
                </v-card>

                <!-- DELAY step -->
                <v-card v-else outlined class="delay-card pa-4">
                  <div class="d-flex align-center flex-wrap" style="gap: 8px">
                    <span class="caps warning--text text--darken-2">Delay</span>
                    <span class="body-2">Wait</span>
                    <v-text-field
                      v-model.number="step.days"
                      type="number"
                      min="0"
                      dense
                      hide-details
                      outlined
                      class="centered-input"
                      style="width: 64px"
                    />
                    <span class="body-2">days, then send at</span>
                    <v-text-field
                      v-model="step.time"
                      type="time"
                      dense
                      hide-details
                      outlined
                      style="width: 128px"
                    />
                    <span class="caption grey--text">
                      in the retailer's timezone
                    </span>
                    <v-spacer />
                    <v-btn icon x-small @click="removeStep(i)">
                      <v-icon small>mdi-close</v-icon>
                    </v-btn>
                  </div>
                  <div class="d-flex align-center mt-3 flex-wrap">
                    <span class="caption grey--text mr-2">On</span>
                    <v-btn-toggle
                      v-model="step.dow"
                      multiple
                      dense
                      color="warning"
                      class="dow-toggle"
                    >
                      <v-btn
                        v-for="(d, di) in dayLetters"
                        :key="di"
                        :value="di"
                        x-small
                      >
                        {{ d }}
                      </v-btn>
                    </v-btn-toggle>
                    <span class="caption grey--text ml-3">
                      {{ dowSummary(step.dow) }}
                    </span>
                  </div>
                </v-card>
              </v-timeline-item>

              <!-- Add zone -->
              <v-timeline-item
                small
                fill-dot
                color="grey lighten-1"
                icon="mdi-plus"
              >
                <div class="d-flex flex-wrap" style="gap: 8px">
                  <v-btn small outlined color="warning" @click="addDelay">
                    <v-icon left small>mdi-clock-plus-outline</v-icon>
                    Add delay
                  </v-btn>
                  <v-btn small outlined color="primary" @click="addEmail">
                    <v-icon left small>mdi-email-plus-outline</v-icon>
                    Add email
                  </v-btn>
                </div>
              </v-timeline-item>
            </v-timeline>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
  import { globalErrorShow } from '@/utils/utils';

  // Condition icons are a UI concern, keyed by the backend trigger key.
  const ICONS = {
    account_creation: 'mdi-account-plus',
    inactive_5: 'mdi-calendar-clock',
    inactive_10: 'mdi-calendar-alert',
    first_manufacturer: 'mdi-factory',
    first_order: 'mdi-folder-open',
    payment_failure: 'mdi-credit-card-off-outline',
  };

  export default {
    name: 'EmailCampaigns',
    data() {
      return {
        loading: true,
        saving: false,
        campaigns: [],
        selectedKey: null,
        sendgrid: { configured: false, connected: false, checking: true },
        dayLetters: ['S', 'M', 'T', 'W', 'T', 'F', 'S'],
        dayNames: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      };
    },
    computed: {
      selected() {
        return (
          this.campaigns.find((c) => c.triggerKey === this.selectedKey) || null
        );
      },
      liveCount() {
        return this.campaigns.filter((c) => c.status === 'live').length;
      },
      pausedCount() {
        return this.campaigns.filter((c) => c.status !== 'live').length;
      },
      emailCount() {
        return this.selected
          ? this.selected.steps.filter((s) => s.type === 'email').length
          : 0;
      },
      delayCount() {
        return this.selected
          ? this.selected.steps.filter((s) => s.type === 'delay').length
          : 0;
      },
      // Three-state SendGrid indicator: checking -> connected / error / unset.
      sgStatus() {
        if (this.sendgrid.checking) {
          return { color: 'grey', icon: '', label: 'Checking…' };
        }
        if (!this.sendgrid.configured) {
          return {
            color: 'grey',
            icon: 'mdi-alert-decagram-outline',
            label: 'Not configured',
          };
        }
        if (!this.sendgrid.connected) {
          return {
            color: 'warning',
            icon: 'mdi-alert-circle-outline',
            label: 'Connection error',
          };
        }
        return {
          color: 'success',
          icon: 'mdi-check-decagram',
          label: 'Connected',
        };
      },
    },
    async mounted() {
      await this.load();
    },
    methods: {
      async load() {
        try {
          const campaignsResp = await this.$http.get('/email-campaigns');
          this.campaigns = campaignsResp.data.map((c) => ({
            ...c,
            sendTiming: c.sendTiming || 'immediate',
            sendTime: c.sendTime || '10:00',
            sendDays: c.sendDays || [],
            steps: c.steps.map((s) => ({ ...s })),
          }));
          if (this.campaigns.length && !this.selectedKey) {
            this.selectedKey = this.campaigns[0].triggerKey;
          }
        } catch (e) {
          globalErrorShow(this, e);
        }
        this.loading = false;
        // Live SendGrid ping runs after the page renders so its round-trip
        // never delays the initial load.
        this.checkSendgrid();
      },
      async checkSendgrid() {
        this.sendgrid = { configured: false, connected: false, checking: true };
        try {
          const resp = await this.$http.get('/email-campaigns/status');
          const d = resp.data || {};
          this.sendgrid = {
            configured: !!d.configured,
            connected: !!d.connected,
            checking: false,
          };
        } catch (e) {
          this.sendgrid = {
            configured: false,
            connected: false,
            checking: false,
          };
        }
      },
      iconFor(key) {
        return ICONS[key] || 'mdi-email';
      },
      summaryFor(c) {
        const e = c.steps.filter((s) => s.type === 'email').length;
        const d = c.steps.filter((s) => s.type === 'delay').length;
        const parts = [`${e} ${e === 1 ? 'email' : 'emails'}`];
        if (d) parts.push(`${d} ${d === 1 ? 'delay' : 'delays'}`);
        return parts.join(' · ');
      },
      // 1-based index of an email step among the email steps.
      emailIndex(i) {
        let n = 0;
        for (let j = 0; j <= i; j++) {
          if (this.selected.steps[j].type === 'email') n++;
        }
        return n;
      },
      dotColor(step) {
        if (step.type === 'delay') return 'warning';
        return step.verify === 'connected' ? 'primary' : 'grey lighten-1';
      },
      dotIcon(step) {
        return step.type === 'delay'
          ? 'mdi-clock-outline'
          : 'mdi-email-outline';
      },
      dowSummary(dow) {
        if (!dow || !dow.length) return '(any day)';
        return dow
          .slice()
          .sort((a, b) => a - b)
          .map((d) => this.dayNames[d])
          .join(', ');
      },
      toggleStatus() {
        if (!this.selected) return;
        this.selected.status =
          this.selected.status === 'live' ? 'paused' : 'live';
      },
      onIdInput(step) {
        step.verify = 'idle';
        step.template = null;
      },
      addEmail() {
        this.selected.steps.push({
          id: null,
          type: 'email',
          refTitle: '',
          sendgridId: '',
          verify: 'idle',
          template: null,
        });
      },
      addDelay() {
        this.selected.steps.push({
          id: null,
          type: 'delay',
          days: 1,
          time: '10:00',
          dow: [],
        });
      },
      removeStep(i) {
        this.selected.steps.splice(i, 1);
      },
      async verify(step) {
        if (!step.sendgridId) return;
        this.$set(step, '_verifying', true);
        try {
          const resp = await this.$http.post('/email-campaigns/verify', {
            sendgridTemplateId: step.sendgridId,
          });
          if (resp.data && resp.data.connected) {
            step.verify = 'connected';
            step.template = resp.data.template;
          } else {
            step.verify = 'error';
            step.template = null;
          }
        } catch (e) {
          step.verify = 'error';
          step.template = null;
        }
        this.$set(step, '_verifying', false);
      },
      async save() {
        if (!this.selected) return;
        this.saving = true;
        try {
          const payload = {
            title: this.selected.title,
            status: this.selected.status,
            sendTiming: this.selected.sendTiming,
            sendTime: this.selected.sendTime,
            sendDays: this.selected.sendDays,
            steps: this.selected.steps.map((s) =>
              s.type === 'email'
                ? {
                    type: 'email',
                    refTitle: s.refTitle,
                    sendgridTemplateId: s.sendgridId,
                  }
                : {
                    type: 'delay',
                    delayDays: Number(s.days) || 0,
                    sendTime: s.time,
                    daysOfWeek: s.dow,
                  }
            ),
          };
          const resp = await this.$http.put(
            `/email-campaigns/${this.selected.triggerKey}`,
            payload
          );
          // Merge server truth (ids, re-verified state) back into the list.
          const idx = this.campaigns.findIndex(
            (c) => c.triggerKey === resp.data.triggerKey
          );
          if (idx !== -1) {
            this.$set(this.campaigns, idx, {
              ...resp.data,
              steps: resp.data.steps.map((s) => ({ ...s })),
            });
          }
          this.$root.openSnackbar({
            message: 'Campaign saved',
            color: 'success',
          });
        } catch (e) {
          globalErrorShow(this, e);
        }
        this.saving = false;
      },
    },
  };
</script>

<style scoped lang="scss">
  // The delay card is an amber dashed panel in the design; Vuetify's outlined
  // card can't express that, so this is the smallest custom override for it.
  .delay-card {
    border-style: dashed !important;
    border-color: rgba(202, 138, 10, 0.5) !important;
    background: rgba(202, 138, 10, 0.05) !important;
  }

  .detail-grid {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 2px 14px;
    margin-top: 6px;
  }

  .mono ::v-deep input,
  .mono {
    font-family: ui-monospace, Menlo, monospace;
  }

  .centered-input ::v-deep input {
    text-align: center;
  }

  // Rounded day-of-week toggle buttons to match the design's circular chips.
  .dow-toggle ::v-deep .v-btn {
    min-width: 30px;
    width: 30px;
    height: 30px;
    border-radius: 50% !important;
    margin-right: 4px;
  }
</style>
