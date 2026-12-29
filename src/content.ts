export const PROFILE = {
  firstName: 'Andreas',
  lastName: 'Sujono',
  role: 'Aspiring Engineer',
  intro: 'Take a walk through my work.',
};

// `role`, `period` and `work` are optional. Fill them in and they show up in the panel.
export type Company = {
  name: string;
  // A transparent image in public/logos.
  logo: string;
  about?: string;
  role?: string;
  period?: string;
  work?: string;
};

export const EXPERIENCE: { title: string; summary: string; companies: Company[] } = {
  title: 'Experience',
  summary: '6+ years across robotics, ed-tech, gaming, cybersecurity and blockchain.',
  companies: [
    { name: 'Native Finance', logo: '/logos/native.png', role: 'Full Stack Engineer' },
    { name: 'Shopee', logo: '/logos/shopee.png', about: 'E-commerce platform across Southeast Asia.' },
    { name: 'Movel AI', logo: '/logos/movel-ai.png', about: 'Self-driving software for robots, from Singapore.' },
    { name: 'Altonomy', logo: '/logos/altonomy.png', about: 'Digital asset trading firm.' },
    { name: 'Anacle', logo: '/logos/anacle.png', about: 'Enterprise software company from Singapore.' },
    { name: 'NTUitive', logo: '/logos/ntuitive.png', about: 'The innovation company of Nanyang Technological University.' },
    { name: 'DigLog', logo: '/logos/diglog.png' },
    { name: 'Kinobi', logo: '/logos/kinobi.png', about: 'Career and internship platform for universities.' },
  ],
};

export type MachineId = 'holo' | 'particles' | 'globe' | 'dock' | 'strings';

export const PROJECT_ONE: {
  title: string;
  summary: string;
  machines: { id: MachineId; name: string; summary: string }[];
} = {
  title: 'UI Exploration',
  summary: 'Interface experiments: a holographic card, particle text, a globe and more.',
  machines: [
    { id: 'holo', name: 'Holo Card', summary: 'Tilt the card to catch the light.' },
    { id: 'particles', name: 'Particle Text', summary: 'Push the letters. They find their way back.' },
    { id: 'globe', name: 'Dot Globe', summary: 'Drag to spin the world.' },
    { id: 'dock', name: 'Magnetic Dock', summary: 'Slide across the tiles and watch them swell.' },
    { id: 'strings', name: 'Elastic Strings', summary: 'Pull a string until it snaps back.' },
  ],
};

export type ProductId = 'stay' | 'team' | 'site' | 'pos';

export const PROJECT_TWO: {
  title: string;
  summary: string;
  url: string;
  products: { id: ProductId; name: string; summary: string }[];
} = {
  title: 'Bearon Studio',
  summary: 'Practical software that runs daily operations for businesses in Southeast Asia.',
  url: 'https://bearon.studio',
  products: [
    { id: 'stay', name: 'Stay', summary: 'Reservations, rooms, rates and front desk for guesthouses.' },
    { id: 'team', name: 'AI Team', summary: 'AI helpers for everyday business tasks.' },
    { id: 'site', name: 'Site', summary: 'Websites with ordering and booking pages.' },
    { id: 'pos', name: 'POS', summary: 'Cashier, catalogue, stock, staff and reports.' },
  ],
};

export const CONTACT = {
  title: 'Say hello',
  summary: 'Thanks for walking with me.',
  links: [
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/andreassujono' },
    { label: 'GitHub', url: 'https://github.com/Andreas-Sujono' },
    { label: 'X', url: 'https://twitter.com/andreassujono2' },
  ],
};
