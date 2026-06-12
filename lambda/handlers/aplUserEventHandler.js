'use strict';

const Alexa = require('ask-sdk-core');
const responses = require('../utils/responses');

// Every TouchWrapper in the APL documents sends SendEvent with
// arguments [action, value?]; this handler dispatches on the action.
const APLUserEventHandler = {
  canHandle(handlerInput) {
    return Alexa.getRequestType(handlerInput.requestEnvelope) === 'Alexa.Presentation.APL.UserEvent';
  },
  handle(handlerInput) {
    const [action, value] = handlerInput.requestEnvelope.request.arguments || [];
    switch (action) {
      case 'selectLanguage':
        return responses.setLanguage(handlerInput, value);
      case 'selectExercise':
        return responses.startExercise(handlerInput, value);
      case 'learnNext':
        return responses.nextLearnCard(handlerInput);
      case 'learnRepeat':
      case 'quizRepeat':
        return responses.repeatLast(handlerInput);
      case 'quizAnswer':
        return responses.quizAnswer(handlerInput, value);
      case 'goHome':
        return responses.goHome(handlerInput);
      default:
        return handlerInput.responseBuilder.getResponse();
    }
  }
};

module.exports = { APLUserEventHandler };
