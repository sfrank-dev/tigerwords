'use strict';

const Alexa = require('ask-sdk-core');
const responses = require('../utils/responses');

const LaunchRequestHandler = {
  canHandle(handlerInput) {
    return Alexa.getRequestType(handlerInput.requestEnvelope) === 'LaunchRequest';
  },
  handle(handlerInput) {
    return responses.languageScreen(handlerInput, "Hi! <break time=\"300ms\"/> Let's learn words! ");
  }
};

module.exports = { LaunchRequestHandler };
