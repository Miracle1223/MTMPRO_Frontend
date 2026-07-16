import Vue from 'vue';
import auth0 from 'auth0-js';
import jwtDecode from 'jwt-decode';

import { mapActions } from 'vuex';

import store from '../store';
/** Define a default action to perform after authentication */
const DEFAULT_REDIRECT_CALLBACK = () => {
  window.history.replaceState({}, document.title, window.location.pathname);
};

const AUTH_STORAGE_KEY = 'mtmpro_auth';

let instance;

/** Returns the current instance of the SDK */
export const getInstance = () => instance;

/** Creates an instance of the Auth0 SDK. If one has already been created, it returns that instance */
export const useAuth0 = ({
  onRedirectCallback = DEFAULT_REDIRECT_CALLBACK,
  redirectUri = window.location.origin,
  ...options
}) => {
  if (instance) return instance;

  // The 'instance' is simply a Vue object
  instance = new Vue({
    store,
    data() {
      return {
        authLoading: true,
        isAuthenticated: false,
        isDisabled: false,
        sessionExpired: false,
        notLinked: false,
        user: {},
        accessToken: null,
        accessTokenClaims: null,
        auth0Client: null,
        popupOpen: false,
        error: null,
      };
    },
    methods: {
      ...mapActions(['setStoreId', 'setPortalId']),

      async setData(authResult) {
        this.notLinked = false;
        try {
          const resp = await fetch(
            `${process.env.VUE_APP_BASE_API_URL}/stores/check`,
            {
              headers: {
                Authorization: `Bearer ${authResult.accessToken}`,
                'X-Device-ID': localStorage.getItem('deviceId') || '',
              },
            }
          );
          if (resp.ok) {
            // No role claim = identity not linked to an MTMPRO account.
            // Don't start a session; flag it so the caller shows the notice.
            const roles =
              jwtDecode(authResult.accessToken)?.[
                `${process.env.VUE_APP_AUDIENCE}/roles`
              ] || [];
            if (roles.length === 0) {
              this._clearPersistedTokens();
              this.clearData(null);
              this.notLinked = true; // after clearData so it survives
              return;
            }
            const intlResponse = await this.fetchInternationalSettings(
              authResult.idTokenPayload.sub,
              authResult.accessToken
            );
            console.log('intl response ACTION', intlResponse);
            this.error = '';
            this.user = {
              language: intlResponse?.language,
              datePreference: intlResponse?.datePreference,
              ...authResult.idTokenPayload,
            };
            this.isAuthenticated = true;
            this.sessionExpired = false;
            this.accessToken = authResult.accessToken;
            this.accessTokenClaims = jwtDecode(this.accessToken);
            this.authLoading = false;

            this._persistTokens(authResult);
            this._scheduleRefresh();
            return;
          }
          if (resp.status === 403) {
            this.isDisabled = true;
            this.clearData('Your account is disabled');
            return;
          }
          // 401 (expired/invalid token) or any other non-success status —
          // clear auth state so the app does not hang with authLoading = true.
          // Capture the status in this.error so callers (e.g. loginWithCredentials)
          // can surface a meaningful message instead of silently swallowing it.
          this._clearPersistedTokens();
          this.sessionExpired = true;
          this.clearData(
            new Error(`Session check failed (status ${resp.status})`)
          );
        } catch (err) {
          // Network error or unexpected exception during the check call.
          // Tag it so loginWithCredentials can distinguish "server unreachable"
          // from "token rejected" when building the user-facing message.
          this.clearData(
            err || new Error('Network error while contacting server')
          );
        }
      },
      /** Fetches the international settings */
      async fetchInternationalSettings(userId, accessToken) {
        try {
          // Decode token to check role before making the call
          const tokenClaims = jwtDecode(accessToken);
          const roles = tokenClaims[`${process.env.VUE_APP_AUDIENCE}/roles`];

          // Only fetch settings for manufacturer roles
          if (
            !roles.includes('mtmproManufAdmin') &&
            !roles.includes('mtmproManufRep')
          ) {
            return {
              language: 'en',
              datePreference: 'US',
            };
          }

          const response = await fetch(
            `${process.env.VUE_APP_BASE_API_URL}/stores/user/international-settings/${userId}`,
            {
              headers: { Authorization: `Bearer ${accessToken}` },
            }
          );

          if (response.ok) {
            const data = await response.json();
            const { language, datePreference } = data;

            if (!datePreference) {
              await fetch(
                `${process.env.VUE_APP_BASE_API_URL}/stores/user/update-international-settings`,
                {
                  method: 'PUT',
                  headers: {
                    Authorization: `Bearer ${accessToken}`,
                    'Content-Type': 'application/json',
                  },
                  body: JSON.stringify({
                    userId: userId,
                    datePreference: 'US',
                  }),
                }
              );
            }

            return {
              language: language || 'en',
              datePreference: datePreference || 'US',
            };
          }

          return {
            language: 'en',
            datePreference: 'US',
          };
        } catch (error) {
          console.error('fetch error:', error);
          return {
            language: 'en',
            datePreference: 'US',
          };
        }
      },
      clearData(err) {
        this.error = err;
        this.isAuthenticated = false;
        this.user = {};
        this.accessToken = null;
        this.accessTokenClaims = null;
        this.authLoading = false;
        this._clearRefreshTimer();
      },

      _scheduleRefresh() {
        this._clearRefreshTimer();
        if (!this.accessTokenClaims || !this.accessTokenClaims.exp) return;
        const REFRESH_LEAD_MS = 60 * 1000;
        const msUntilRefresh =
          this.accessTokenClaims.exp * 1000 - Date.now() - REFRESH_LEAD_MS;
        if (msUntilRefresh <= 0) {
          this._proactiveRefresh();
          return;
        }
        this._refreshTimer = setTimeout(
          () => this._proactiveRefresh(),
          msUntilRefresh
        );
      },

      _clearRefreshTimer() {
        if (this._refreshTimer) {
          clearTimeout(this._refreshTimer);
          this._refreshTimer = null;
        }
      },

      async _proactiveRefresh() {
        if (!this.isAuthenticated) return;
        try {
          const newToken = await this.getTokenSilently();
          console.log('newToken', newToken);
          this.accessToken = newToken;
          this.accessTokenClaims = jwtDecode(newToken);
          this._tokenChannel.postMessage({
            type: 'TOKEN_UPDATE',
            token: newToken,
          });
          this._scheduleRefresh();
        } catch (_) {
          // Silent refresh failed. Don't force a sign-out here — the next API
          // request will hit the 401 interceptor, which handles the redirect
          // with the proper reason + returnTo.
        }
      },

      _persistTokens(authResult) {
        try {
          const claims = jwtDecode(authResult.accessToken);
          localStorage.setItem(
            AUTH_STORAGE_KEY,
            JSON.stringify({
              accessToken: authResult.accessToken,
              idToken: authResult.idToken,
              idTokenPayload: authResult.idTokenPayload,
              expiresAt: (claims.exp || 0) * 1000,
            })
          );
        } catch (_) {}
      },

      _clearPersistedTokens() {
        localStorage.removeItem(AUTH_STORAGE_KEY);
      },

      _restoreTokens() {
        try {
          const raw = localStorage.getItem(AUTH_STORAGE_KEY);
          if (!raw) return null;
          const stored = JSON.parse(raw);
          if (!stored.accessToken || Date.now() >= stored.expiresAt) {
            this._clearPersistedTokens();
            return null;
          }
          return {
            accessToken: stored.accessToken,
            idToken: stored.idToken,
            idTokenPayload: stored.idTokenPayload,
          };
        } catch (_) {
          this._clearPersistedTokens();
          return null;
        }
      },

      /** Authenticates the user using the credential */
      loginWithCredentials(username, password, targetUrl = '/') {
        return new Promise((resolve, reject) => {
          this.auth0Client.client.login(
            {
              realm: process.env.VUE_APP_REALM,
              username: username,
              password: password,
              scope:
                'openid profile email address phone read:users read:user_idp_tokens update:users read:users_app_metadata',
              audience: options.audience,
            },
            async (err, authResult) => {
              if (err) {
                this.clearData(err);
                reject(err);
                return;
              }
              if (!authResult.idTokenPayload && authResult.idToken) {
                authResult.idTokenPayload = jwtDecode(authResult.idToken);
              }
              await this.setData(authResult);
              // setData can leave us unauthenticated for several reasons:
              //  - account disabled (403): isDisabled = true; SignIn.vue has a
              //    dedicated v-if block for this, so don't raise a snackbar.
              //  - any other non-success status (401, 5xx, etc.) or a network
              //    error: surface a useful message so the form doesn't appear
              //    to silently reset.
              if (!this.isAuthenticated) {
                if (this.isDisabled) {
                  resolve(authResult);
                  return;
                }
                const cause = this.error;
                const causeMsg =
                  (cause &&
                    (cause.message ||
                      (typeof cause === 'string' ? cause : ''))) ||
                  '';
                const description = causeMsg
                  ? `Could not verify your session with the server (${causeMsg}). Please try again.`
                  : 'Could not verify your session with the server. Please try again.';
                reject({ description });
                return;
              }
              this._tokenChannel.postMessage({
                type: 'TOKEN_UPDATE',
                token: authResult.accessToken,
              });
              onRedirectCallback(
                { ...authResult, appState: { targetUrl } },
                this
              );
              resolve(authResult);
            }
          );
        });
      },
      /**
       * Silently authenticates using an existing Auth0 SSO session (e.g. the one
       * established by the Google signup popup) and routes into the app, mirroring
       * loginWithCredentials. Used to drop a freshly-registered Google user straight
       * into their new account without a password. Rejects if there is no session.
       */
      loginSilently(targetUrl = '/') {
        return new Promise((resolve, reject) => {
          this.auth0Client.checkSession({}, async (err, authResult) => {
            if (err) {
              reject(err);
              return;
            }
            if (authResult && authResult.accessToken && authResult.idToken) {
              if (!authResult.idTokenPayload && authResult.idToken) {
                authResult.idTokenPayload = jwtDecode(authResult.idToken);
              }
              await this.setData(authResult);
              if (this.isAuthenticated) {
                this._tokenChannel.postMessage({
                  type: 'TOKEN_UPDATE',
                  token: authResult.accessToken,
                });
                onRedirectCallback(
                  { ...authResult, appState: { targetUrl } },
                  this
                );
                resolve(authResult);
              } else {
                reject(new Error('Silent login did not authenticate'));
              }
            } else {
              reject(new Error('No active session for silent login'));
            }
          });
        });
      },
      /** Returns the access token. If the token is invalid or missing, a new one is retrieved */
      getTokenSilently() {
        return new Promise((resolve, reject) => {
          this.auth0Client.checkSession({}, (err, authResult) => {
            if (err) {
              // If Auth0 explicitly reports that the session has expired or requires
              // user interaction, the stored token is also invalid — don't use it as a
              // fallback because it will just cause another 401 on the next API call.
              const isAuthSessionError = [
                'login_required',
                'consent_required',
                'interaction_required',
              ].includes(err.error);
              if (isAuthSessionError) {
                this._clearPersistedTokens();
                reject(err);
                return;
              }
              // For transient errors (network timeout, etc.) try the stored token.
              const restored = this._restoreTokens();
              if (restored) {
                resolve(restored.accessToken);
              } else {
                reject(err);
              }
            } else {
              this._persistTokens(authResult);
              resolve(authResult.accessToken);
            }
          });
        });
      },
      /** Logs the user out and removes their session on the authorization server */
      logout(o) {
        this._clearPersistedTokens();
        this._tokenChannel.postMessage({ type: 'LOGOUT' });
        return this.auth0Client.logout(o);
      },
    },
    /** Use this lifecycle method to instantiate the SDK client */
    async created() {
      if (!localStorage.getItem('deviceId')) {
        const deviceId = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(
          /[xy]/g,
          (c) => {
            const r = (Math.random() * 16) | 0;
            return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
          }
        );
        localStorage.setItem('deviceId', deviceId);
      }

      this._tokenChannel = new BroadcastChannel('mtmpro_auth_sync');
      this._tokenChannel.onmessage = (event) => {
        if (event.data.type === 'TOKEN_UPDATE') {
          this.accessToken = event.data.token;
          this.accessTokenClaims = jwtDecode(this.accessToken);
        } else if (event.data.type === 'LOGOUT') {
          this._clearPersistedTokens();
          this.clearData(null);
          window.location.replace('/signin?reason=logged_out');
        }
      };

      this.auth0Client = new auth0.WebAuth({
        domain: options.domain,
        clientID: options.clientId,
        audience: options.audience,
        redirectUri: redirectUri,
        responseType: 'token id_token',
        scope:
          'openid profile email address phone read:users read:user_idp_tokens update:users read:users_app_metadata',
      });

      // A signup popup hands its result back to the opener. Gate on the popup's
      // own path (/create-account, the only popup.authorize redirect): opener
      // also stays set on tabs opened from a target="_blank" link, so opener
      // plus an auth hash alone would swallow a normal full-page sign-in on '/'
      // and hang forever on popup.callback().
      const isAuthCallbackHash =
        window.location.hash.includes('access_token=') ||
        window.location.hash.includes('id_token=') ||
        window.location.hash.includes('code=') ||
        window.location.hash.includes('error=');
      if (
        window.opener &&
        window.opener !== window &&
        isAuthCallbackHash &&
        window.location.pathname === '/create-account'
      ) {
        this.auth0Client.popup.callback();
        return;
      }

      if (
        window.location.hash.includes('access_token=') ||
        window.location.hash.includes('error=')
      ) {
        this.auth0Client.parseHash(async (err, authResult) => {
          // Hash is already read; drop it so no reload or Back press sees tokens.
          window.history.replaceState(
            {},
            document.title,
            window.location.pathname + window.location.search
          );
          if (err) {
            // The linking Action denies with account_link_failed. Redirect this
            // tab only (not this.logout, which broadcasts LOGOUT and evicts other tabs).
            const desc = err.errorDescription || err.error_description;
            if (desc === 'account_link_failed') {
              window.location.replace('/signin?reason=account_link_failed');
              return;
            }
            // Hard deny: unauthorized = blocked user, access_denied = Action
            // deny. Show the notice instead of a silent bounce to /signin.
            if (err.error === 'access_denied' || err.error === 'unauthorized') {
              window.location.replace('/signin?reason=signin_unavailable');
              return;
            }
            // Other error codes only appear in the URL hash; log so we can add them.
            console.warn('Auth0 sign-in callback error:', err.error, desc);
            this.clearData(err);
            return;
          }
          await this.setData(authResult);
          if (this.notLinked) {
            // Clear the Auth0 SSO session so this roleless login isn't
            // silently restored on reload, then show the notice.
            this.logout({
              returnTo:
                window.location.origin + '/signin?reason=google_no_account',
            });
            return;
          }
          if (this.isAuthenticated) {
            this._tokenChannel.postMessage({
              type: 'TOKEN_UPDATE',
              token: authResult.accessToken,
            });
            onRedirectCallback(authResult, this);
          }
        });
      } else {
        this.auth0Client.checkSession({}, async (err, authResult) => {
          if (err) {
            // A surviving SSO session can re-run the Action; if it denies,
            // show the notice instead of a silent clear (matches the parseHash branch).
            const desc = err.errorDescription || err.error_description;
            if (
              err.error === 'access_denied' &&
              desc === 'account_link_failed'
            ) {
              window.location.replace('/signin?reason=account_link_failed');
              return;
            }
            // Same notice on a hard-denied silent session. Skip the redirect
            // when it is already showing so the reload does not loop.
            if (
              (err.error === 'access_denied' || err.error === 'unauthorized') &&
              window.location.search.indexOf('reason=signin_unavailable') === -1
            ) {
              window.location.replace('/signin?reason=signin_unavailable');
              return;
            }
            const restored = this._restoreTokens();
            if (restored) {
              await this.setData(restored);
              if (this.isAuthenticated) {
                this._tokenChannel.postMessage({
                  type: 'TOKEN_UPDATE',
                  token: restored.accessToken,
                });
                onRedirectCallback(restored, this);
              }
            } else {
              this.clearData(err);
            }
            return;
          }
          if (authResult && authResult.accessToken && authResult.idToken) {
            await this.setData(authResult);
            if (this.isAuthenticated) {
              this._tokenChannel.postMessage({
                type: 'TOKEN_UPDATE',
                token: authResult.accessToken,
              });
              onRedirectCallback(authResult, this);
            }
          } else {
            // checkSession returned no usable result — treat as unauthenticated.
            this.clearData(null);
          }
        });
      }
    },
    computed: {
      isGlobalAdmin() {
        if (!this.accessTokenClaims) {
          return false;
        }
        return this.accessTokenClaims[
          `${process.env.VUE_APP_AUDIENCE}/roles`
        ].includes('mtmproGlobalAdmin');
      },
      isStoreOwner() {
        if (!this.accessTokenClaims) {
          return false;
        }
        return this.accessTokenClaims[
          `${process.env.VUE_APP_AUDIENCE}/roles`
        ].includes('mtmproStoreOwner');
      },
      isStoreAdmin() {
        if (!this.accessTokenClaims) {
          return false;
        }
        return this.accessTokenClaims[
          `${process.env.VUE_APP_AUDIENCE}/roles`
        ].includes('mtmproStoreAdmin');
      },
      isStoreUser() {
        if (!this.accessTokenClaims) {
          return false;
        }
        return this.accessTokenClaims[
          `${process.env.VUE_APP_AUDIENCE}/roles`
        ].includes('mtmproStoreUser');
      },
      isManufAdmin() {
        if (!this.accessTokenClaims) {
          return false;
        }
        return this.accessTokenClaims[
          `${process.env.VUE_APP_AUDIENCE}/roles`
        ].includes('mtmproManufAdmin');
      },
      isManufRep() {
        if (!this.accessTokenClaims) {
          return false;
        }
        return this.accessTokenClaims[
          `${process.env.VUE_APP_AUDIENCE}/roles`
        ].includes('mtmproManufRep');
      },
    },
    watch: {
      isStoreOwner(val) {
        if (val) {
          this.setStoreId(
            this.accessTokenClaims[`${process.env.VUE_APP_AUDIENCE}/storeId`]
          );
        }
      },
      isStoreAdmin(val) {
        if (val) {
          this.setStoreId(
            this.accessTokenClaims[`${process.env.VUE_APP_AUDIENCE}/storeId`]
          );
        }
      },
      isStoreUser(val) {
        if (val) {
          this.setStoreId(
            this.accessTokenClaims[`${process.env.VUE_APP_AUDIENCE}/storeId`]
          );
        }
      },
      isManufAdmin(val) {
        if (val) {
          this.setPortalId(
            this.accessTokenClaims[`${process.env.VUE_APP_AUDIENCE}/portalId`]
          );
        }
      },
      isManufRep(val) {
        if (val) {
          this.setPortalId(
            this.accessTokenClaims[`${process.env.VUE_APP_AUDIENCE}/portalId`]
          );
        }
      },
    },
  });

  return instance;
};

// Create a simple Vue plugin to expose the wrapper object throughout the application
export const Auth0Plugin = {
  install(Vue, options) {
    Vue.prototype.$auth = useAuth0(options);
  },
};
