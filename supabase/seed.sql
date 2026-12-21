-- Optional seed data matching the original CampusConnect sample items.
-- Safe to run multiple times: only inserts if the items table is currently empty.

insert into public.items (type, name, category, description, location, status, created_at)
select seed.type, seed.name, seed.category, seed.description, seed.location, seed.status, seed.created_at
from (
  values
    (
      'found',
      'Silver MacBook Air Charger (65W)',
      'Electronics',
      'Found a white USB-C power adapter and braided cable plugged in near the quiet reading desks on the 2nd floor.',
      'Central Library',
      'found',
      now() - interval '4 hours'
    ),
    (
      'lost',
      'University Student ID Card',
      'ID & Cards',
      'Lost my laminated student ID card in a purple lanyard pouch somewhere between the cafeteria entrance and courtyard.',
      'Main Cafeteria',
      'lost',
      now() - interval '9 hours'
    ),
    (
      'found',
      'Matte Black Hydro Flask (32 oz)',
      'Water Bottles',
      'Insulated black water bottle with a small mountain sticker near the base. Handed in after morning basketball practice.',
      'Sports Complex',
      'found',
      now() - interval '18 hours'
    ),
    (
      'lost',
      'Data Structures & Algorithms Textbook',
      'Books & Notes',
      'Hardcover textbook with handwritten sticky notes inside chapters 4 and 5. Name initials "A.K." on the inner cover.',
      'Computer Center',
      'lost',
      now() - interval '27 hours'
    ),
    (
      'found',
      'Brass Keychain with 3 Keys',
      'Keys',
      'Found on the bench outside Room 204 after the afternoon lecture. Includes a silver locker key and a blue rubber tag.',
      'Science Block',
      'found',
      now() - interval '42 hours'
    ),
    (
      'lost',
      'Wireless Earbuds in White Case',
      'Electronics',
      'Small white charging case dropped near the back rows during the guest seminar. Light scuff mark on the lid.',
      'Main Auditorium',
      'lost',
      now() - interval '56 hours'
    )
) as seed(type, name, category, description, location, status, created_at)
where not exists (select 1 from public.items limit 1);
