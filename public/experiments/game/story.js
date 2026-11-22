import { getLanguage, translations } from '/i18n.js';

export const getStory = () => translations[getLanguage()].game.story;
export const allCues = () => getStory().flatMap(chapter => chapter.cues);
