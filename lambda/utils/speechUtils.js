'use strict';

const PRAISE = ['Yay!', 'Super!', 'Great job!', 'Wow, well done!', 'Hooray!'];
const ENCOURAGE = ['Good try!', 'Almost!', 'Nice try!'];

const randomFrom = (list) => list[Math.floor(Math.random() * list.length)];

// German is spoken through the Vicki voice so pronunciation is correct even
// when the skill runs in an en-US locale. There is no Turkish Alexa voice,
// so Turkish words fall back to plain TTS (see README for tuning options).
const germanSsml = (text) => `<voice name="Vicki"><lang xml:lang="de-DE">${text}</lang></voice>`;

function wordSsml(item, language) {
  if (language === 'de') {
    return item.ssmlGerman || germanSsml(item.german);
  }
  return item.ssmlTurkish || item.turkish;
}

function wordText(item, language) {
  return language === 'de' ? item.german : item.turkish;
}

const audioTag = (url) => `<audio src="${url}"/>`;
const praise = () => randomFrom(PRAISE);
const encourage = () => randomFrom(ENCOURAGE);

// Flashcard speech: say the word twice, slowly, nothing else.
function learnSpeech(item, language) {
  const word = wordSsml(item, language);
  return `${word}! <break time="600ms"/> ${word}.`;
}

function tapPrompt(item, language, hasScreen) {
  const word = wordSsml(item, language);
  if (hasScreen) {
    return `Where is ${word}? <break time="300ms"/> Tap ${word}!`;
  }
  return `Can you say ${word}?`;
}

// Real MP3 clip when a licensed URL has been configured; otherwise a cheerful
// TTS imitation ("Woof! Woof!") so the sound game works out of the box.
function soundClipSsml(item) {
  if (item.soundUrl && !item.soundUrl.includes('REPLACE-ME')) {
    return audioTag(item.soundUrl);
  }
  return item.soundTts || '';
}

function soundPrompt(item, hasScreen) {
  const clip = soundClipSsml(item);
  const ask = hasScreen ? 'What is that? Tap it!' : 'What is that?';
  return `Listen! <break time="300ms"/> ${clip} <break time="400ms"/> ${ask}`;
}

module.exports = {
  germanSsml,
  wordSsml,
  wordText,
  audioTag,
  praise,
  encourage,
  learnSpeech,
  tapPrompt,
  soundPrompt
};
