const { Skill, Gap } = require('../models');
const { fieldOf } = require('./fields');
const { normalize } = require('../utils/text');

/** True when the user's skills already cover an expected skill (fuzzy name match). */
function isOwned(ownedNames, expectedName) {
  const target = normalize(expectedName);
  return ownedNames.some(
    (owned) => owned === target || (owned.length > 3 && (owned.includes(target) || target.includes(owned)))
  );
}

/**
 * Keeps the user's gaps in sync with their field and skills and returns the visible ones.
 *
 * A gap is an expected skill for the user's field that the user does not have.
 *  - missing skill, no record yet      -> create a gap
 *  - skill now owned                   -> remove its gap
 *  - gap the user deleted (`deleted`)  -> kept hidden so it is not recreated
 *
 * Written to need few database round trips: two parallel reads, then at most
 * one bulk insert and one bulk delete running in parallel.
 */
async function syncGaps(user) {
  const field = fieldOf(user.field);
  if (!field) {
    await Gap.deleteMany({ user: user._id });
    return [];
  }

  const [skills, gaps] = await Promise.all([
    Skill.find({ user: user._id }, 'name').lean(),
    Gap.find({ user: user._id })
  ]);
  const ownedNames = [...new Set(skills.map((skill) => normalize(skill.name)))];
  const existingByKey = new Map(gaps.map((gap) => [gap.key, gap]));
  const validKeys = new Set(field.skills.map((skill) => skill.id));

  const toCreate = [];
  const toDelete = [];
  for (const expected of field.skills) {
    const existing = existingByKey.get(expected.id);
    if (isOwned(ownedNames, expected.name)) {
      if (existing && !existing.deleted) toDelete.push(existing._id);
    } else if (!existing) {
      toCreate.push({
        user: user._id,
        key: expected.id,
        name: expected.name,
        type: expected.type,
        reason: `من المهارات المعروفة في تخصص ${field.name}: ${expected.why}`
      });
    }
  }
  for (const gap of gaps) if (!validKeys.has(gap.key)) toDelete.push(gap._id); // field changed

  const [created] = await Promise.all([
    toCreate.length ? Gap.insertMany(toCreate) : [],
    toDelete.length ? Gap.deleteMany({ _id: { $in: toDelete } }) : null
  ]);

  const removed = new Set(toDelete.map(String));
  const position = new Map(field.skills.map((skill, index) => [skill.id, index]));
  return [...gaps, ...created]
    .filter((gap) => !gap.deleted && !removed.has(String(gap._id)))
    .sort((a, b) => position.get(a.key) - position.get(b.key));
}

module.exports = { syncGaps };
