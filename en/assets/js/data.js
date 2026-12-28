/* Breistol catalogue (demo data).
 * In Salla this comes from the store itself (categories + products).
 * Prices are PLACEHOLDERS — replace with the real price list. */
window.BREISTOL_DATA = (function () {
  const img = (n) => `../assets/img/${n}.jpg`;
  const range = (base, n, start = 1) =>
    Array.from({ length: n }, (_, i) => img(i + start === 1 ? base : `${base}-${i + start}`));

  const categories = [
    { id: 'bags',    name: 'Bags',          en: 'Bags',          cover: img('custom-bag-8'),       blurb: 'Premium paper bags with your logo, in sizes from small to A3.' },
    { id: 'boxes',   name: 'Boxes',            en: 'Boxes',         cover: img('custom-box-3'),       blurb: 'Printed drawer boxes, box and bag sets, and cupcake boxes.' },
    { id: 'paper',   name: 'Wrapping paper',      en: 'Wrapping',      cover: img('rapping-paper'),      blurb: 'Wrapping and tissue paper printed with your brand.' },
    { id: 'print',   name: 'Cards & stickers', en: 'Cards & Stickers', cover: img('closing-sticker-3'), blurb: 'Thank-you cards and closing stickers that complete the experience.' },
    { id: 'labels',  name: 'Labels',         en: 'Labels',        cover: img('fabric-label-4'),     blurb: 'Woven fabric labels and engraved leather patches for your products.' }
  ];

  const products = [
    { id: 'custom-bag',     cat: 'bags',   name: 'Custom printed bag', ar: 'كيس ورقي مطبوع بشعارك',      en: 'Custom printed bag',   price: 4.5,  old: 5.5, badge: 'Best seller', rating: 4.9, reviews: 128, images: range('custom-bag', 10),
      desc: 'A premium paper bag with cotton rope or satin ribbon handles, fully printed with your design. Ideal for abaya, perfume and gift shops.' },
    { id: 'a3-bags',        cat: 'bags',   name: 'Wide A3 bag', ar: 'كيس A3 عريض',                en: 'A3 wide bag',          price: 5.75, rating: 4.8, reviews: 64, images: [img('a3-bags'), img('a3-bags-2'), img('a3-bags-4')],
      desc: 'A wide A3 bag with a black ribbon handle, great for studios, clothing stores and bookshops.' },
    { id: 'big-bags',       cat: 'bags',   name: 'Large wide-base bag', ar: 'كيس كبير بقاعدة عريضة',       en: 'Large gusset bag',     price: 6.9,  rating: 4.7, reviews: 41, images: range('big-bags', 3),
      desc: 'A wide base that holds large boxes and cakes, with a white rope handle.' },
    { id: 'custom-box',     cat: 'boxes',  name: 'Custom drawer box', ar: 'علبة درج مخصصة',              en: 'Drawer box',           price: 12,   badge: 'New', rating: 5.0, reviews: 37, images: range('custom-box', 4),
      desc: 'A rigid drawer box in your brand color with silver or gold printing and an elegant pull ribbon.' },
    { id: 'box-with-bag',   cat: 'boxes',  name: 'Box with matching bag', ar: 'علبة مع كيس مطابق',          en: 'Box + matching bag',   price: 15.5, rating: 4.9, reviews: 52, images: range('box-with-bag', 4),
      desc: 'A complete set: a drawer box and bag in the same design, for an unforgettable unboxing.' },
    { id: 'box',            cat: 'boxes',  name: 'Gift box with lid', ar: 'علبة هدايا بغطاء',            en: 'Lid gift box',         price: 8.25, rating: 4.8, reviews: 73, images: range('box', 5),
      desc: 'A white box with a lid or drawer, printed with your logo or a message you choose.' },
    { id: 'cubcake-box',    cat: 'boxes',  name: 'Cupcake & sweets box', ar: 'علبة كب كيك وحلويات',         en: 'Cupcake & sweets box', price: 6.5,  badge: 'For bakeries', rating: 4.9, reviews: 89, images: range('cubcake-box', 4),
      desc: 'Boxes for cupcakes and chocolates with inner dividers, in pastel shades or your own color.' },
    { id: 'rapping-paper',  cat: 'paper',  name: 'Printed wrapping paper', ar: 'ورق تغليف مطبوع',             en: 'Printed wrapping paper', price: 2.25, rating: 4.8, reviews: 46, images: range('rapping-paper', 4),
      desc: 'Wrapping paper with your logo as a repeating pattern, in standard print or shiny gold foil.' },
    { id: 'butter-paper',   cat: 'paper',  name: 'Printed tissue paper', ar: 'ورق زبدة شفاف مطبوع',         en: 'Printed tissue paper',  price: 1.5,  rating: 4.7, reviews: 33, images: range('butter-paper', 3),
      desc: 'Light, translucent tissue paper that wraps your product inside the box with an elegant touch.' },
    { id: 'card',           cat: 'print',  name: 'Thank-you card', ar: 'بطاقة شكر',                   en: 'Thank-you card',       price: 0.95, rating: 4.9, reviews: 112, images: range('card', 5),
      desc: 'Double-sided thank-you cards on heavy or textured paper, with custom die-cut shapes.' },
    { id: 'closing-sticker',cat: 'print',  name: 'Closing sticker', ar: 'ستيكر إغلاق',                 en: 'Closing sticker',      price: 0.35, rating: 4.8, reviews: 95, images: range('closing-sticker', 3),
      desc: 'Round or square stickers that seal tissue paper and boxes with your logo.' },
    { id: 'fabric-label',   cat: 'labels', name: 'Woven fabric label', ar: 'ليبل قماش منسوج',             en: 'Woven fabric label',   price: 0.6,  rating: 4.9, reviews: 58, images: range('fabric-label', 5),
      desc: 'Labels woven with gold or silver thread, supplied on a roll, to sew inside abayas and clothing.' },
    { id: 'lether-label',   cat: 'labels', name: 'Engraved leather patch', ar: 'ليبل جلد محفور',              en: 'Leather patch',        price: 1.8,  rating: 4.8, reviews: 27, images: range('lether-label', 4),
      desc: 'A laser-engraved patch in real or faux leather, with four holes for sewing.' }
  ];

  // Quantity tiers: unit price multiplier (demo)
  const tiers = [
    { qty: 100,  mult: 1.00, label: '100 pcs' },
    { qty: 250,  mult: 0.92, label: '250 pcs' },
    { qty: 500,  mult: 0.84, label: '500 pcs' },
    { qty: 1000, mult: 0.75, label: '1,000 pcs' }
  ];

  const finishes = [
    { id: 'print',  name: 'Standard print', add: 0 },
    { id: 'gold',   name: 'Shiny gold',   add: 0.6 },
    { id: 'silver', name: 'Shiny silver',    add: 0.6 },
    { id: 'emboss', name: 'Embossed', add: 0.9 }
  ];

  const colors = [
    { id: 'white',  name: 'White',   hex: '#FBF8F2' },
    { id: 'kraft',  name: 'Kraft',  hex: '#C49A6C' },
    { id: 'black',  name: 'Black',   hex: '#1E1B1A' },
    { id: 'sage',   name: 'Olive',   hex: '#4C6A55' },
    { id: 'blush',  name: 'Pink',   hex: '#E9C6C2' },
    { id: 'sky',    name: 'Sky blue',  hex: '#A9C7D6' }
  ];

  return { categories, products, tiers, finishes, colors,
    byId: (id) => products.find((p) => p.id === id),
    catById: (id) => categories.find((c) => c.id === id) };
})();
