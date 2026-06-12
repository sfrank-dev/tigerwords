'use strict';

const Alexa = require('ask-sdk-core');
const responses = require('../utils/responses');
const { getResolvedSlotId } = require('../utils/slotUtils');

// "Turkish", "Deutsch", "switch to German" — works at any point in the session.
const SetLanguageIntentHandler = {
  canHandle(handlerInput) {
    return Alexa.getRequestType(handlerInput.requestEnvelope) === 'IntentRequest'
      && Alexa.getIntentName(handlerInput.requestEnvelope) === 'SetLanguageIntent';
  },
  handle(handlerInput) {
    return responses.setLanguage(handlerInput, getResolvedSlotId(handlerInput, 'language'));
  }
};

module.exports = { SetLanguageIntentHandler };
