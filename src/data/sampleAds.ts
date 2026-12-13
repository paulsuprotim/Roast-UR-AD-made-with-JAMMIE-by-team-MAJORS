import type { AdvertisingGoal, TargetAudience } from '../types/roast';

export interface SampleAdPreset {
  id: string;
  title: string;
  brandName: string;
  targetAudience: TargetAudience;
  goal: AdvertisingGoal;
  imageUrl: string;
  copy: string;
}

export const SAMPLE_AD_PRESETS: SampleAdPreset[] = [
  {
    id: 'coffee-tonic',
    title: 'Artisanal Iced Espresso',
    brandName: 'Sunstone Roasters',
    targetAudience: 'Young Professionals',
    goal: 'Product Sales',
    imageUrl: '/src/assets/images/sample_coffee_ad_1797152468044.jpg',
    copy: 'Experience the new morning ritual. Crafted from single-origin beans with sparkling citrus notes. Order yours online today and discover better mornings.',
  },
  {
    id: 'trail-sneaker',
    title: 'Trail Runner Sneaker',
    brandName: 'AURA Athletics',
    targetAudience: 'Young Professionals',
    goal: 'Product Launch',
    imageUrl: '/src/assets/images/sample_sneaker_ad_1797152467946.jpg',
    copy: 'Introducing the new AURA Runner. Built for comfort and movement every day. Available now in limited colors. Click below to shop.',
  },
];
