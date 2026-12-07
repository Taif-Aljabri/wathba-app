/** Shared client state (kept in memory; only the login token is persisted). */

const TOKEN_KEY = 'wt';

function loadToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export const state = {
  token: loadToken(),
  user: null, // last loaded profile
  fields: null, // list of selectable fields (loaded once)
  achievementFilter: 'all', // 'all' | 'certificate' | 'project' | 'experience' | 'tech' | 'soft'
  cv: { template: 0, achievements: null, skills: null, data: null }
};

export function setToken(token) {
  state.token = token;
  try {
    token ? localStorage.setItem(TOKEN_KEY, token) : localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* storage can be unavailable (private mode); the session just won't persist */
  }
}
