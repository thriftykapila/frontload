// Lightweight on-device profile captured during first-run onboarding and used
// to personalise the dashboard, Browse defaults, and the guide track. Stored in
// localStorage only — nothing leaves the device.
const KEY = 'ffm_profile_v1';
const DONE_KEY = 'ffm_onboarded_v1';

export const TIMELINES = [
  { id: 'day', label: 'Tomorrow', hint: 'Cram the essentials today', track: 'regular' },
  { id: 'week', label: 'About a week', hint: 'Focused daily drilling', track: 'regular' },
  { id: 'month', label: 'A month or more', hint: 'Deep, thorough prep', track: 'advanced' },
];

export const LEVELS = [
  { id: 'mid', label: 'Mid-level', hint: 'Solidify fundamentals' },
  { id: 'senior', label: 'Senior', hint: 'Depth + system design' },
  { id: 'staff', label: 'Staff+', hint: 'Architecture & trade-offs' },
];

export function readProfile() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

export function saveProfile(profile) {
  try {
    localStorage.setItem(KEY, JSON.stringify(profile));
    localStorage.setItem(DONE_KEY, '1');
  } catch (e) {
    /* ignore */
  }
}

export function hasOnboarded() {
  try {
    return localStorage.getItem(DONE_KEY) === '1';
  } catch (e) {
    return true; // fail closed: don't nag if storage is unavailable
  }
}

export function markOnboarded() {
  try {
    localStorage.setItem(DONE_KEY, '1');
  } catch (e) {
    /* ignore */
  }
}
