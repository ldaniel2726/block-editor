export const hu = {
  // General UI
  addBlocksTitle: "Blokkok Hozzáadása",

  // Block Names (for BlockSelector and PropertiesPanel title)
  blockNameHero: "Banner Szakasz",
  blockNameText: "Szöveges Tartalom",
  blockNameProductGrid: "Termékrács",
  blockNameGrid: "Rács Elrendezés", // Added for GridBlock

  // Field Labels - Hero Block
  heroFieldTitle: "Cím",
  heroFieldSubtitle: "Alcím",
  heroFieldImageUrl: "Háttérkép URL",
  heroFieldCtaButtonText: "Gomb Szövege",
  heroFieldCtaButtonLink: "Gomb Link",
  heroFieldBackgroundColor: "Háttérszín (kép nélkül)",
  heroFieldTextColor: "Szövegszín (kép nélkül)",
  // Note: textFieldColor was already defined, if textFieldTextColor in blockConfig was a typo, it will use this.
  // If it was meant to be distinct, it needs its own key here.

  // Field Labels - Text Block (assuming some common ones)
  textFieldContent: "Tartalom",
  textFieldAlignment: "Igazítás",
  textFieldFontSize: "Betűméret",
  textFieldColor: "Szövegszín",
  textFieldMaxWidth: "Maximális Szélesség",
  textFieldLeft: "Balra",
  textFieldCenter: "Középre",
  textFieldRight: "Jobbra",
  textFieldJustify: "Sorkizárt",

  // Field Labels - ProductGrid Block
  productGridFieldTitle: "Rács Címe", // Added missing title for product grid itself
  productGridFieldHeadline: "Címsor (elemekhez)", // Clarified, if needed, or adjust if it's for the grid title
  productGridFieldProductsToShow: "Megjelenítendő Termékek Száma",
  productGridFieldColumns: "Oszlopok Száma",
  productGridFieldColumns2: "2 Oszlop",
  productGridFieldColumns3: "3 Oszlop",
  productGridFieldColumns4: "4 Oszlop",
  productGridFieldGap: "Térköz az elemek között",

  // Field Labels - Grid Block
  gridFieldColumns: "Oszlopok",
  gridFieldGap: "Térköz (px)",
  gridFieldVerticalAlign: "Függőleges Igazítás",
  gridFieldHorizontalAlign: "Vízszintes Igazítás",
  // PropertiesPanel.tsx
  properties: "Tulajdonságok",
  selectBlockToEdit: "Válassz ki egy blokkot a szerkesztéshez.",
  errorSelectedBlockNotFound: "Hiba: A kiválasztott blokk nem található.",
  errorConfigNotFoundForBlock: (type: string) => `Hiba: Nincs konfiguráció ehhez a blokktípushoz: "${type}".`,

  // Hero Block - New Advanced Properties
  heroFieldButtonSize: "Gomb Mérete",
  heroFieldButtonSizeSmall: "Kicsi",
  heroFieldButtonSizeMedium: "Közepes",
  heroFieldButtonSizeLarge: "Nagy",
  heroFieldButtonBackgroundColor: "Gomb Háttérszíne",
  heroFieldButtonTextColor: "Gomb Szövegszíne",
  heroFieldTitleTextColor: "Cím Szövegszíne",
  heroFieldSubtitleTextColor: "Alcím Szövegszíne",
  heroFieldImageOverlay: "Kép Átfedés Típusa",
  heroFieldImageOverlayNone: "Nincs Átfedés",
  heroFieldImageOverlayDark: "Sötét Átfedés (Fekete, 50%)",
  heroFieldImageOverlayLight: "Világos Átfedés (Fehér, 50%)",
  heroFieldImageBlur: "Kép Elmosása",
  heroFieldImageBlurNone: "Nincs Elmosás",
  heroFieldImageBlurSmall: "Enyhe Elmosás (4px)",
  heroFieldImageBlurMedium: "Közepes Elmosás (8px)",
  heroFieldImageBlurLarge: "Erős Elmosás (12px)",

  // Text Block - New Advanced Properties
  textFieldBlockBackgroundColor: "Blokk Háttérszíne",
  textFieldFontSizeNumeric: "Betűméret (px)",

  // Product Grid - New Advanced Properties
  productGridFieldTitleColor: "Cím Színe",
  productGridFieldBlockBackgroundColor: "Blokk Háttérszíne",

  // Font Family Options
  fieldFontFamily: "Betűtípus",
  fontFamilySystem: "Rendszer Alapértelmezett",
  fontFamilyArial: "Arial",
  fontFamilyVerdana: "Verdana",
  fontFamilyTimes: "Times New Roman",
  fontFamilyGeorgia: "Georgia",
  fontFamilyCourier: "Courier New",
  fontFamilySerif: "Serif (talpas)",
  fontFamilySansSerif: "Sans-serif (talp nélküli)",
  fontFamilyMonospace: "Monospace (fix szélességű)",

  // Padding Options
  fieldPaddingGroup: "Belső térköz (Padding)",
  fieldPaddingTop: "Felső belső térköz",
  fieldPaddingRight: "Jobb belső térköz",
  fieldPaddingBottom: "Alsó belső térköz",
  fieldPaddingLeft: "Bal belső térköz",

  // Margin Options
  fieldMarginGroup: "Külső térköz (Margin)",
  fieldMarginTop: "Felső külső térköz",
  fieldMarginRight: "Jobb külső térköz",
  fieldMarginBottom: "Alsó külső térköz",
  fieldMarginLeft: "Bal külső térköz",

  // Field Descriptions
  descriptionSetFontSizeInPixels: "Állítsa be a betűméretet pixelekben.",
  descriptionSetTextColorOverride: "Állítsa be a szöveg színét. A hivatkozások színe felülírja ezt az értéket.",
  descriptionControlsMaxWidth: "A szövegblokk maximális szélességét szabályozza.",
  descriptionSelectTailwindGap: "Válasszon egy Tailwind CSS térköz osztályt.",
  descriptionProductGridFieldId: "Egyedi azonosító a termékhez (pl. adatbázisból vagy generált slug). Egyedinek kell lennie ebben a rácsban.",


  // General UI additions if any
  defaultFieldLabel: (fieldName: string) => `${fieldName}`,
  enterImageUrl: "Kép URL megadása",
  editTitle: (blockName: string) => `${blockName} szerkesztése`,
  unsupportedFieldType: (fieldType: string, fieldName: string) => `Nem támogatott mezőtípus: ${fieldType} (${fieldName})`,

  // BlockSelector.tsx
  addBlocks: "Blokkok hozzáadása",

  // Block Names (from blockConfig.tsx)
  heroSection: "Banner Szakasz",
  textContent: "Szöveges Tartalom",
  productGrid: "Termékrács",

  // Field Labels (example for HeroBlock from blockConfig.tsx)
  title: "Cím",
  subtitle: "Alcím",
  imageUrl: "Háttérkép URL",
  ctaButtonText: "CTA Gomb Szövege",
  ctaButtonLink: "CTA Gomb Link",
  backgroundColor: "Háttérszín (kép nélkül)",
  textColor: "Szövegszín (kép nélkül)",

  // Field Labels (example for TextBlock)
  content: "Tartalom",
  alignment: "Igazítás",
  fontSize: "Betűméret (Tailwind Osztály)",
  // textColor is already defined above
  maxWidth: "Max Tartalomszélesség (Tailwind Osztály)",

  // Field Labels (example for ProductGridBlock)
  headline: "Címsor",
  productsToShow: "Megjelenítendő Termékek Száma",
  columns: "Oszlopok",

  headerSave: "Mentés",
  saveStatus: {
    idle: "",
    saved: "Mentve",
    dirty: "Nincs mentve",
    error: "Sikertelen mentés",
    unreadable: "A vázlat nem tölthető be. A mentés szünetel.",
  },
  headerAutoSave: "Automatikus mentés",

  headerPreviewModeEditing: "Szerkesztés",
  headerPreviewModePreview: "Előnézet",

  textFieldFontSizeSmall: "Kicsi",
  textFieldFontSizeBase: "Alap",
  textFieldFontSizeLarge: "Nagy",
  textFieldFontSizeXL: "XL",
  textFieldFontSize2XL: "2XL",

  textFieldMaxWidthNone: "Teljes Szélesség",
  textFieldMaxWidthProse: "Olvasható",
  textFieldMaxWidthSmall: "Kicsi",
  textFieldMaxWidthMedium: "Közepes",
  textFieldMaxWidthLarge: "Nagy",
  textFieldMaxWidthXL: "XL",
  textFieldMaxWidth2XL: "2XL",

  productGridProductsToShow: "Megjelenítendő Termékek",

  productGridFieldId: 'Termék ID',
  productGridFieldIdDescription: 'Egyedi ID a termékhez (pl. adatbázisból vagy generált slug). Egyedi kell lennie ebben a rácsban.',
  productGridFieldName: 'Termék Név',
  productGridFieldNamePlaceholder: 'Szuper Gadget',
  productGridFieldImageUrl: 'Kép URL',
  productGridFieldImageUrlPlaceholder: 'https://example.com/product.png',
  productGridFieldPrice: 'Ár',
  productGridFieldPricePlaceholder: '$99.99',
  productGridFieldLinkUrl: 'Termék Link URL',
  productGridFieldLinkUrlPlaceholder: '/products/szuper-gadget',

  addNewProductButton: 'Új termék hozzáadása',

  // Repeater controls
  addItem: "Elem hozzáadása",
  removeItem: "Elem eltávolítása",

  // Added for HeroBlock new properties
  heroFieldTitleFontSize: "Title Font Size",
  heroFieldTitleFontSizeDescription: "Set title font size (Tailwind or px).",
  heroFieldSubtitleFontSize: "Subtitle Font Size",
  heroFieldSubtitleFontSizeDescription: "Set subtitle font size (Tailwind or px).",
  heroFieldMinHeightValue: "Min Height (px)",
  heroFieldMinHeightValueDescription: "Minimum height of the hero block in pixels.",
  heroFieldContentHorizontalAlign: "Content Horizontal Align",
  heroFieldContentHorizontalAlignDescription: "Horizontal alignment of the text content.",
  heroFieldContentVerticalAlign: "Content Vertical Align",
  heroFieldContentVerticalAlignDescription: "Vertical alignment of the content block.",
  alignTop: "Top",
  alignMiddle: "Middle",
  alignBottom: "Bottom",
  alignLeft: "Balra", // Added for general use
  alignCenter: "Középre", // Added for general use
  alignRight: "Jobbra", // Added for general use
  alignStretch: "Nyújtás", // Added for GridBlock horizontalAlign option

  // Added for TextBlock new properties
  textFieldLineHeight: "Line Height",
  textFieldLineHeightDescription: "Set the line height (e.g., 1.5, 2, normal).",
  textFieldFontWeight: "Font Weight",
  textFieldFontWeightDescription: "Set the font weight of the text.",
  fontWeightThin: "Thin (100)",
  fontWeightExtraLight: "Extra Light (200)",
  fontWeightLight: "Light (300)",
  fontWeightNormalLabel: "Normal (400)",
  fontWeightMedium: "Medium (500)",
  fontWeightSemiBold: "Semi-Bold (600)",
  fontWeightBoldLabel: "Bold (700)",
  fontWeightExtraBold: "Extra Bold (800)",
  fontWeightBlack: "Black (900)",

  // Added for ProductGridBlock new properties
  productGridFieldTitleAlignment: "Title Alignment",
  productGridFieldTitleAlignmentDescription: "Alignment of the block title.",
  productGridFieldProductCardBackgroundColor: "Product Card BG Color",
  productGridFieldProductCardBackgroundColorDescription: "Background color for individual product cards.",
  productGridFieldProductNameColor: "Product Name Color",
  productGridFieldProductNameColorDescription: "Text color for product names.",
  productGridFieldProductPriceColor: "Product Price Color",
  productGridFieldProductPriceColorDescription: "Text color for product prices.",

  // Block Names - New Layout Blocks
  blockNameColumns: "Columns",
  blockNameContainer: "Container",
  blockNameSpacer: "Spacer",
  blockNameDivider: "Divider",

  // Field Labels - Columns Block
  columnsFieldCount: "Number of Columns",
  columnsFieldGap: "Gap (px)",
  columnsFieldVerticalAlign: "Vertical Align",

  // Field Labels - Container Block
  containerFieldBackgroundGroup: "Background",
  containerFieldBackgroundColor: "Background Color",
  containerFieldBackgroundImageUrl: "Background Image URL",
  containerFieldBackgroundSize: "Background Size",
  containerFieldBackgroundPosition: "Background Position",
  containerFieldBackgroundRepeat: "Background Repeat",
  containerFieldPaddingGroup: "Padding (px)",
  // paddingTop, paddingBottom, paddingLeft, paddingRight are shared, using fieldPaddingTop etc.
  containerFieldSizingGroup: "Sizing & Alignment",
  containerFieldMaxWidth: "Max Width",
  containerFieldMinHeight: "Min Height",
  containerFieldVerticalAlign: "Content Vertical Align",
  containerFieldHorizontalAlign: "Content Horizontal Align",
  containerNoChildren: "Üres tároló. Húzz ide blokkokat.", // Updated for drag-and-drop context
  columnsNoChildren: "Üres oszlopok. Húzz ide blokkokat.", // Added
  editorIsEmpty: "A szerkesztő üres. Adj hozzá blokkokat a kezdéshez!", // Added

  // Field Labels - Spacer Block
  spacerFieldHeight: "Height (px)",

  // Field Labels - Divider Block
  dividerFieldColor: "Color",
  dividerFieldThickness: "Thickness (px)",
  dividerFieldStyle: "Style",
  dividerFieldWidth: "Width",
  dividerFieldMarginTop: "Margin Top (px)",
  dividerFieldMarginBottom: "Margin Bottom (px)"
};
