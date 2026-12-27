/* Packing lists, sorted into lengths and tags. "item~rule": d1 = 1 a day, d2 = 1 every 2 days, d3 = 1 every 3 days, d7 = 1 a week,
   jk = jackets, pj = pajamas, long = only on trips of 2 weeks or more. "^h" = left off Cold trips, "^c" = left off Hot trips. */
const L = s => s.trim().split('\n').flatMap(line => { const [sub, rest] = line.split(':: '); return rest.split(' | ').map(x => { const [y, not = ''] = x.trim().split('^'); const [n, rule = ''] = y.split('~'); const m = n.match(/^(\d+)x (.*)$/); return { n: m ? m[2] : n, q: m ? +m[1] : 0, rule, not, sub }; }); });
const CORE = 'Clothing:: Jacket~jk | Tops~d2 | Pants or shorts~d3 | Underwear~d1 | Socks~d1 | Bras~d3 | Pajamas~pj';
const GENERAL = L(`${CORE} | Dress or going out outfit | Walking shoes | Slippers | Flip flops for shower | Fuzzy socks (sleep)
Toiletries:: Toothbrush and toothpaste | Shower gel | Face wash | Face cream | Under eye cream | Deodorant | Perfume | Makeup and eyelashes | Makeup remover and cotton pads or wipes | Q-tips | Nail kit or nail file and clippers | Nail strengthener | Hair products, brush, ties and pins | Head tie and bonnet
Health & Wellness:: Tampons or pads | Ibuprofen | Heating pad
Documents:: ID | Health card | Travel printed documents | Wallet | Transit card
Electronics:: Phone charger | Earbuds and charger | Stylus | Laptop and charger | HDMI cord | Bluetooth speaker
Accessories:: Sunglasses | Reading glasses | Jewellery
Kitchen & Food:: Chocolate | Candy | Juice | Water (a lot!) | Alcohol for me
Work:: Work clothes | Black masks
Other:: Water bottle | Umbrella | Pillow and pillow case | House keys`);
const SEED = {
  overnight: L(`${CORE} | Dress or going out outfit | Walking shoes | Slippers
Toiletries:: Toothbrush and toothpaste | Deodorant | Face wash | Face cream | Body lotion | Makeup and eyelashes | Makeup remover and cotton pads or wipes | Hair products, brush, ties and pins | Head tie and bonnet
Electronics:: Phone charger | Portable charger | Earbuds and charger | Laptop and charger
Accessories:: Sunglasses | Reading glasses
Other:: Umbrella | Pillow and pillow case`),
  weekend: GENERAL,
  week: GENERAL,
  Flying: L(`Documents:: Passport | Travel printed documents | Cash | Credit cards
Clothing:: Compression socks (flight)
Flight Must-Haves:: Over-ear headphones | Seat gel cushion | Portable charger | Charger cords | Hand sanitizer | Tissues | Lip balm | Water bottle`),
  City: L(`Accessories:: Purse | Umbrella
Documents:: Transit card
Clothing:: Walking shoes`),
  Beach: L(`Clothing:: 3x Dress or going out outfit^h | 3x Swimsuits^h | 3x Sandals or flip flops^h | Period panties
Toiletries:: Sunscreen | Razor | Hair wide tooth comb, scrunchies and pins | Hair mousse (wig) | Hair gel (wig) | Leave-in conditioner (wig) | Edges hairband and brush | Hair wax (edges) | Edge scarf | Head tie and bonnet
Health & Wellness:: First aid kit | Bug spray^h
Electronics:: Electric fans^h | Fitbit and charger | Fitbit watch bands | Portable charger | Tablet | Kobo
Accessories:: 1x Sunhat^h | Tote bag (for beach)^h | Purse | 3x Sunglasses | Shoe insoles (arch support) | Jewellery
Other:: Chia seeds`),
  Camping: L(`Clothing:: Raincoat or poncho | Old clothes for around the fire | Boots or shoes that can get muddy | Hat or beanie | Bathing suit^h
Health & Wellness:: First aid kit | Bug spray^h | Sunscreen | Medications | Hand sanitizer | Towels and washcloths | Extra glasses or contacts
Documents:: ID | Wallet | Camping permit or reservation documents
Electronics:: Portable charger | Bluetooth speaker | Laptop and charger | Camera
Kitchen & Food:: Food, snacks and drinks | Water (a lot!) | Groceries for dinner | Non-perishable food | Condiments and spices | Cooler with ice packs | Camp stove or portable grill | Cooking utensils | Eating utensils | Water bottle | Trash bags
Camping Gear:: Tent | Blankets or sleeping bags | Pillow and pillow case | Camping chairs | My mini table | Portable fan^h | Flashlights and extra batteries | Lighter or waterproof matches | Multi-tool or camping knife | Battery (to jump start the car) | Firewood
Comfort & Hobbies:: Board games or card games | Movie projector and screen | Notebook and pen`),
  Airbnb: L(`Clothing:: Clothing hangers
Toiletries:: Hand soap | New bar of Dove soap | Body trimmer | Shower puff | Shampoo (clarifying, moisture, regular) | Conditioners (leave-in winter, leave-in Japanese, TGIN, detangling) | Hair gloves | Hand cream | Body lotion | Face cloths | Satin wig storage bags | UV/LED nail lamp and manicure supplies | Glass nail file | Coarse extension nail file | Cuticle trimmers | Alcohol and wipes
Health & Wellness:: Vitamins and Pills | First aid kit | Tampons or pads | Ibuprofen | Heating pad
Electronics:: 2x Extension cords | TB drive | Fitbit and charger | Mid-length charger | Google Nest speaker | Portable charger | Kobo | HDMI cord | Phone charger | Bluetooth speaker | Laptop and charger
Kitchen & Food:: Seasonings | Asian seasonings | Asian sauces and vinegars | Olive oil | Mayo | Ketchup | Lemon juice | Condiments | Pickles | Butter | Broccoli | Patties | Frozen food | Frozen fruits | Pantry food | Sardines | Tuna | Chia seeds | Quinoa | Lentils | Pasta shapes | Popcorn | Popcorn seasonings | Crystal Light | Air fryer | Knives | Favourite utensils | Cooking utensils | Favourite bowls and plates | Plastic bowls | Red popcorn bowl | Food storage containers | Parchment paper | Ziploc bags | 1 L glass | Tray
Comfort & Hobbies:: Candles or room spray | Lysol room spray | Vinegar room spray | Favourite Merch~long | Hair towel | Favourite Pillow | Throw blankets | Portable heater^c | Paint | Canvas | Brushes | Sketch book and pencils
Housekeeping:: Dishwasher pods | Detergent | Vinegar | Sponges | J cloths | Laundry hamper
Work:: Notepads | Pencil case and pens | Pencil holder | Measuring tape | Scissors | Ruler | Keyboard | Mouse pad and mouse rest | Lamp or ring light | Phone Stand | PC tower and power cable | Desktop monitor and power cable`),
  Cold: L(`Clothing:: Winter jacket~jk | Winter boots | Gloves | Winter hat | Scarf`),
  moving: L(`Kitchen:: Air fryer | Knives | Cooking utensils | Favourite bowls and plates | Food storage containers | Seasonings | Pantry food
Bathroom:: Hair products | Toiletries | Hair towel | Face cloths
Bedroom:: Clothes | Shoes | Favourite Pillow | Throw blankets | Laundry hamper | Favourite Merch
Work Area:: PC tower and power cable | Desktop monitor and power cable | Keyboard | Notepads | Pencil case and pens
Living Area:: Google Nest speaker | Paint, canvas and brushes | Extension cords`)
};
/* the order of categories, Other always last */
const CATS = ['Clothing', 'Toiletries', 'Health & Wellness', 'Electronics', 'Accessories', 'Kitchen & Food', 'Comfort & Hobbies', 'Housekeeping', 'Work', 'Kitchen', 'Bathroom', 'Bedroom', 'Work Area', 'Living Area', 'Documents', 'Flight Must-Haves', 'Camping Gear'];
/* To-do templates. A trailing * means it only shows when the trip has the Flying tag. */
const TODOS = [
  ['plan', 'Trip Planning', 'Set a budget | Book the stay | Book flights* | Check passport expiry date* | Check entry rules* | Buy travel insurance* | Arrange time off work'],
  ['week', 'Week Before', 'Check the weather | Do laundry | Refill medications | Download offline maps | Save documents in the app | Set up the eSIM*'],
  ['night', 'Night Before', 'Charge phone, earbuds and portable charger | Set an alarm | Pack medications | Lay out travel outfit | Check flight status*'],
  ['home', 'Before Leaving Home', 'Take out the garbage | Check the stove and appliances | Lock windows and doors | Check for keys, wallet and phone'],
  ['air', 'Before the Airport', 'Check in online* | Check baggage limits* | Move liquids into the clear bag* | Put passport in personal item* | Plan how to get there*'],
  ['back', 'Before Heading Home', 'Plan where to explore on the last day | Store luggage or head over early? | Online check-in and seat selection* | Put aside travel outfit | Take out must-haves for the trip back | Pack personal item (heaviest items) | Pack carry-on (heaviest items)* | Pack checked bag (50 lbs max, large liquids and gifts)* | Check out and leave bags at reception | Check bus or train time'],
  ['after', 'After I’m Home', 'Unpack | Do laundry | Save receipts | Add anything I forgot to my templates']
];
const BUDGET = [
  ['Transportation', 'plane', 'Flights | Taxi and Bus | Driving (km) | Parking (days)'],
  ['Lodging', 'bed', 'Hotel (nights)'],
  ['Food', 'food', 'Lunches | Dinners | Snacks and Drinks'],
  ['Entertainment', 'ticket', 'Museum Tickets | Live Show Tickets'],
  ['Other', 'gift', 'Phone Plans | Souvenirs and Gifts']
];
const LINKS = [['CATSA: What Can I Bring', 'https://www.catsa-acsta.gc.ca/en/travel-tips/what-can-bring-through-airport-security']];
