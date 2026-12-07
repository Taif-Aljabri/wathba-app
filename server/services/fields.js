const FIELDS = require('../data/fields');

/** Returns the field definition for a key, or undefined. */
const fieldOf = (key) => FIELDS.find((field) => field.key === key);

/** Public list shown in the field picker. */
const listFields = () => FIELDS.map(({ key, name }) => ({ key, name }));

module.exports = { FIELDS, fieldOf, listFields };
