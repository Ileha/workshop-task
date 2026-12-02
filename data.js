// Static lists for the setup wizard. IDs follow the data model in the app logic spec.
// Colors come from the Figma "style B" design.

// Question type = the Truth or Dare API endpoint (https://api.truthordarebot.xyz).
export const TOPICS = [
  { id: 'truth', name: 'Truth', dot: '#f4a7c3' },
  { id: 'wyr', name: 'Would you rather', dot: '#8dbdf5' },
  { id: 'nhie', name: 'Never have I ever', dot: '#f2cf5b' },
  { id: null, name: 'Surprise me', dot: '#b5a6f2' },
];

export const GROUPS = {
  romance: { dot: '#f4a7c3', card: '#fbddea' },
  family: { dot: '#8fd3b0', card: '#d7f1e3' },
  friends: { dot: '#f2cf5b', card: '#fff0b8' },
  occasions: { dot: '#8dbdf5', card: '#d6e9ff' },
  work: { dot: '#b5a6f2', card: '#e3dcff' },
};

// Order matters: Romance first (spec: listed first for couples, hidden otherwise).
export const OCCASIONS = [
  { id: 'first_date', name: 'First date', group: 'romance' },
  { id: 'date_home', name: 'Date at home', group: 'romance' },
  { id: 'anniversary', name: 'Anniversary', group: 'romance' },
  { id: 'family_night', name: 'Family night', group: 'family' },
  { id: 'meet_parents', name: 'Meeting the parents', group: 'family' },
  { id: 'friends_hangout', name: 'Hanging out with friends', group: 'friends' },
  { id: 'drinks_party', name: 'Party with drinks', group: 'friends', adult: true },
  { id: 'bachelor', name: 'Bachelorette / bachelor', group: 'friends', adult: true },
  { id: 'sleepover', name: 'Sleepover', group: 'friends' },
  { id: 'road_trip', name: 'Road trip', group: 'occasions' },
  { id: 'holidays', name: 'New Year & holidays', group: 'occasions' },
  { id: 'reunion', name: 'Class reunion', group: 'occasions' },
  { id: 'team_building', name: 'Team building', group: 'work' },
  { id: 'video_call', name: 'Video call', group: 'work' },
];

export const RELATIONSHIPS = [
  { id: 'friends', name: 'Friends', desc: 'Old and new', short: 'friends', icon: 'rel-friends', bg: '#fff0b8' },
  { id: 'couple', name: 'Romantic partner', desc: 'Dating or together for years', short: 'couple', icon: 'rel-couple', bg: '#fbddea' },
  { id: 'couples', name: 'Several couples', desc: 'Couples playing together', short: 'couples', icon: 'rel-couple', bg: '#fbddea' },
  { id: 'family', name: 'Family', desc: 'Parents, kids, and relatives', short: 'family', icon: 'rel-family', bg: '#d7f1e3' },
  { id: 'coworkers', name: 'Coworkers', desc: 'Team and team building', short: 'coworkers', icon: 'rel-coworkers', bg: '#d6e9ff' },
  { id: 'just_met', name: 'Just met', desc: 'Almost strangers', short: 'just met', icon: 'rel-just-met', bg: '#e3dcff' },
];

export const TURN_MODES = [
  { id: 'turns', name: 'In turns', desc: 'Round the circle, nobody skips', icon: 'turn-turns' },
  { id: 'bottle', name: 'Bottle', desc: 'A random player for each question', icon: 'turn-bottle' },
  { id: 'free', name: 'Whoever wants', desc: 'No order, whoever wants answers', icon: 'turn-free' },
];

export const AVATAR_COLORS = ['#ffd9c7', '#d6e9ff', '#d7f1e3', '#fff0b8', '#e3dcff', '#fbddea'];
export const SKIPS_PER_GAME = 2; // spec default for couples; spec leaves groups open, so same for everyone
export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 12;
