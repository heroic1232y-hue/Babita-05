import gameLogoImage from '../assets/images/babita_gynu_logo_clean.jpg';

export interface StoryScene {
  id: string;
  image: string;
  imageAlt: string;
  caption: string;
  subline: string;
  badge: string;
  ctaLabel: string;
  accent: string;
}

export const GAME_ICON_IMAGE = gameLogoImage;

export const STORY_SCENES: StoryScene[] = [
  {
    id: 'engine',
    image: '/src/assets/images/story_panel_engine_1798444368120.jpg',
    imageAlt: 'Babita opening the side panel of an Indian express train engine at dusk',
    caption: 'Babita train ke engine ka panel khol rahi hai...',
    subline: 'Dusk settles over the railway yard as curiosity kicks in.',
    badge: 'Scene 1 of 5',
    ctaLabel: 'NEXT',
    accent: '#f59e0b',
  },
  {
    id: 'police',
    image: '/src/assets/images/story_police_spot_1798444366989.jpg',
    imageAlt: 'A determined railway police officer shining a flashlight beam on surprised Babita',
    caption: 'Police officer ne Babita ko dekh liya!',
    subline: 'The whistle blows across the platform — time to move!',
    badge: 'Scene 2 of 5',
    ctaLabel: 'NEXT',
    accent: '#ef4444',
  },
  {
    id: 'tracks',
    image: '/src/assets/images/story_track_chase_1798444369539.jpg',
    imageAlt: 'Babita sprinting down golden railway tracks ahead of the chasing police officer',
    caption: 'Babita railway tracks par bhaagne lagi!',
    subline: 'Golden coins sparkle down the middle track.',
    badge: 'Scene 3 of 5',
    ctaLabel: 'NEXT',
    accent: '#eab308',
  },
  {
    id: 'gynu',
    image: '/src/assets/images/story_gynu_join_1798444370648.jpg',
    imageAlt: 'Gynu jumping off the station platform to join Babita on the tracks',
    caption: 'Gynu bhi ab adventure mein shamil hoga!',
    subline: 'Ready with headphones on and sneakers laced tight.',
    badge: 'Scene 4 of 5',
    ctaLabel: 'NEXT',
    accent: '#f97316',
  },
  {
    id: 'begin',
    image: '/src/assets/images/story_chase_begins_1798444370677.jpg',
    imageAlt: 'Babita and Gynu running side-by-side away from oncoming trains and the police officer',
    caption: 'RUN! THE CHASE BEGINS!',
    subline: 'Swipe left, right, up, or down to dodge trains and grab coins.',
    badge: 'Scene 5 of 5',
    ctaLabel: 'PLAY NOW',
    accent: '#38bdf8',
  },
];
