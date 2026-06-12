'use strict';

const Alexa = require('ask-sdk-core');
const responses = require('../utils/responses');
const speech = require('../utils/speechUtils');
const { getResolvedSlotId } = require('../utils/slotUtils');

const isIntent = (handlerInput, name) =>
  Alexa.getRequestType(handlerInput.requestEnvelope) === 'IntentRequest'
  && Alexa.getIntentName(handlerInput.requestEnvelope) === name;

const SelectExerciseIntentHandler = {
  canHandle(handlerInput) {
    return isIntent(handlerInput, 'SelectExerciseIntent');
  },
  handle(handlerInput) {
    return responses.startExercise(handlerInput, getResolvedSlotId(handlerInput, 'exercise'));
  }
};

const NextIntentHandler = {
  canHandle(handlerInput) {
    return isIntent(handlerInput, 'AMAZON.NextIntent');
  },
  handle(handlerInput) {
    return responses.nextLearnCard(handlerInput);
  }
};

const RepeatIntentHandler = {
  canHandle(handlerInput) {
    return isIntent(handlerInput, 'AMAZON.RepeatIntent');
  },
  handle(handlerInput) {
    return responses.repeatLast(handlerInput);
  }
};

// Spoken quiz answers ("kedi", "das ist ein Hund") — the voice-only path,
// and a bonus path on Echo Show when the child answers out loud.
const QuizAnswerIntentHandler = {
  canHandle(handlerInput) {
    return isIntent(handlerInput, 'QuizAnswerIntent');
  },
  handle(handlerInput) {
    const answeredId = getResolvedSlotId(handlerInput, 'answer');
    if (!answeredId) {
      return responses.repeatLast(handlerInput, `${speech.encourage()} `);
    }
    return responses.quizAnswer(handlerInput, answeredId);
  }
};

module.exports = {
  SelectExerciseIntentHandler,
  NextIntentHandler,
  RepeatIntentHandler,
  QuizAnswerIntentHandler
};
