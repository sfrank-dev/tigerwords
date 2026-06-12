'use strict';

const vocabulary = require('../data/vocabulary.json');
const exercises = require('../data/exercises.json');

const itemById = new Map(vocabulary.map((item) => [item.id, item]));
const exerciseById = new Map(exercises.map((exercise) => [exercise.id, exercise]));

const getItem = (id) => itemById.get(id) || null;
const getExercise = (id) => exerciseById.get(id) || null;
const getExercises = () => exercises;
const getCategoryItems = (category) => vocabulary.filter((item) => item.category === category);
const getSoundItems = () => vocabulary.filter((item) => item.soundUrl || item.soundTts);

function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function poolFor(exerciseId) {
  const exercise = getExercise(exerciseId);
  return exercise.type === 'sound' ? getSoundItems() : getCategoryItems(exercise.category);
}

// Shuffled item ids for one run of an exercise.
function buildQueue(exerciseId) {
  return shuffle(poolFor(exerciseId).map((item) => item.id));
}

// Target plus distractors from the same pool, shuffled for display order.
function buildChoices(targetId, exerciseId, count) {
  const distractors = shuffle(poolFor(exerciseId).filter((item) => item.id !== targetId))
    .slice(0, count - 1)
    .map((item) => item.id);
  return shuffle([targetId, ...distractors]);
}

module.exports = {
  getItem,
  getExercise,
  getExercises,
  getCategoryItems,
  getSoundItems,
  shuffle,
  buildQueue,
  buildChoices
};
