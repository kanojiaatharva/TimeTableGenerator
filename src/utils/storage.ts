import { StudentProfile, TimetableResult } from '../types';
import { PRESET_PROFILES } from '../data/presets';

const STORAGE_KEY_PROFILE = 'ai_timetable_profile_v1';
const STORAGE_KEY_RESULT = 'ai_timetable_result_v1';

export function loadSavedProfile(): StudentProfile {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_PROFILE);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (err) {
    console.error('Failed to parse saved profile:', err);
  }
  return PRESET_PROFILES.cs_undergrad.profile;
}

export function saveProfile(profile: StudentProfile): void {
  try {
    localStorage.setItem(STORAGE_KEY_PROFILE, JSON.stringify(profile));
  } catch (err) {
    console.error('Failed to save profile:', err);
  }
}

export function loadSavedTimetable(): TimetableResult | null {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_RESULT);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (err) {
    console.error('Failed to parse saved timetable:', err);
  }
  return null;
}

export function saveTimetable(timetable: TimetableResult): void {
  try {
    localStorage.setItem(STORAGE_KEY_RESULT, JSON.stringify(timetable));
  } catch (err) {
    console.error('Failed to save timetable:', err);
  }
}
