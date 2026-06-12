'use strict';

const Alexa = require('ask-sdk-core');
const responses = require('../utils/responses');

const isIntent = (handlerInput, ...names) =>
  Alexa.getRequestType(handlerInput.requestEnvelope) === 'IntentRequest'
  && names.includes(Alexa.getIntentName(handlerInput.requestEnvelope));

const HelpIntentHandler = {
  canHandle(handlerInput) {
    return isIntent(handlerInput, 'AMAZON.HelpIntent');
  },
  handle(handlerInput) {
    const help = 'Tap a picture, or say things like: German, animals, next, or repeat. ';
    return responses.repeatLast(handlerInput, help);
  }
};

const CancelAndStopIntentHandler = {
  canHandle(handlerInput) {
    return isIntent(handlerInput, 'AMAZON.CancelIntent', 'AMAZON.StopIntent');
  },
  handle(handlerInput) {
    return handlerInput.responseBuilder
      .speak('Güle güle! <voice name="Vicki"><lang xml:lang="de-DE">Tschüss!</lang></voice> Bye bye!')
      .withShouldEndSession(true)
      .getResponse();
  }
};

const NavigateHomeIntentHandler = {
  canHandle(handlerInput) {
    return isIntent(handlerInput, 'AMAZON.NavigateHomeIntent');
  },
  handle(handlerInput) {
    return responses.goHome(handlerInput);
  }
};

const FallbackIntentHandler = {
  canHandle(handlerInput) {
    return isIntent(handlerInput, 'AMAZON.FallbackIntent');
  },
  handle(handlerInput) {
    return responses.repeatLast(handlerInput, "Let's try together! ");
  }
};

const SessionEndedRequestHandler = {
  canHandle(handlerInput) {
    return Alexa.getRequestType(handlerInput.requestEnvelope) === 'SessionEndedRequest';
  },
  handle(handlerInput) {
    console.log(`Session ended: ${JSON.stringify(handlerInput.requestEnvelope.request.reason)}`);
    return handlerInput.responseBuilder.getResponse();
  }
};

const ErrorHandler = {
  canHandle() {
    return true;
  },
  handle(handlerInput, error) {
    console.error(`Error handled: ${error.stack || error.message}`);
    return handlerInput.responseBuilder
      .speak("Oops! Let's try again.")
      .reprompt('Tap a picture, or say, help.')
      .getResponse();
  }
};

module.exports = {
  HelpIntentHandler,
  CancelAndStopIntentHandler,
  NavigateHomeIntentHandler,
  FallbackIntentHandler,
  SessionEndedRequestHandler,
  ErrorHandler
};
