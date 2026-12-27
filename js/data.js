// What Proware sells and how it fits. Counts here are only the starting sample
// used until the shared stock table is connected (see supabase-stock.sql).
//
// To show a real photo instead of the drawing, add the file to the site and set
// `photo: 'images/your-file.webp'` on the item.
export const PRODUCTS = [
  { id: 'prod-polo-male', name: 'Academic Polo', label: 'Polo', category: 'uniforms', gender: 'Male', art: 'polo', ground: 'blue', desc: 'The daily button-up polo for male students, in a breathable cotton blend with a trimmed collar.', words: 'uniform top school', sizes: { XS: 8, S: 22, M: 16, L: 12, XL: 4, '2XL': 2 } },
  { id: 'prod-blouse-female', name: 'Academic Blouse', label: 'Blouse', category: 'uniforms', gender: 'Female', art: 'blouse', ground: 'blue', desc: 'The daily blouse for female students, with yellow trim on the collar and cuffs.', words: 'uniform top school', sizes: { XS: 10, S: 19, M: 14, L: 3, XL: 0, '2XL': 2 } },
  { id: 'prod-necktie', name: 'Official Necktie', label: 'Necktie', category: 'neckties', gender: 'Unisex', art: 'necktie', ground: 'yellow', desc: 'Navy and gold striped necktie, worn with the daily college uniform.', words: 'tie uniform', sizes: { 'One Size': 28 } },
  { id: 'prod-pants-male', name: 'Academic Slacks', label: 'Slacks', category: 'pants', gender: 'Male', art: 'slacks', ground: 'yellow', desc: 'Tailored slacks in dark charcoal navy for male students.', words: 'pants trousers uniform bottom', sizes: { XS: 4, S: 14, M: 9, L: 3, XL: 0, '2XL': 5 } },
  { id: 'prod-pants-female', name: 'Academic Slacks / Skirt', label: 'Skirt', category: 'pants', gender: 'Female', art: 'skirt', ground: 'yellow', desc: 'Dark navy slacks, with a pleated skirt option, for female students.', words: 'pants trousers uniform bottom', sizes: { XS: 6, S: 15, M: 11, L: 2, XL: 4, '2XL': 2 } },
  { id: 'prod-sti-shirt', name: 'Washday Shirt', label: 'Washday', category: 'shirts', gender: 'Unisex', art: 'shirt', ground: 'pale', desc: 'Blue cotton T-shirt with a yellow crest print, for washdays.', words: 'sti tshirt tee wash day', sizes: { XS: 12, S: 25, M: 20, L: 14, XL: 7, '2XL': 3 } },
  { id: 'prod-pe-shirt', name: 'P.E. Dry-Fit Shirt', label: 'P.E. shirt', category: 'pe-shirts', gender: 'Unisex', art: 'pe-shirt', ground: 'blue', desc: 'Athletic jersey in STI gold with navy side panels.', words: 'pe physical education sports jersey dryfit', sizes: { XS: 5, S: 18, M: 3, L: 0, XL: 7, '2XL': 2 } },
  { id: 'prod-pe-pants', name: 'P.E. Joggers', label: 'Joggers', category: 'pe-pants', gender: 'Unisex', art: 'joggers', ground: 'pale', desc: 'Navy drawstring joggers with yellow side stripes.', words: 'pe physical education sports pants jogger', sizes: { XS: 4, S: 12, M: 15, L: 5, XL: 0, '2XL': 0 } }
];

export const CATEGORIES = [
  ['all', 'Everything'], ['uniforms', 'Uniforms'], ['neckties', 'Neckties'], ['pants', 'Slacks & skirts'],
  ['shirts', 'Washday'], ['pe-shirts', 'P.E. shirts'], ['pe-pants', 'P.E. pants']
];

export const LOW_STOCK = 5;
export const SIZES = ['XS', 'S', 'M', 'L', 'XL', '2XL'];

// One table drives both the chart on the page and the recommendation.
export const SIZE_CHART = [
  { size: 'XS', height: 148, heightText: '148–157 cm', feet: `4'10"–5'2"`, weight: 40, weightText: '40–49 kg', chest: '34–36 in', waist: '26–28 in' },
  { size: 'S', height: 158, heightText: '158–164 cm', feet: `5'2"–5'5"`, weight: 50, weightText: '50–58 kg', chest: '36–38 in', waist: '28–30 in' },
  { size: 'M', height: 165, heightText: '165–172 cm', feet: `5'5"–5'8"`, weight: 59, weightText: '59–68 kg', chest: '38–40 in', waist: '30–32 in' },
  { size: 'L', height: 173, heightText: '173–179 cm', feet: `5'8"–5'11"`, weight: 69, weightText: '69–80 kg', chest: '40–42 in', waist: '32–34 in' },
  { size: 'XL', height: 180, heightText: '180–185 cm', feet: `5'11"–6'1"`, weight: 81, weightText: '81–92 kg', chest: '42–44 in', waist: '34–36 in' },
  { size: '2XL', height: 186, heightText: '186 cm and up', feet: `6'1" and up`, weight: 93, weightText: '93 kg and up', chest: '44–47 in', waist: '36–39 in' }
];

export const FAQS = [
  ['Can I pay or order through STIPS?', 'No. STIPS only shows stock and suggests a size. You buy at the campus Proware counter.'],
  ['How do I check if my size is available?', 'Open Stock and pick your size. Every item shows how many pieces are left in each size.'],
  ['How does the size finder work?', 'Enter your height and weight, then choose the item and fit. STIPS compares them with the Proware size chart, suggests a size from XS to 2XL, and shows how many are left.'],
  ['What does saving an item do?', 'Saved items stay in the heart menu on this device. If staff restock a sold-out size of something you saved, STIPS tells you when you open it.'],
  ['When is the Proware counter open?', 'Monday to Friday, 8:00 AM to 5:00 PM. Closures and restock dates published by staff appear on the Home calendar.'],
  ['How do Proware staff update the counts?', 'Staff and administrators see a Manage tab after signing in. They can change the quantity of any size there and print a stock report.']
];

export const EVENT_TYPES = { restock: 'Restock', arrival: 'New batch', closure: 'Counter closed', other: 'Other' };
export const COUNTER = { opens: 8, closes: 17, timeZone: 'Asia/Manila' };
