interface Avatar {
  id: string;
  url: string;
}

export const avatarOptions: Avatar[] = [
  {
    id: 'avatar1',
    url: 'https://api.dicebear.com/7.x/personas/svg?seed=john&backgroundColor=transparent',
  },
  {
    id: 'avatar2',
    url: 'https://api.dicebear.com/7.x/personas/svg?seed=anna&backgroundColor=transparent',
  },
  {
    id: 'avatar3',
    url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=alex&backgroundColor=transparent',
  },
  {
    id: 'avatar4',
    url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sophia&backgroundColor=transparent',
  },
  {
    id: 'avatar5',
    url: 'https://api.dicebear.com/7.x/lorelei/svg?seed=scientist&backgroundColor=transparent',
  },
  {
    id: 'avatar6',
    url: 'https://api.dicebear.com/7.x/lorelei/svg?seed=professional&backgroundColor=transparent',
  },
  {
    id: 'avatar7',
    url: 'https://api.dicebear.com/7.x/miniavs/svg?seed=andrew&backgroundColor=transparent',
  },
  {
    id: 'avatar8',
    url: 'https://api.dicebear.com/7.x/miniavs/svg?seed=emma&backgroundColor=transparent',
  }
];

export type Avatar = typeof avatarOptions[number]; 