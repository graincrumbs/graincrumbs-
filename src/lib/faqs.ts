// Website FAQs, grouped by topic. Edit the text here.
// `label` is the short tab name; `title` is the full category name.

export type FaqItem = { q: string; a: string };
export type FaqCategory = { id: string; label: string; title: string; items: FaqItem[] };

export const FAQ_CATEGORIES: FaqCategory[] = [
  {
    id: "general",
    label: "General",
    title: "General & Ingredients",
    items: [
      {
        q: "Are all your products gluten-free?",
        a: "Yes. Grain Crumbs is a dedicated gluten-free bakehouse. We use millet-based gluten-free flour blends instead of conventional wheat flour.",
      },
      {
        q: "Are all your products eggless?",
        a: "Yes, our entire product range is eggless and vegetarian.",
      },
      {
        q: "Do you use maida?",
        a: "No. We use millet-based flour blends made with ingredients such as ragi, foxtail millet, oats and sorghum.",
      },
      {
        q: "What sweetener do you use?",
        a: "Our standard baking recipes are sweetened with jaggery. Monk fruit-sweetened alternatives are available on request for selected products.",
      },
      {
        q: "How sweet are your products?",
        a: "Our products are intentionally less sweet, allowing you to enjoy the natural flavours of chocolate, fruits, nuts and other ingredients without overpowering sweetness.",
      },
      {
        q: "What kind of chocolate do you use?",
        a: "We use premium dark, milk and white couverture chocolate made with cocoa butter.",
      },
      {
        q: "Do you use margarine or palm oil?",
        a: "We use pure butter in our baking instead of margarine or palm oil.",
      },
      {
        q: "Do you use preservatives?",
        a: "We do not add preservatives to our recipes.",
      },
      {
        q: "Do you use gelatin or yeast?",
        a: "We do not add gelatin or yeast to our recipes.",
      },
      {
        q: "Are your products vegan?",
        a: "No. While our products are vegetarian and eggless, many contain dairy ingredients such as butter, cream, milk and chocolate. We bake vegan on request.",
      },
      {
        q: "Are your products suitable for Jain customers?",
        a: "Yes. Our products are eggless, and we don’t use any ingredients that contain egg or are associated with non-vegetarian food.",
      },
      {
        q: "Are your products nut-free?",
        a: "No. We use nuts and nut-based ingredients in our bakehouse. Please inform us of any allergies before ordering, as we cannot guarantee the absence of cross-contact.",
      },
      {
        q: "Are your products sugar-free?",
        a: "Our products are sweetened with jaggery and are intentionally less sweet, but they are not sugar-free. Please enquire about our monk fruit-sweetened options.",
      },
    ],
  },
  {
    id: "brownies",
    label: "Brownies",
    title: "Brownies",
    items: [
      {
        q: "What makes your brownies different?",
        a: "Our New York-style brownies are rich, dense, gooey and fudgy, crafted with millet-based flour, jaggery, premium couverture chocolate and pure butter.",
      },
      {
        q: "What brownie flavours do you offer?",
        a: "Our current range includes Chocolate Walnut, Cappuccino Walnut, Cream Cheese Filling, Hazelnut Spread Filling, Mixed Berry and Coconut Bounty.",
      },
      {
        q: "What is the weight of an individual brownie?",
        a: "Each brownie weighs approximately 50–55 grams.",
      },
      {
        q: "Can I order assorted brownies?",
        a: "Yes. You can mix and match available flavours to create your own brownie box.",
      },
      {
        q: "Can brownies be gifted?",
        a: "Absolutely. Our brownies can be individually packed, arranged in boxes or included in customised gift hampers.",
      },
      {
        q: "How should I store my brownies?",
        a: "Storage instructions vary depending on the flavour and filling. Please follow the instructions provided with your order.",
      },
    ],
  },
  {
    id: "cakes",
    label: "Cakes & Bentos",
    title: "Cakes & Bentos",
    items: [
      {
        q: "Can cakes and bento cakes be customised?",
        a: "Yes. We accept requests for personalised messages, selected designs, flavours and celebration themes.",
      },
      {
        q: "What do you use to decorate your cakes?",
        a: "We decorate and pipe our cakes exclusively with premium couverture chocolate ganache made using real dairy cream and pure butter.",
      },
      {
        q: "Do you use buttercream frosting or fondant?",
        a: "No. We do not use buttercream frosting, fondant, sugar paste or non-dairy whipping cream for our cake decorations.",
      },
      {
        q: "Can you recreate a cake from a reference photograph?",
        a: "You can share your reference photograph with us. We will confirm whether the design can be recreated using our chocolate ganache techniques.",
      },
      {
        q: "What cake sizes are available?",
        a: "Our brownie cakes are available in 250 g, 500 g, 650 g and 1 kg sizes. Please refer to the cake menu for available options.",
      },
      {
        q: "How early should I place a cake order?",
        a: "Please place cake orders at least one day in advance. Elaborate customised designs may require additional preparation time.",
      },
      {
        q: "Can I have a personalised message on my cake?",
        a: "Yes. Birthday wishes, anniversary messages and short personalised messages can be added.",
      },
      {
        q: "Do your cakes need refrigeration?",
        a: "Storage requirements depend on the filling, decoration and ingredients used. We provide product-specific storage and serving instructions with each order.",
      },
    ],
  },
  {
    id: "mini-cookies",
    label: "Mini Cookies",
    title: "Mini Cookies",
    items: [
      {
        q: "What makes your mini cookies different?",
        a: "Our bite-sized cookies are made with millet-based flour, pure butter and jaggery, with a delightful crunch and balanced sweetness.",
      },
      {
        q: "What cookie flavours are available?",
        a: "Ginger Cinnamon\nChocolate Vanilla Marble\nTiramisu\nBelgian Chocolate\nPistachio Kunafa\nHazelnut",
      },
      {
        q: "What pack sizes are available?",
        a: "Our mini cookies are available in 100 g and 200 g packs.",
      },
      {
        q: "How many cookies come in a 100 g pack?",
        a: "Approximately 11–14 mini cookies, depending on their size and flavour.",
      },
      {
        q: "Can I try all six cookie flavours?",
        a: "Yes. We offer an assorted tasting pack featuring all six flavours, subject to availability.",
      },
      {
        q: "How should I store mini cookies?",
        a: "Store them in an airtight container in a cool, dry place, away from moisture and direct sunlight. Refer to the packaging for the best-before date.",
      },
      {
        q: "Can mini cookies be ordered in bulk?",
        a: "Yes. Mini cookies are available for corporate gifting, return gifts, festive hampers and bulk orders.",
      },
    ],
  },
  {
    id: "cookie-tins",
    label: "Cookie Tins",
    title: "Viral Scoopable Cookie Tins",
    items: [
      {
        q: "What are scoopable cookie tins?",
        a: "Our cookie tins are an indulgent dessert combining rich chocolate and cookie goodness, designed to be enjoyed straight from the tin with a spoon.",
      },
      {
        q: "What makes your cookie tins different?",
        a: "Our cookie tins are crafted using millet-based flour, jaggery, pure butter and premium couverture chocolate.",
      },
      {
        q: "What flavours are available?",
        a: "Please explore our Cookie Tins menu for the latest available flavours.",
      },
      {
        q: "How should I enjoy my cookie tin?",
        a: "Enjoy it straight from the tin or follow the warming instructions provided with your order for a softer, gooier experience.",
      },
      {
        q: "Are the tins reusable?",
        a: "Yes. Once cleaned, the tins can be repurposed for storage.",
      },
      {
        q: "Can cookie tins be included in gift hampers?",
        a: "Yes. Our cookie tins make beautiful standalone gifts and can also be included in customised Grain Crumbs hampers.",
      },
    ],
  },
  {
    id: "chocolates",
    label: "Chocolates",
    title: "Designer Chocolates",
    items: [
      {
        q: "What type of chocolate do you use?",
        a: "Our designer chocolates are handcrafted using premium dark, milk and white couverture chocolate.",
      },
      {
        q: "Do you use compound chocolate?",
        a: "No. We use couverture chocolate made with cocoa butter instead of compound chocolate.",
      },
      {
        q: "Can designer chocolates be customised?",
        a: "Yes. We offer selected customised designs for birthdays, anniversaries, festive celebrations and gifting.",
      },
      {
        q: "What toppings are available?",
        a: "We offer selected premium nuts, dry fruits and dried berries.",
      },
      {
        q: "Can I choose my preferred chocolate base?",
        a: "Yes. You can enquire about dark, milk or white couverture chocolate options, depending on the selected design.",
      },
      {
        q: "What designer chocolate products are available?",
        a: "We offer handcrafted designer chocolate bars, celebration chocolate bars and chocolate stick boxes.",
      },
      {
        q: "How should designer chocolates be stored?",
        a: "Store them in a cool, dry place away from direct sunlight, heat and moisture. Follow the storage instructions provided with your order.",
      },
    ],
  },
  {
    id: "gifting",
    label: "Gifting",
    title: "Gifting & Bulk Orders",
    items: [
      {
        q: "Can I create my own gift hamper?",
        a: "Absolutely! Mix and match your favourite Grain Crumbs products to create a personalised hamper.",
      },
      {
        q: "What products can be included in a hamper?",
        a: "You can choose from brownies, mini cookies, cookie tins, designer chocolates and other suitable products from our current menu.",
      },
      {
        q: "Do you accept corporate gifting orders?",
        a: "Yes. We cater to corporate gifting, employee appreciation, client gifts, festive celebrations and bulk requirements.",
      },
      {
        q: "Do you offer return gifts?",
        a: "Yes. We curate return gifts for birthdays, baby showers, anniversaries and other special occasions.",
      },
      {
        q: "Can hampers be customised according to my budget?",
        a: "Yes! Share your budget, occasion and required quantity with us, and we’ll curate the perfect product combination for you. Our hampers range from ₹399 to ₹4,999, depending on the product selection, packaging style and level of customisation.",
      },
      {
        q: "Can I include a personalised message?",
        a: "Yes. Please share your personalised message when placing your hamper order.",
      },
      {
        q: "Do you offer discounts on bulk orders?",
        a: "Yes. Special bulk-order pricing is available depending on product selection and order quantity.",
      },
      {
        q: "How can I place a customised hamper order?",
        a: "Connect with us on WhatsApp with your occasion, budget, quantity and required delivery date.",
      },
    ],
  },
  {
    id: "protein",
    label: "Protein Bakes",
    title: "Protein Bakes",
    items: [
      {
        q: "What are Grain Crumbs Protein Bakes?",
        a: "Our upcoming Protein Bakes range is being developed for customers looking for gluten-free baked treats with additional protein.",
      },
      {
        q: "What products will be available under Protein Bakes?",
        a: "Protein Brownies\nProtein Cakes\nProtein Bentos\nProtein Mini Cookies",
      },
      {
        q: "Will Protein Bakes also be gluten-free?",
        a: "Yes. Our Protein Bakes range will follow Grain Crumbs’ gluten-free baking philosophy.",
      },
      {
        q: "How much protein does each product contain?",
        a: "Product-specific nutritional information and protein content will be shared once the recipes are finalised.",
      },
      {
        q: "When will Protein Bakes be available?",
        a: "Our Protein Bakes range is currently under development. Connect with us on WhatsApp or follow us on Instagram for launch updates.",
      },
    ],
  },
  {
    id: "delivery",
    label: "Delivery",
    title: "Orders, Payments & Delivery",
    items: [
      {
        q: "How can I place an order?",
        a: "Explore our website menu and place an order online or connect with us directly on WhatsApp.",
      },
      {
        q: "Do you deliver across Pune?",
        a: "Yes. We arrange delivery across Pune through third-party delivery partners such as Porter or Rapido.",
      },
      {
        q: "Are delivery charges included in the product price?",
        a: "No. Delivery charges are additional and are paid by the customer.",
      },
      {
        q: "How does delivery work?",
        a: "We book the delivery from our bakehouse and share the tracking link with you. Delivery charges can be paid directly to the rider.",
      },
      {
        q: "Do you offer same-day delivery?",
        a: "Yes, for selected products, subject to stock availability and delivery arrangements.",
      },
      {
        q: "Do you deliver outside Pune?",
        a: "Selected products and bulk orders may be available for outstation delivery. Please contact us at least two days in advance to check feasibility.",
      },
      {
        q: "Do you accept bulk orders for Mumbai?",
        a: "Yes. We accept Mumbai bulk-order enquiries for quantities above 100 pieces, subject to product selection and delivery arrangements.",
      },
      {
        q: "Can I collect my order personally?",
        a: "Yes. Self-pickup from our bakehouse in Kharadi, Pune, can be arranged with prior confirmation.",
      },
      {
        q: "Do I need to pay in advance?",
        a: "Yes. Full advance payment is required to confirm your order.",
      },
      {
        q: "Is Grain Crumbs FSSAI registered?",
        a: "Yes. Grain Crumbs is an FSSAI-registered bakehouse.",
      },
      {
        q: "Where can I see your previous creations?",
        a: "Visit our website gallery or follow us on Instagram at @graincrumbs.",
      },
    ],
  },
];
