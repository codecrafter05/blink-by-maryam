// Services, prices and booking rules.
// Sample prices: replace them with the salon's real ones.
// "drawing" is a style name from drawings.js.

const DEPOSIT = 5; // BD, fixed for every booking
const OPENS_AT = 10 * 60; // minutes after midnight
const CLOSES_AT = 21 * 60;

const CATEGORIES = [
  {
    id: 'lash-sets',
    name: 'Lash sets',
    drawing: 'volume',
    services: [
      { id: 'classic', name: 'Classic lashes', minutes: 105, price: 18, drawing: 'classic' },
      { id: 'volume', name: 'Volume lashes', minutes: 105, price: 22, drawing: 'volume' },
      { id: 'classic-silk', name: 'Classic silk', minutes: 120, price: 22, drawing: 'csilk' },
      { id: 'mix-silk', name: 'Mix silk', minutes: 120, price: 25, drawing: 'mix' },
      { id: 'volume-silk', name: 'Volume silk', minutes: 120, price: 28, drawing: 'vsilk' },
      { id: 'mega', name: 'Mega volume', minutes: 150, price: 32, drawing: 'mega' },
      { id: 'corner', name: 'Corner lashes', minutes: 60, price: 12, drawing: 'corner' },
    ],
  },
  {
    id: 'refills',
    name: 'Refills',
    drawing: 'volumeR',
    services: [
      { id: 'r-classic', name: 'Classic refill', minutes: 60, price: 10, drawing: 'classicR' },
      { id: 'r-volume', name: 'Volume refill', minutes: 60, price: 12, drawing: 'volumeR' },
      { id: 'r-classic-silk', name: 'Classic silk refill', minutes: 60, price: 12, drawing: 'csilkR' },
      { id: 'r-mix-silk', name: 'Mix silk refill', minutes: 75, price: 14, drawing: 'mixR' },
      { id: 'r-volume-silk', name: 'Volume silk refill', minutes: 75, price: 16, drawing: 'vsilkR' },
      { id: 'r-mega', name: 'Mega silk refill', minutes: 80, price: 18, drawing: 'megaR' },
    ],
  },
  {
    id: 'eyebrows',
    name: 'Eyebrows',
    drawing: 'brow',
    services: [{ id: 'brow', name: 'Eyebrow lifting', minutes: 60, price: 12, drawing: 'brow' }],
  },
  {
    id: 'additional',
    name: 'Additional',
    drawing: 'natural',
    services: [{ id: 'removal', name: 'Eyelash removal', minutes: 20, price: 5, drawing: 'natural' }],
  },
];

// Every service by id. "isLash" marks lash sets and refills: only one of them fits in a booking.
const SERVICES = {};
CATEGORIES.forEach((category) =>
  category.services.forEach((service) => {
    SERVICES[service.id] = { ...service, isLash: ['lash-sets', 'refills'].includes(category.id) };
  }),
);
