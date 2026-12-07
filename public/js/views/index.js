import { splash } from './splash.js';
import { login, signup } from './auth.js';
import { home } from './home.js';
import { achievements, skills, addAchievement, addSkill } from './achievements.js';
import { gaps, gap } from './gaps.js';
import { plan } from './plan.js';
import { assistant } from './assistant.js';
import { account, profile } from './account.js';
import { profileForm } from './profile-forms.js';
import { cv } from './cv.js';

/**
 * Route table: the first segment of the URL hash picks the view.
 * A view has render(ctx) -> HTML, an optional bind(root, ctx), and `cache: true`
 * when its last render can be shown instantly on the next visit.
 */
export const views = {
  splash,
  login,
  signup,
  home,
  ach: achievements,
  skills,
  'add-ach': addAchievement,
  'add-skill': addSkill,
  gaps,
  gap,
  plan,
  assistant,
  account,
  profile,
  p: profileForm,
  cv
};
