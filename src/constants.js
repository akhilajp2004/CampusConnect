export const STORAGE_KEY = 'campusconnect_items_v1';

export const ITEM_CATEGORIES = [
  'Electronics',
  'ID & Cards',
  'Books & Notes',
  'Keys',
  'Bags & Wallets',
  'Accessories',
  'Clothing',
  'Water Bottles',
  'Other',
];

export const CAMPUS_LOCATIONS = [
  'Central Library',
  'Main Cafeteria',
  'Science Block',
  'Engineering Lab',
  'Student Union',
  'Computer Center',
  'Sports Complex',
  'Main Auditorium',
  'Parking Lot A',
  'Hostel Block B',
];

const hoursAgo = (hours) => new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();

export const INITIAL_ITEMS = [
  {
    id: 'cc-seed-1',
    type: 'found',
    name: 'Silver MacBook Air Charger (65W)',
    category: 'Electronics',
    description:
      'Found a white USB-C power adapter and braided cable plugged in near the quiet reading desks on the 2nd floor.',
    location: 'Central Library',
    status: 'found',
    createdAt: hoursAgo(4),
    claimedBy: null,
    claimedContact: null,
    claimedAt: null,
  },
  {
    id: 'cc-seed-2',
    type: 'lost',
    name: 'University Student ID Card',
    category: 'ID & Cards',
    description:
      'Lost my laminated student ID card in a purple lanyard pouch somewhere between the cafeteria entrance and courtyard.',
    location: 'Main Cafeteria',
    status: 'lost',
    createdAt: hoursAgo(9),
    claimedBy: null,
    claimedContact: null,
    claimedAt: null,
  },
  {
    id: 'cc-seed-3',
    type: 'found',
    name: 'Matte Black Hydro Flask (32 oz)',
    category: 'Water Bottles',
    description:
      'Insulated black water bottle with a small mountain sticker near the base. Handed in after morning basketball practice.',
    location: 'Sports Complex',
    status: 'found',
    createdAt: hoursAgo(18),
    claimedBy: null,
    claimedContact: null,
    claimedAt: null,
  },
  {
    id: 'cc-seed-4',
    type: 'lost',
    name: 'Data Structures & Algorithms Textbook',
    category: 'Books & Notes',
    description:
      'Hardcover textbook with handwritten sticky notes inside chapters 4 and 5. Name initials "A.K." on the inner cover.',
    location: 'Computer Center',
    status: 'lost',
    createdAt: hoursAgo(27),
    claimedBy: null,
    claimedContact: null,
    claimedAt: null,
  },
  {
    id: 'cc-seed-5',
    type: 'found',
    name: 'Brass Keychain with 3 Keys',
    category: 'Keys',
    description:
      'Found on the bench outside Room 204 after the afternoon lecture. Includes a silver locker key and a blue rubber tag.',
    location: 'Science Block',
    status: 'found',
    createdAt: hoursAgo(42),
    claimedBy: null,
    claimedContact: null,
    claimedAt: null,
  },
  {
    id: 'cc-seed-6',
    type: 'lost',
    name: 'Wireless Earbuds in White Case',
    category: 'Electronics',
    description:
      'Small white charging case dropped near the back rows during the guest seminar. Light scuff mark on the lid.',
    location: 'Main Auditorium',
    status: 'lost',
    createdAt: hoursAgo(56),
    claimedBy: null,
    claimedContact: null,
    claimedAt: null,
  },
];
