'use strict';

const Alexa = require('ask-sdk-core');

// Returns the entity-resolution id of a slot value (e.g. "tr", "animals",
// or a vocabulary item id like "cat"), or null when nothing matched.
function getResolvedSlotId(handlerInput, slotName) {
  const slot = Alexa.getSlot(handlerInput.requestEnvelope, slotName);
  if (!slot || !slot.resolutions) {
    return null;
  }
  const authorities = slot.resolutions.resolutionsPerAuthority || [];
  for (const authority of authorities) {
    if (authority.status && authority.status.code === 'ER_SUCCESS_MATCH') {
      return authority.values[0].value.id;
    }
  }
  return null;
}

module.exports = { getResolvedSlotId };
