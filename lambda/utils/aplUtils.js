'use strict';

const Alexa = require('ask-sdk-core');

const DOCUMENTS = {
  languageSelect: require('../documents/languageSelect.json'),
  exerciseMenu: require('../documents/exerciseMenu.json'),
  learnCard: require('../documents/learnCard.json'),
  quiz: require('../documents/quiz.json')
};

const APL_TOKEN = 'TIGERGER_SCREEN';

function supportsApl(handlerInput) {
  const interfaces = Alexa.getSupportedInterfaces(handlerInput.requestEnvelope);
  return !!interfaces['Alexa.Presentation.APL'];
}

// Adds a RenderDocument directive when the device has a screen; no-op otherwise,
// so every handler can call this unconditionally and still work voice-only.
function addScreen(handlerInput, documentName, data) {
  if (!supportsApl(handlerInput)) {
    return;
  }
  handlerInput.responseBuilder.addDirective({
    type: 'Alexa.Presentation.APL.RenderDocument',
    token: APL_TOKEN,
    document: DOCUMENTS[documentName],
    datasources: { data }
  });
}

module.exports = { supportsApl, addScreen, APL_TOKEN };
