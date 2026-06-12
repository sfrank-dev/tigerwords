'use strict';

const Alexa = require('ask-sdk-core');

const { LaunchRequestHandler } = require('./handlers/launchHandler');
const { SetLanguageIntentHandler } = require('./handlers/languageHandlers');
const {
  SelectExerciseIntentHandler,
  NextIntentHandler,
  RepeatIntentHandler,
  QuizAnswerIntentHandler
} = require('./handlers/exerciseHandlers');
const { APLUserEventHandler } = require('./handlers/aplUserEventHandler');
const {
  HelpIntentHandler,
  CancelAndStopIntentHandler,
  NavigateHomeIntentHandler,
  FallbackIntentHandler,
  SessionEndedRequestHandler,
  ErrorHandler
} = require('./handlers/commonHandlers');

exports.handler = Alexa.SkillBuilders.custom()
  .addRequestHandlers(
    LaunchRequestHandler,
    APLUserEventHandler,
    SetLanguageIntentHandler,
    SelectExerciseIntentHandler,
    QuizAnswerIntentHandler,
    NextIntentHandler,
    RepeatIntentHandler,
    HelpIntentHandler,
    CancelAndStopIntentHandler,
    NavigateHomeIntentHandler,
    FallbackIntentHandler,
    SessionEndedRequestHandler
  )
  .addErrorHandlers(ErrorHandler)
  .withCustomUserAgent('tigerger/1.0')
  .lambda();
