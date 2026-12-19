/* Breistol catalogue (demo data).
 * In Salla this comes from the store itself (categories + products).
 * Prices are PLACEHOLDERS — replace with the real price list. */
window.BREISTOL_DATA = (function () {
  const img = (n) => `assets/img/${n}.jpg`;
  const range = (base, n, start = 1) =>
    Array.from({ length: n }, (_, i) => img(i + start === 1 ? base : `${base}-${i + start}`));

  const categories = [
    { id: 'bags',    name: 'الأكياس',          en: 'Bags',          cover: img('custom-bag-8'),       blurb: 'أكياس ورقية فاخرة بشعارك، بمقاسات من الصغير إلى A3.' },
    { id: 'boxes',   name: 'العلب',            en: 'Boxes',         cover: img('custom-box-3'),       blurb: 'علب درج، علب مع كيس، وعلب كب كيك مطبوعة.' },
    { id: 'paper',   name: 'ورق التغليف',      en: 'Wrapping',      cover: img('rapping-paper'),      blurb: 'ورق تغليف وورق زبدة مطبوع بهويتك.' },
    { id: 'print',   name: 'البطاقات والستيكر', en: 'Cards & Stickers', cover: img('closing-sticker-3'), blurb: 'بطاقات شكر وستيكرات إغلاق تكمل التجربة.' },
    { id: 'labels',  name: 'الليبلات',         en: 'Labels',        cover: img('fabric-label-4'),     blurb: 'ليبل قماش منسوج وليبل جلد محفور لمنتجاتك.' }
  ];

  const products = [
    { id: 'custom-bag',     cat: 'bags',   name: 'كيس ورقي مطبوع بشعارك',      en: 'Custom printed bag',   price: 4.5,  old: 5.5, badge: 'الأكثر طلبًا', rating: 4.9, reviews: 128, images: range('custom-bag', 10),
      desc: 'كيس ورقي فاخر بمقابض حبل قطني أو شريط ساتان، يطبع بالكامل بتصميمك. مثالي لمحلات العبايات والعطور والهدايا.' },
    { id: 'a3-bags',        cat: 'bags',   name: 'كيس A3 عريض',                en: 'A3 wide bag',          price: 5.75, rating: 4.8, reviews: 64, images: [img('a3-bags'), img('a3-bags-2'), img('a3-bags-4')],
      desc: 'مقاس A3 العريض بمقبض شريط أسود، مناسب للاستوديوهات ومحلات الملابس والكتب.' },
    { id: 'big-bags',       cat: 'bags',   name: 'كيس كبير بقاعدة عريضة',       en: 'Large gusset bag',     price: 6.9,  rating: 4.7, reviews: 41, images: range('big-bags', 3),
      desc: 'قاعدة واسعة تحمل العلب الكبيرة والكيك، مع مقبض حبل أبيض.' },
    { id: 'custom-box',     cat: 'boxes',  name: 'علبة درج مخصصة',              en: 'Drawer box',           price: 12,   badge: 'جديد', rating: 5.0, reviews: 37, images: range('custom-box', 4),
      desc: 'علبة درج صلبة بلون هويتك مع طباعة فضية أو ذهبية، وشريط سحب أنيق.' },
    { id: 'box-with-bag',   cat: 'boxes',  name: 'علبة مع كيس مطابق',          en: 'Box + matching bag',   price: 15.5, rating: 4.9, reviews: 52, images: range('box-with-bag', 4),
      desc: 'طقم متكامل: علبة درج وكيس بنفس التصميم، ليصل منتجك بتجربة فتح لا تنسى.' },
    { id: 'box',            cat: 'boxes',  name: 'علبة هدايا بغطاء',            en: 'Lid gift box',         price: 8.25, rating: 4.8, reviews: 73, images: range('box', 5),
      desc: 'علبة بيضاء بغطاء أو درج، تطبع بشعارك أو بعبارة من اختيارك.' },
    { id: 'cubcake-box',    cat: 'boxes',  name: 'علبة كب كيك وحلويات',         en: 'Cupcake & sweets box', price: 6.5,  badge: 'للمخابز', rating: 4.9, reviews: 89, images: range('cubcake-box', 4),
      desc: 'علب للكب كيك والشوكولاتة مع فواصل داخلية، بألوان الباستيل أو بلونك الخاص.' },
    { id: 'rapping-paper',  cat: 'paper',  name: 'ورق تغليف مطبوع',             en: 'Printed wrapping paper', price: 2.25, rating: 4.8, reviews: 46, images: range('rapping-paper', 4),
      desc: 'ورق تغليف بنقش شعارك المتكرر، بطباعة عادية أو بختم ذهبي لامع.' },
    { id: 'butter-paper',   cat: 'paper',  name: 'ورق زبدة شفاف مطبوع',         en: 'Printed tissue paper',  price: 1.5,  rating: 4.7, reviews: 33, images: range('butter-paper', 3),
      desc: 'ورق زبدة خفيف وشفاف يلف منتجك داخل العلبة بلمسة راقية.' },
    { id: 'card',           cat: 'print',  name: 'بطاقة شكر',                   en: 'Thank-you card',       price: 0.95, rating: 4.9, reviews: 112, images: range('card', 5),
      desc: 'بطاقات شكر بطباعة وجهين، بورق مقوى أو مزخرف، وأشكال مقصوصة حسب الطلب.' },
    { id: 'closing-sticker',cat: 'print',  name: 'ستيكر إغلاق',                 en: 'Closing sticker',      price: 0.35, rating: 4.8, reviews: 95, images: range('closing-sticker', 3),
      desc: 'ستيكرات إغلاق دائرية أو مربعة لإغلاق ورق الزبدة والعلب بشعارك.' },
    { id: 'fabric-label',   cat: 'labels', name: 'ليبل قماش منسوج',             en: 'Woven fabric label',   price: 0.6,  rating: 4.9, reviews: 58, images: range('fabric-label', 5),
      desc: 'ليبل منسوج بخيوط ذهبية أو فضية على رول، يخاط داخل العبايات والملابس.' },
    { id: 'lether-label',   cat: 'labels', name: 'ليبل جلد محفور',              en: 'Leather patch',        price: 1.8,  rating: 4.8, reviews: 27, images: range('lether-label', 4),
      desc: 'ليبل جلد طبيعي أو صناعي محفور بالليزر، بأربع فتحات للخياطة.' }
  ];

  // Quantity tiers: unit price multiplier (demo)
  const tiers = [
    { qty: 100,  mult: 1.00, label: '100 حبة' },
    { qty: 250,  mult: 0.92, label: '250 حبة' },
    { qty: 500,  mult: 0.84, label: '500 حبة' },
    { qty: 1000, mult: 0.75, label: '1000 حبة' }
  ];

  const finishes = [
    { id: 'print',  name: 'طباعة عادية', add: 0 },
    { id: 'gold',   name: 'ذهبي لامع',   add: 0.6 },
    { id: 'silver', name: 'فضي لامع',    add: 0.6 },
    { id: 'emboss', name: 'بارز (Emboss)', add: 0.9 }
  ];

  const colors = [
    { id: 'white',  name: 'أبيض',   hex: '#FBF8F2' },
    { id: 'kraft',  name: 'كرافت',  hex: '#C49A6C' },
    { id: 'black',  name: 'أسود',   hex: '#1E1B1A' },
    { id: 'sage',   name: 'زيتي',   hex: '#4C6A55' },
    { id: 'blush',  name: 'وردي',   hex: '#E9C6C2' },
    { id: 'sky',    name: 'سماوي',  hex: '#A9C7D6' }
  ];

  return { categories, products, tiers, finishes, colors,
    byId: (id) => products.find((p) => p.id === id),
    catById: (id) => categories.find((c) => c.id === id) };
})();
