const SYNONYMS = [
  ['kids', 'baby', 'chokra', 'bacha', 'balak', 'child', 'boy', 'toys', 'gift', 'ramakda'],
  ['women', 'girl', 'ladies', 'mahila', 'chokri', 'aurat', 'saree', 'kurti', 'suit', 'dress', 'beauty', 'cosmetics', 'makeup'],
  ['men', 'gents', 'chokro', 'ladka', 'kapda', 'clothes', 'shirt', 'pant', 'tshirt', 'jeans'],
  ['milk', 'dudh', 'dairy', 'paneer', 'ghee', 'chhas', 'dahi', 'butter', 'icecream'],
  ['vegetable', 'fruits', 'shak', 'bhaji', 'sabji', 'kanda', 'bataka', 'froot'],
  ['medical', 'pharmacy', 'dava', 'medicine', 'tablet', 'syrup', 'clinic'],
  ['footwear', 'shoes', 'boot', 'chappal', 'sandal', 'slipper'],
  ['mobile', 'phone', 'charger', 'cover', 'repair', 'sim'],
  ['electronics', 'tv', 'fridge', 'ac', 'fan', 'cooler', 'washing'],
  ['furniture', 'sofa', 'bed', 'palang', 'khatlo', 'table', 'chair', 'kabat'],
  ['hardware', 'paint', 'color', 'tiles', 'marble', 'ceramic', 'pipe', 'nal'],
  ['jewellery', 'gold', 'silver', 'sona', 'chandi', 'imitation', 'ring'],
  ['optical', 'specs', 'chashma', 'glass', 'lens'],
  ['kitchen', 'utensils', 'vasan', 'bartan', 'cooker', 'gas'],
  ['food', 'snacks', 'nashto', 'farsan', 'sweet', 'mithai', 'bakery', 'cake', 'hotel', 'restaurant', 'tiffin', 'jawanu']
];

export function matchSmart(text, query) {
  const h = (text || '').toLowerCase();
  const words = (query || '').toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  return words.every((w) => {
    if (h.includes(w)) return true;
    const grp = SYNONYMS.find((g) => g.some((k) => k.includes(w) || w.includes(k)));
    return grp ? grp.some((k) => h.includes(k)) : false;
  });
}
