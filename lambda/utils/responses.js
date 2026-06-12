'use strict';

const { addScreen, supportsApl } = require('./aplUtils');
const speech = require('./speechUtils');
const data = require('./exerciseUtils');

const QUIZ_CHOICE_COUNT = 3;

function getState(handlerInput) {
  return handlerInput.attributesManager.getSessionAttributes();
}

function setState(handlerInput, patch) {
  const attributes = { ...getState(handlerInput), ...patch };
  handlerInput.attributesManager.setSessionAttributes(attributes);
  return attributes;
}

// Speaks and remembers the speech for AMAZON.RepeatIntent. On screen devices
// the reprompt (and shouldEndSession) is omitted so the session idles with the
// microphone closed while the screen stays touchable — the right behavior for
// a toddler who taps at their own pace. Voice-only devices always reprompt so
// the session stays alive.
function respond(handlerInput, speak, reprompt) {
  setState(handlerInput, { lastSpeech: speak, lastReprompt: reprompt || speak });
  const builder = handlerInput.responseBuilder.speak(speak);
  if (!supportsApl(handlerInput)) {
    builder.reprompt(reprompt || speak);
  }
  return builder.getResponse();
}

function languageScreen(handlerInput, leadIn = '') {
  setState(handlerInput, { mode: 'chooseLanguage' });
  addScreen(handlerInput, 'languageSelect', { title: 'Türkçe — Deutsch?' });
  const ask = 'Do you want Turkish, or German?';
  return respond(handlerInput, `${leadIn}${ask}`, ask);
}

function setLanguage(handlerInput, languageId) {
  if (languageId !== 'tr' && languageId !== 'de') {
    return languageScreen(handlerInput, "Let's pick a language first. ");
  }
  setState(handlerInput, { language: languageId });
  const hello = languageId === 'de' ? `${speech.germanSsml('Deutsch')}! ` : 'Türkçe! ';
  return exerciseMenu(handlerInput, `${speech.praise()} ${hello}`);
}

function exerciseMenu(handlerInput, leadIn = '') {
  const state = setState(handlerInput, {
    mode: 'menu',
    exercise: null,
    queue: [],
    index: 0,
    score: 0
  });
  addScreen(handlerInput, 'exerciseMenu', {
    title: state.language === 'de' ? 'Was spielen wir?' : 'Ne oynayalım?',
    exercises: data.getExercises().map((exercise) => ({
      id: exercise.id,
      emoji: exercise.emoji,
      color: exercise.color,
      label: exercise.label[state.language] || exercise.labelEn
    }))
  });
  const ask = supportsApl(handlerInput)
    ? 'What shall we play? Tap a picture!'
    : 'What shall we play? Animals, colors, home, nature, vehicles, or the sound game?';
  return respond(handlerInput, `${leadIn}${ask}`, ask);
}

function startExercise(handlerInput, exerciseId) {
  const exercise = data.getExercise(exerciseId);
  const state = getState(handlerInput);
  if (!state.language) {
    return languageScreen(handlerInput);
  }
  if (!exercise) {
    return exerciseMenu(handlerInput);
  }

  const label = state.language === 'de' ? speech.germanSsml(exercise.label.de) : exercise.label.tr;
  const leadIn = `${label}! <break time="400ms"/> `;

  if (exercise.type === 'sound') {
    return startQuiz(handlerInput, exerciseId, leadIn);
  }
  setState(handlerInput, {
    mode: 'learn',
    exercise: exerciseId,
    queue: data.buildQueue(exerciseId),
    index: 0
  });
  return learnCard(handlerInput, leadIn);
}

function learnCard(handlerInput, leadIn = '') {
  const state = getState(handlerInput);
  const item = data.getItem(state.queue[state.index]);
  addScreen(handlerInput, 'learnCard', {
    imageUrl: item.imageUrl,
    word: speech.wordText(item, state.language)
  });
  let speak = `${leadIn}${speech.learnSpeech(item, state.language)}`;
  if (!supportsApl(handlerInput) && state.index === 0) {
    speak += ' Say, next, for the next word.';
  }
  return respond(handlerInput, speak, 'Say, next, or, repeat.');
}

// "Next" during learn mode; after the last card it flows straight into the
// tap quiz for the same category so the toddler never sees an extra menu.
function nextLearnCard(handlerInput) {
  const state = getState(handlerInput);
  if (state.mode !== 'learn') {
    return repeatLast(handlerInput);
  }
  if (state.index + 1 >= state.queue.length) {
    return startQuiz(handlerInput, state.exercise, `${speech.praise()} Now let's play! <break time="400ms"/> `);
  }
  setState(handlerInput, { index: state.index + 1 });
  return learnCard(handlerInput);
}

function startQuiz(handlerInput, exerciseId, leadIn = '') {
  const exercise = data.getExercise(exerciseId);
  setState(handlerInput, {
    mode: exercise.type === 'sound' ? 'sound' : 'quiz',
    exercise: exerciseId,
    queue: data.buildQueue(exerciseId),
    index: 0,
    score: 0
  });
  return quizRound(handlerInput, leadIn);
}

function quizRound(handlerInput, leadIn = '') {
  const state = getState(handlerInput);
  const targetId = state.queue[state.index];
  const target = data.getItem(targetId);
  const choiceIds = data.buildChoices(targetId, state.exercise, QUIZ_CHOICE_COUNT);
  setState(handlerInput, { currentTargetId: targetId, choiceIds });

  const hasScreen = supportsApl(handlerInput);
  addScreen(handlerInput, 'quiz', {
    promptText: state.mode === 'sound' ? '?' : speech.wordText(target, state.language),
    choices: choiceIds.map((id) => ({ id, imageUrl: data.getItem(id).imageUrl }))
  });
  const prompt = state.mode === 'sound'
    ? speech.soundPrompt(target, hasScreen)
    : speech.tapPrompt(target, state.language, hasScreen);
  return respond(handlerInput, `${leadIn}${prompt}`, prompt);
}

function quizAnswer(handlerInput, answeredId) {
  const state = getState(handlerInput);
  if (state.mode !== 'quiz' && state.mode !== 'sound') {
    return repeatLast(handlerInput);
  }
  const target = data.getItem(state.currentTargetId);
  const targetWord = speech.wordSsml(target, state.language);

  let leadIn;
  let scoreDelta = 0;
  if (answeredId === state.currentTargetId) {
    leadIn = `${speech.praise()} ${targetWord}! <break time="500ms"/> `;
    scoreDelta = 1;
  } else {
    const tapped = data.getItem(answeredId);
    const correction = tapped ? `That is ${speech.wordSsml(tapped, state.language)}. ` : '';
    leadIn = `${speech.encourage()} ${correction}<break time="500ms"/> `;
  }

  const nextIndex = state.index + 1;
  setState(handlerInput, { score: state.score + scoreDelta, index: nextIndex });
  if (nextIndex >= state.queue.length) {
    return exerciseMenu(handlerInput, `${leadIn}You did it! Hooray! <break time="500ms"/> `);
  }
  return quizRound(handlerInput, leadIn);
}

function repeatLast(handlerInput, leadIn = '') {
  const state = getState(handlerInput);
  return respond(handlerInput, `${leadIn}${state.lastSpeech || "Let's play!"}`, state.lastReprompt);
}

function goHome(handlerInput) {
  const state = getState(handlerInput);
  return state.language ? exerciseMenu(handlerInput) : languageScreen(handlerInput);
}

module.exports = {
  languageScreen,
  setLanguage,
  exerciseMenu,
  startExercise,
  nextLearnCard,
  quizRound,
  quizAnswer,
  repeatLast,
  goHome
};
