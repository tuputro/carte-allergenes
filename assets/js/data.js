/* data.js — base de connaissances de Carte Allergènes. Tout ce qui sort d'ici est une SUGGESTION à vérifier sur les étiquettes.
   Codes : G gluten, C crustacés, E œufs, P poissons, A arachides, S soja, L lait, N fruits à coque, Y céleri, M moutarde, R sésame, U sulfites, I lupin, K mollusques.
   G=bseoak précise la céréale (b blé, s seigle, o orge, a avoine, e épeautre, k khorasan) ; N=aoncprim le fruit (a amande, o noisette, n noix, c cajou, p pécan, r Brésil, i pistache, m macadamia). */
(function (root) {
  'use strict';
  const ORDER = 'GCEPASLNYMRUIK';
  const ALLERGENS = [
    { k: 'G', id: 'gluten', nom: 'Gluten', court: 'Gluten', legal: 'Céréales contenant du gluten', en: 'Gluten', enLegal: 'Cereals containing gluten', art: 'du gluten', cache: ['chapelure et panures', 'sauces liées à la farine', 'sauce soja', 'bière', 'seitan', 'charcuteries avec liant'], quoi: 'Blé (dont épeautre et khorasan), seigle, orge, avoine, et tout ce qui en contient.' },
    { k: 'C', id: 'crustaces', nom: 'Crustacés', court: 'Crustacés', legal: 'Crustacés', en: 'Crustaceans', enLegal: 'Crustaceans', art: 'des crustacés', cache: ['bisques et fumets', 'surimi', 'chips de crevettes', 'pâte de crevettes', 'sauce Nantua'], quoi: 'Crevette, crabe, homard, langoustine, écrevisse.' },
    { k: 'E', id: 'oeufs', nom: 'Œufs', court: 'Œufs', legal: 'Œufs', en: 'Eggs', enLegal: 'Eggs', art: 'des œufs', cache: ['mayonnaise et sauces dérivées', 'pâtes fraîches', 'dorure des viennoiseries', 'grana padano (lysozyme)', 'meringues et macarons'], quoi: 'Œufs de poule, de caille et des autres volailles, blanc, jaune ou poudre.' },
    { k: 'P', id: 'poissons', nom: 'Poissons', court: 'Poissons', legal: 'Poissons', en: 'Fish', enLegal: 'Fish', art: 'du poisson', cache: ['sauce Worcestershire', 'nuoc-mâm', 'sauce César', 'tapenade aux anchois', 'certaines gélatines'], quoi: 'Tous les poissons, leurs œufs, leurs fumets et leurs sauces.' },
    { k: 'A', id: 'arachides', nom: 'Arachides', court: 'Arachides', legal: 'Arachides', en: 'Peanuts', enLegal: 'Peanuts', art: 'des arachides', cache: ['huile de friture', 'sauce satay', 'mafé', 'biscuits apéritifs', 'barres et confiseries'], quoi: 'Cacahuètes, huile et beurre d’arachide.' },
    { k: 'S', id: 'soja', nom: 'Soja', court: 'Soja', legal: 'Soja', en: 'Soy', enLegal: 'Soybeans', art: 'du soja', cache: ['lécithine du chocolat', 'sauce soja', 'pains et viennoiseries industriels', 'steaks et saucisses végétaux', 'margarine'], quoi: 'Graines, tofu, miso, sauces, lécithine de soja.' },
    { k: 'L', id: 'lait', nom: 'Lait', court: 'Lait', legal: 'Lait (y compris lactose)', en: 'Milk', enLegal: 'Milk (including lactose)', art: 'du lait', cache: ['beurre de cuisson', 'purées', 'jambon cuit et saucisses', 'chocolat noir', 'pain de mie et brioches'], quoi: 'Lait de vache, chèvre ou brebis, beurre, crème, fromages, lactose.' },
    { k: 'N', id: 'fruits-a-coque', nom: 'Fruits à coque', court: 'Fruits à coque', legal: 'Fruits à coque', en: 'Tree nuts', enLegal: 'Nuts', art: 'des fruits à coque', cache: ['pesto du commerce (cajou)', 'pralinés et pâtes à tartiner', 'frangipane', 'mortadelle (pistache)', 'macarons'], quoi: 'Amande, noisette, noix, cajou, pécan, noix du Brésil, pistache, macadamia.' },
    { k: 'Y', id: 'celeri', nom: 'Céleri', court: 'Céleri', legal: 'Céleri', en: 'Celery', enLegal: 'Celery', art: 'du céleri', cache: ['bouillons cubes et fonds', 'mélanges d’épices', 'sauces tomate prêtes', 'soupes', 'plats mijotés'], quoi: 'Céleri branche, céleri-rave, graines, sel de céleri.' },
    { k: 'M', id: 'moutarde', nom: 'Moutarde', court: 'Moutarde', legal: 'Moutarde', en: 'Mustard', enLegal: 'Mustard', art: 'de la moutarde', cache: ['vinaigrettes', 'mayonnaise', 'marinades', 'curry en poudre', 'viandes préparées'], quoi: 'Graines, farine et pâte de moutarde.' },
    { k: 'R', id: 'sesame', nom: 'Sésame', court: 'Sésame', legal: 'Graines de sésame', en: 'Sesame', enLegal: 'Sesame seeds', art: 'du sésame', cache: ['pains à burger', 'houmous (tahini)', 'huile de sésame', 'mélanges de graines', 'gressins'], quoi: 'Graines, huile, tahini, gomasio.' },
    { k: 'U', id: 'sulfites', nom: 'Sulfites', court: 'Sulfites', legal: 'Anhydride sulfureux et sulfites (plus de 10 mg/kg ou 10 mg/l)', en: 'Sulphites', enLegal: 'Sulphur dioxide and sulphites (over 10 mg/kg or 10 mg/l)', art: 'des sulfites', cache: ['vin, y compris de cuisson', 'crevettes', 'fruits secs', 'flocons de pomme de terre', 'cornichons et moutardes'], quoi: 'À déclarer au-delà de 10 mg par kilo ou par litre dans le plat prêt à manger.' },
    { k: 'I', id: 'lupin', nom: 'Lupin', court: 'Lupin', legal: 'Lupin', en: 'Lupin', enLegal: 'Lupin', art: 'du lupin', cache: ['pains et biscuits sans gluten', 'viennoiseries industrielles', 'pâtés végétaux', 'graines apéritives', 'galettes végétales'], quoi: 'Graines et farine de lupin.' },
    { k: 'K', id: 'mollusques', nom: 'Mollusques', court: 'Mollusques', legal: 'Mollusques', en: 'Molluscs', enLegal: 'Molluscs', art: 'des mollusques', cache: ['sauce huître', 'encre de seiche', 'fumets et soupes de poisson', 'mélanges de fruits de mer', 'escargots'], quoi: 'Moules, huîtres, Saint-Jacques, calamars, poulpe, escargots.' }
  ];
  const CEREALS = { b: ['blé', 'wheat'], s: ['seigle', 'rye'], o: ['orge', 'barley'], a: ['avoine', 'oats'], e: ['blé (épeautre)', 'wheat (spelt)'], k: ['blé (khorasan)', 'wheat (khorasan)'] };
  const NUTS = { a: ['amande', 'almond'], o: ['noisette', 'hazelnut'], n: ['noix', 'walnut'], c: ['noix de cajou', 'cashew'], p: ['noix de pécan', 'pecan'], r: ['noix du Brésil', 'Brazil nut'], i: ['pistache', 'pistachio'], m: ['macadamia', 'macadamia'] };

  /* nom | contient | à vérifier selon la marque | autres noms | à savoir */
  const ING = `
#Farines, céréales et féculents
Farine de blé|G=b||farine,farine de froment,froment|
Farine complète|G=b|||
Farine de seigle|G=s||seigle|
Farine d’épeautre|G=e||epeautre,petit epeautre|L’épeautre est un blé : il contient du gluten.
Farine de sarrasin||G=b|sarrasin,ble noir|Le sarrasin n’a pas de gluten, mais il est souvent moulu ou mélangé avec du blé. L’Anses signale aussi des allergies graves au sarrasin lui-même.
Farine de maïs||G=b||Vérifiez que le moulin garantit l’absence de blé.
Farine de riz||G=b||
Farine de pois chiche||G=b|panisse,socca|
Farine de châtaigne||G=b||La châtaigne ne fait pas partie des huit fruits à coque de la liste.
Farine de lupin|I|||
Fécule de maïs||G=b|amidon de mais|
Fécule de pomme de terre||||
Flocons d’avoine|G=a||avoine,porridge|
Orge perlé|G=o||orge|
Semoule de blé|G=b||semoule,graine de couscous|
Boulgour|G=b||boulghour|
Blé précuit|G=b||ble tendre|
Quinoa||G=b|||
Riz|||riz blanc,riz basmati,riz thai,riz pilaf,riz complet|
Riz vinaigré||U|riz a sushi|Le vinaigre de riz assaisonné peut contenir des sulfites.
Polenta||G=b|semoule de mais|
Pâtes sèches|G=b|E|pates,spaghetti,penne,macaroni,coquillettes,fusilli,rigatoni,linguine|Les machines font souvent aussi des pâtes aux œufs.
Pâtes fraîches aux œufs|G=b E||tagliatelle,tagliatelles,pappardelle,fettuccine,pates fraiches|
Feuilles de lasagnes|G=b|E|lasagne,lasagnes|
Gnocchis|G=b|E L U|gnocchi|Les flocons de pomme de terre sont souvent traités aux sulfites.
Raviolis frais|G=b E|L|ravioli,ravioles,tortellini|Lisez aussi la farce.
Nouilles de blé|G=b|E|ramen,udon,nouilles,nouille chinoise|
Nouilles soba|G=b||soba|La plupart des soba mélangent sarrasin et blé.
Nouilles de riz|||vermicelles de riz,vermicelle|
Galettes de riz|||feuille de riz|
Pain|G=b|S R|baguette,tartine,toast,toasts|Demandez au boulanger la fiche de ses farines : soja, seigle ou sésame y sont fréquents.
Pain de campagne|G=bs|S R|pain de seigle,pain complet,pain au levain|
Pain de mie|G=b|L S|toast de mie|
Pain à burger|G=b|L E S R|bun,buns,pain burger|La plupart des buns portent du sésame, du lait ou une dorure à l’œuf.
Pain pita|G=b|R|pita,pain libanais|
Naan|G=b L|E|cheese naan|
Pain bagel|G=b|R E S|bagel|
Tortilla de blé|G=b||wrap,galette de ble,tortilla|
Tortilla de maïs||G=b|tortillas de mais,nachos,tacos mexicain|
Chapelure|G=b|L S R|panure,pane,panee|
Panko|G=b|S||
Croûtons|G=b|L|crouton|
Pain d’épices|G=bs|E L N=a S||
Pâte feuilletée|G=b|L S|feuillete,feuilletee,vol-au-vent|Pur beurre ou margarine : la réponse change pour le lait et le soja.
Pâte brisée|G=b|L E S|pate a tarte,fond de tarte|
Pâte sablée|G=b L|E N=a|sable,sables|
Pâte à pizza|G=b|S L|pate a pizza|
Pâte à choux|G=b E L||chou a la creme,choux a la creme|
Pâte à crêpes|G=b E L||crepe,crepes|
Pâte à galettes de sarrasin||G=b E|galette bretonne,galette de sarrasin|Demandez si la crêperie ajoute du froment ou de l’œuf.
Pâte à gaufres|G=b E L||gaufre,gaufres|
Pâte filo|G=b||filo|
Feuilles de brick|G=b||brick|
Pâte à beignets|G=b|E L|beignet,beignets|
Pâte à tempura|G=b|E|tempura|
Pâte à viennoiserie|G=b L|E S|viennoiserie|La dorure est presque toujours à l’œuf.
Pâte à brioche|G=b E L||brioche,briochee|
Génoise|G=b E|L|biscuit de savoie|
Biscuits à la cuillère|G=b E|L U|boudoirs,biscuit cuillere|
Biscuits spéculoos|G=b|S L|speculoos|
Pâte à crumble|G=b L|N=a|crumble|
Cornet de glace|G=b|S L E|gaufrette,cornet|
Muesli|G=ab|N=aon A L U|granola,cereales du petit dejeuner|
Mélange de graines pour pain||R G=a I|cereales,multicereales|Sésame, avoine et parfois lupin : lisez le sac.
#Œufs, lait et fromages
Œufs|E||oeuf,oeufs,omelette,oeuf au plat,oeuf poche|
Blanc d’œuf|E||blancs d’oeufs|
Jaune d’œuf|E||jaunes d’oeufs|
Lait|L||lait entier,lait demi-ecreme|
Lait de chèvre ou de brebis|L||lait de brebis|L’allergie au lait de chèvre et de brebis existe aussi sans allergie au lait de vache.
Lait en poudre|L|||
Lait concentré sucré|L|||
Crème fraîche|L||creme,creme fraiche epaisse|
Crème liquide|L||creme fleurette|
Crème fouettée|L||chantilly,creme chantilly|
Beurre|L||beurre sale,beurre demi-sel|
Beurre clarifié|L||ghee|
Yaourt|L||yogourt,yaourt grec|
Fromage blanc|L||faisselle,petit suisse|
Mascarpone|L|||
Ricotta|L||brousse,brocciu|
Mozzarella|L||mozza,burrata,stracciatella|
Parmesan|L|E|parmigiano,pecorino|Le grana padano, souvent servi à sa place, est fait avec une protéine d’œuf (lysozyme).
Grana padano|L E|||Fabriqué avec du lysozyme, une protéine de blanc d’œuf.
Emmental|L||gruyere,abondance|
Comté|L||beaufort|
Fromage râpé|L||fromage,fromages|
Fromage à raclette|L|E|raclette|Certains fromages à pâte pressée sont faits avec du lysozyme d’œuf.
Fromage de chèvre|L||chevre,crottin,buche de chevre|
Feta|L|||
Halloumi|L|||
Bleu|L||bleu d’auvergne,fourme|
Roquefort|L|||
Gorgonzola|L|||
Reblochon|L|||
Camembert|L||brie,coulommiers|
Cheddar|L||fromage a burger|
Fromage frais à tartiner|L||cream cheese,fromage frais|
Tomme fraîche|L||tome fraiche,cantal|
Fromage végétal||N=c S L|vegan|Souvent à base de cajou ou de soja.
Lait de coco||U|creme de coco|La noix de coco ne fait pas partie des huit fruits à coque de la liste.
Boisson à l’amande|N=a||lait d’amande|
Boisson au soja|S||lait de soja|
Boisson à l’avoine|G=a||lait d’avoine|
Margarine||L S||
Glace à la crème|L|E G=b S N=oai A|glace,glaces,creme glacee,boule de glace|Demandez la fiche du glacier parfum par parfum.
Sorbet||L E N=a|sorbets|Même bac, même cuillère : pensez aux traces.
#Viandes, charcuterie et protéines végétales
Bœuf|||entrecote,steak,bavette,onglet,faux-filet,rumsteck,cote de boeuf,paleron,viande hachee,boeuf hache|
Veau|||escalope de veau,osso buco,noix de veau,ris de veau,foie de veau|
Porc|||cochon,cochon de lait,filet mignon,poitrine de cochon,travers de porc,echine|
Agneau|||gigot,souris d’agneau,mouton|
Volaille|||volailles,blanc de poulet|
Poulet|||poulet fermier,supreme de poulet|
Dinde||||
Pintade|||coq,poule|
Canard|||magret,confit de canard,aiguillettes|
Lapin||||
Gésiers|||gesier|
Viande marinée||G=b S M Y|marinade|Les marinades prêtes à l’emploi cumulent souvent plusieurs allergènes.
Viande à kebab||G=b L S Y M|kebab,doner,gyros|Demandez la fiche de la broche à votre fournisseur.
Jambon cuit||L S|jambon,jambon blanc|
Jambon cru|||jambon de bayonne,jambon serrano,prosciutto,coppa,bresaola|
Lardons||L|lardon,poitrine fumee,lard,lard fume,bacon,pancetta,guanciale|
Saucisse||G=b L S M Y U|saucisses,saucisse de toulouse,chipolata,chipolatas|
Merguez||G=b S M U|merguez|
Saucisse de Francfort||L S M Y G=b|knack,saucisse de strasbourg,saucisse hot-dog|
Chorizo||L S|pepperoni|
Saucisson sec||L N=oi|saucisson,rosette,salami|
Boudin noir||L G=b Y||
Boudin blanc|L|E G=b S Y||
Andouillette||M U G=b|andouille|
Pâté de campagne||E G=b L N=i U|terrine,terrine de campagne,terrine en croute|
Mousse de foie||L E G=b S||
Mortadelle||N=i L S||La vraie mortadelle porte souvent des pistaches.
Rillettes|||rillette|
Foie gras||U|foie gras de canard|
Cordon bleu|G=b L|E S M Y||
Nuggets de poulet|G=b|E L S M Y|nuggets,tenders,poulet pane|
Haché végétal||S G=b E|steak vegetal,steak vegan,galette vegetale|
Tofu|S|||
Tempeh|S|G=b||
Seitan|G=b|S||Le seitan est du gluten de blé presque pur.
Falafels||G=b R|falafel|
Gélatine||P|gelatine|Porc ou bœuf le plus souvent, parfois poisson.
#Poissons
Saumon|P||pave de saumon|
Saumon fumé|P||truite fumee|
Thon|P||thon rouge,thon en boite|
Cabillaud|P||dos de cabillaud,poisson,poisson blanc,poisson du jour|
Lieu|P||lieu jaune,lieu noir|
Merlu|P||colin,merlan|
Morue|P||brandade|
Dorade|P||daurade,saint-pierre|
Bar|P||loup,loup de mer,filet de bar|
Rouget|P||rougets|
Sole|P||limande,plie,turbot|
Truite|P|||
Lotte|P|||
Raie|P||aile de raie|
Sardines|P||sardine|
Maquereau|P||maquereaux|
Hareng|P||harengs|
Haddock|P||eglefin|
Anchois|P||anchoiade|
Œufs de poisson|P||caviar,oeufs de lump,ikura,tobiko,poutargue|
Surimi|P|E G=b C S L|batonnet de crabe|Du poisson avant tout, avec du blanc d’œuf et souvent du blé ou un arôme de crabe.
Tarama|P|G=b E L||
Tapenade||P U||La recette provençale contient des anchois.
Poisson pané|P G=b|E L M|fish,fish sticks|
Quenelles de brochet|P G=b E L|C|quenelle,quenelles|
Fumet de poisson|P|C K Y U|fumet|
Sauce nuoc-mâm|P||nuoc mam,sauce poisson,nem sauce|
Dashi|P|S||Bouillon japonais à la bonite séchée.
#Crustacés et mollusques
Crevettes|C|U|crevette,gambas,crevettes roses|Les sulfites servent à garder les crevettes claires.
Langoustines|C|U|langoustine|
Homard|C||langouste|
Crabe|C||tourteau,araignee de mer|
Écrevisses|C|U|ecrevisse|
Bisque|C|L P G=b Y|bisque de homard|
Pâte de crevettes|C|P|belacan|
Chips de crevettes|C|P||
Moules|K||moule|
Huîtres|K||huitre|
Coquilles Saint-Jacques|K||saint-jacques,noix de saint-jacques,noix de st-jacques,st-jacques,petoncles|
Palourdes|K||coques,praires,vongole|
Bulots et bigorneaux|K||bulots,bigorneaux|
Calamars|K||encornets,calamar,chipirons|
Seiche|K||seiches|
Poulpe|K||pieuvre|
Escargots|K||escargot|Les escargots sont des mollusques, même terrestres.
Encre de seiche|K|||
Sauce huître|K|G=b S|sauce d’huitre|
Mélange de fruits de mer|C K|P U|fruits de mer|
#Légumes, fruits et légumes secs
Tomate|||tomates,tomates cerises,coulis de tomate maison|
Oignon|||oignons|
Échalote|||echalotes|
Ail||||
Carotte|||carottes|
Pommes de terre|||pommes vapeur,pommes sautees,pommes boulangere,pomme puree,pomme de terre,patate,patates,pommes grenaille|
Frites surgelées||G=b|frites,potatoes|Certaines frites surgelées sont enrobées de farine de blé.
Purée en flocons||U L|puree|Les flocons sont souvent traités aux sulfites.
Salade verte|||laitue,mesclun,roquette,salade,mache,crudites|
Concombre||||
Courgette|||courgettes|
Aubergine|||aubergines|
Poivron|||poivrons|
Fenouil||||
Artichaut|||artichauts|
Légumes de saison|||legumes,legumes grilles,petits legumes|
Poireau|||poireaux|
Potiron|||potimarron,courge,butternut|
Haricots verts||||
Épinards|||epinard|
Petits pois|||pois,pois casses|
Brocoli||||
Chou-fleur||||
Blettes||||
Endives|||endive|
Asperges|||asperge|
Radis||||
Navet|||navets,panais|
Chou|||chou vert,chou chinois,pak choi|
Chou rouge||||
Champignons|||champignon,cepes,girolles|
Champignons en conserve||U|champignons de paris en boite|
Céleri branche|Y||celeri|
Céleri-rave|Y||celeri remoulade|
Betterave|||betteraves|
Avocat|||avocats|
Maïs doux|||mais|
Haricots rouges||||
Haricots blancs|||haricots,flageolets,cocos de paimpol|
Lentilles||G=b|lentille|Du blé peut se glisser au triage. L’Anses signale aussi des allergies aux lentilles.
Pois chiches|||pois chiche|
Edamame|S||feves de soja|
Pousses de soja||S|germes de soja|Souvent du haricot mungo malgré le nom : vérifiez l’étiquette.
Graines de lupin|I||lupins|
Choucroute|||chou fermente|
Cornichons||U M|cornichon,pickles|
Olives||U|olive|
Câpres||U|capres|
Tomates séchées||U|tomate sechee|
Raifort||M U L||
Wasabi||M S||Les pâtes de wasabi contiennent souvent du raifort et de la moutarde.
Gingembre mariné||U||
Algue nori||C P K|nori,algues|Traces de fruits de mer possibles selon la récolte.
Truffe|||huile de truffe|
Herbes fraîches|||persil,basilic,coriandre,ciboulette,thym,menthe,romarin,aneth,estragon|
Épices simples|||poivre,muscade,noix de muscade,cannelle,cumin,paprika,safran,curcuma|
Citron|||citrons,citron vert|
Orange|||oranges,agrumes|
Jus de citron en bouteille||U|jus de citron|
Pommes|||pomme|
Poires|||poire|
Fruits rouges|||myrtilles,cassis,mures|
Fraises|||fraise|
Framboises|||framboise|
Cerises|||cerise,griottes|
Fruits frais|||fruits,melon,raisin|
Banane|||bananes|
Mangue|||mangues|
Ananas||||
Pêche ou abricot|||peche,peches,abricot,abricots|
Kiwi|||kiwis|L’Anses signale le kiwi parmi les allergies émergentes.
Raisins secs||U|raisin sec|
Abricots secs||U|figues seches,fruits secs|
Pruneaux||U|pruneau|
Dattes||U|datte|
Fruits confits||U||
Marrons|||chataignes,chataigne,creme de marron|Pas dans la liste des huit fruits à coque.
Noix de coco râpée||U|coco,noix de coco|Pas dans la liste des huit fruits à coque.
#Fruits à coque et graines
Amandes|N=a||amande,amandes effilees|
Poudre d’amande|N=a||poudre d’amandes|
Noisettes|N=o||noisette|
Noix|N=n||cerneaux de noix|
Noix de cajou|N=c||cajou|
Noix de pécan|N=p||pecan|
Pistaches|N=i||pistache|
Noix de macadamia|N=m||macadamia|
Noix du Brésil|N=r|||
Pignons de pin|||pignons,pignon|Hors liste réglementaire, mais l’Anses recense des allergies : signalez-les quand même.
Praliné|N=ao|S L|praline,pralines|
Pâte à tartiner cacao-noisette|N=o L S||pate a tartiner|
Pâte d’amande|N=a|||
Crème d’amande|N=a E L|G=b|frangipane|
Nougat|N=a E|N=i A|nougatine|
Cacahuètes|A|N=c|cacahuete,arachide,arachides|
Beurre de cacahuète|A|N=c|pate d’arachide|
Huile d’arachide|A|||Aucune dispense : même raffinée, elle se déclare.
Graines de sésame|R||sesame|
Tahini|R||creme de sesame|
Huile de sésame|R|||
Houmous|R||hummus,houmos|
Halva|R|N=i A||
Graines de tournesol||R|graines de courge,graines,pavot,lin,chia|Souvent conditionnées avec du sésame.
#Sauces, bouillons et condiments
Moutarde|M|U|moutarde de dijon,moutarde a l’ancienne|
Mayonnaise|E M|U|mayo|
Vinaigrette|M|U|sauce salade|
Vinaigre de vin||U|vinaigre|
Vinaigre balsamique||U|balsamique|
Vinaigre de malt|G=o||malt vinegar|
Ketchup||Y||
Sauce tomate||Y|tomate en boite,passata,sauce napolitaine|
Sauce bolognaise||Y L G=b U|bolognaise,bolo|
Sauce béchamel|G=b L||bechamel|
Sauce béarnaise|E L|U M|bearnaise|
Sauce hollandaise|E L||hollandaise|
Beurre blanc|L U|||Le vin blanc de la réduction apporte des sulfites.
Sauce tartare|E M|U|tartare sauce|
Aïoli|E|M|aioli|
Rouille|E|M P||
Sauce au poivre||L G=b Y U S|sauce poivre|
Sauce César|E L P M||sauce caesar,caesar|
Sauce burger|E M|Y U|sauce cocktail|
Sauce samouraï|E|M|sauce algerienne,sauce andalouse|
Sauce blanche|L|E M|sauce kebab|
Sauce barbecue||M Y S G=b P|bbq,barbecue|
Sauce Worcestershire|P|G=o S|worcester|Contient des anchois.
Sauce soja|S G=b||soja|Le blé fait partie de la recette classique.
Tamari|S|G=b||
Sauce teriyaki|S G=b|R|teriyaki,yakitori|
Sauce hoisin|S|G=b R|hoisin|
Miso|S|G=o||
Sauce satay|A|S C|satay,sate|
Pesto|L|N=c E|sauce pesto|Les pestos du commerce remplacent souvent les pignons par de la noix de cajou.
Tzatziki|L||raita|
Guacamole||U|guacamole|
Curry en poudre||M Y|curry,colombo,garam masala|
Pâte de curry||C P S|curry vert,curry rouge|La pâte de curry thaïe contient souvent de la crevette.
Mélange d’épices||Y M G=b R|epices,ras el hanout,epices kebab|
Bouillon de volaille||Y G=b L S E|bouillon,bouillon cube|Le céleri est presque toujours présent.
Bouillon de légumes||Y G=b S|court-bouillon|
Bouillon de bœuf||Y G=b L S||
Fond de veau||G=b Y L S U|fond brun,jus de viande,demi-glace,jus|
Roux|G=b L|||
Harissa|||sauce piquante|
Piment|||piments,piment d’espelette,pili-pili|
Chutney||U M||
Concentré de tomate||||
Huile d’olive|||huile|
Huile de tournesol|||huile de colza|
Huile de soja raffinée|||huile vegetale|L’huile de soja entièrement raffinée est dispensée de déclaration par l’annexe II.
Lécithine de soja|S||e322|
Levure chimique||G=b|poudre a lever|
Levure de boulanger|||levure fraiche,levure,levain|
Malt ou améliorant de panification||G=bo S|ameliorant,malt|Souvent à base de blé malté, d’orge ou de farine de soja : lisez la fiche du meunier.
Sel de céleri|Y|||
#Vins, bières et alcools
Vin blanc|U||vin blanc sec,champagne,cremant|La cuisson ne suffit pas à garantir moins de 10 mg/l : déclarez-le.
Vin rouge|U||bourguignon|
Bière|G=o|G=b|biere,biere blonde|
Cidre||U|cidre brut|
Porto ou madère|U||porto,madere,vermouth|
Marsala|U|||
Rhum||||Les céréales et noix qui servent à distiller l’alcool sont dispensées de déclaration.
Cognac ou armagnac|||cognac,armagnac|
Whisky||||Les céréales qui servent à distiller l’alcool sont dispensées de déclaration.
Kirsch ou calvados|||kirsch,calvados,eau-de-vie|
Crème de cassis||U|liqueur de cassis,liqueur de fruits|
Liqueur d’amande||N=a|amaretto|
Sirop d’orgeat|N=a||orgeat|
#Sucré et pâtisserie
Sucre|||sucre glace,cassonade,sucre roux,sucre de canne|
Miel||||
Sirop d’érable||||
Caramel|||caramel liquide|
Caramel au beurre salé|L||beurre sale caramel|
Chocolat noir||L S N=ao|chocolat,pepites de chocolat|La lécithine de soja et des traces de lait sont fréquentes.
Chocolat au lait|L|S N=ao A||
Chocolat blanc|L|S N=ao||
Cacao||||
Crème pâtissière|L E|G=b|creme patissiere|
Crème anglaise|L E|||
Meringue|E|N=a|meringues|
Fondant pâtissier||S|glacage|
Confiture||U|confitures,gelee,coulis de fruits|
Compote|||compote de pommes|
Jus de fruits|||jus d’orange,jus de pomme,jus de pommes,jus d’ananas,jus de raisin,nectar|
Soda ou limonade|||soda,limonade,cola|
Décors en sucre||G=b L S|vermicelles en sucre,decors|
Guimauve||E|marshmallow,chamallow|
Café||||
Thé|||infusion|
Vanille||||
`;
  /* plat | section | nom anglais | ingrédients de la bibliothèque | métiers (r restaurant, b boulangerie, s snack, f food-truck, t traiteur, g glacier, c cantine, h hôtel) */
  const PLATS = `
Œufs mayonnaise|e|Eggs with mayonnaise|Œufs, Mayonnaise, Salade verte|rch
Œufs cocotte|e|Baked eggs with cream|Œufs, Crème fraîche, Lardons, Pain|rh
Salade niçoise|e|Niçoise salad|Salade verte, Thon, Œufs, Anchois, Tomate, Olives, Haricots verts, Vinaigrette|rsth
Salade César|e|Caesar salad|Salade verte, Poulet, Parmesan, Croûtons, Sauce César|rsfth
Salade de chèvre chaud|e|Warm goat cheese salad|Salade verte, Fromage de chèvre, Pain, Sucre, Noix, Vinaigrette|rh
Salade landaise|e|Landes salad with duck|Salade verte, Gésiers, Canard, Foie gras, Croûtons, Vinaigrette|r
Salade lyonnaise|e|Lyon-style salad|Salade verte, Lardons, Œufs, Croûtons, Vinaigrette|r
Salade piémontaise|e|Potato salad with ham|Pommes de terre, Tomate, Œufs, Jambon cuit, Cornichons, Mayonnaise|tc
Taboulé|e|Tabbouleh|Semoule de blé, Tomate, Concombre, Herbes fraîches, Huile d’olive, Citron|tcs
Céleri rémoulade|e|Celeriac in mustard mayonnaise|Céleri-rave, Mayonnaise, Moutarde|rtc
Carottes râpées|e|Grated carrot salad|Carotte, Vinaigrette|tc
Betteraves vinaigrette|e|Beetroot salad|Betterave, Vinaigrette|tc
Poireaux vinaigrette|e|Leeks with vinaigrette|Poireau, Œufs, Vinaigrette|r
Soupe à l’oignon gratinée|e|French onion soup|Oignon, Bouillon de bœuf, Vin blanc, Farine de blé, Beurre, Pain, Emmental|rh
Velouté de potiron|e|Pumpkin soup|Potiron, Crème liquide, Bouillon de légumes, Oignon|rtch
Soupe de poisson|e|Fish soup|Fumet de poisson, Cabillaud, Tomate, Rouille, Croûtons, Emmental|r
Gaspacho|e|Gazpacho|Tomate, Concombre, Poivron, Pain, Vinaigre de vin, Huile d’olive|rt
Soupe miso|e|Miso soup|Miso, Dashi, Tofu, Algue nori|rs
Terrine de campagne|e|Country terrine|Pâté de campagne, Cornichons, Pain|rth
Foie gras et toasts|e|Foie gras with toast|Foie gras, Pain, Confiture|rth
Assiette de charcuterie|e|Cold meat platter|Jambon cru, Saucisson sec, Pâté de campagne, Cornichons, Beurre, Pain|rh
Planche de fromages|e|Cheese board|Emmental, Fromage de chèvre, Camembert, Bleu, Noix, Pain|rh
Escargots de Bourgogne|e|Burgundy snails|Escargots, Beurre, Ail, Herbes fraîches, Pain|rt
Huîtres|e|Oysters|Huîtres, Pain de campagne, Beurre, Vinaigre de vin, Échalote|r
Saumon fumé et toasts|e|Smoked salmon with toast|Saumon fumé, Crème fraîche, Pain de mie, Citron|rth
Tartare de saumon|e|Salmon tartare|Saumon, Oignon, Citron, Huile d’olive, Herbes fraîches|r
Carpaccio de bœuf|e|Beef carpaccio|Bœuf, Parmesan, Salade verte, Huile d’olive, Câpres|r
Tomates mozzarella|e|Tomato and mozzarella salad|Tomate, Mozzarella, Pesto, Huile d’olive|rth
Burrata et tomates|e|Burrata with tomatoes|Mozzarella, Tomate, Pesto, Vinaigre balsamique|r
Beignets de calamars|e|Fried squid rings|Calamars, Pâte à beignets, Sauce tartare|rs
Accras de morue|e|Cod fritters|Morue, Farine de blé, Œufs, Levure chimique, Piment|rsft
Nems au porc|e|Pork spring rolls|Porc, Galettes de riz, Nouilles de riz, Œufs, Champignons, Sauce nuoc-mâm|rst
Rouleaux de printemps|e|Fresh spring rolls|Galettes de riz, Crevettes, Nouilles de riz, Salade verte, Herbes fraîches, Sauce nuoc-mâm, Cacahuètes|rst
Samoussas au bœuf|e|Beef samosas|Feuilles de brick, Bœuf, Curry en poudre, Oignon|rst
Gyoza|e|Gyoza dumplings|Farine de blé, Porc, Chou, Sauce soja, Huile de sésame|rs
Edamame au sel|e|Salted edamame|Edamame|rs
Tempura de crevettes|e|Prawn tempura|Crevettes, Pâte à tempura, Sauce soja|r
Houmous et pain pita|e|Hummus with pita|Houmous, Pain pita, Huile d’olive|rsft
Guacamole et chips de maïs|e|Guacamole and tortilla chips|Guacamole, Tortilla de maïs|rsf
Quiche lorraine|e|Quiche Lorraine|Pâte brisée, Œufs, Crème fraîche, Lardons, Emmental|brtcsh
Quiche aux légumes|e|Vegetable quiche|Pâte brisée, Œufs, Crème fraîche, Courgette, Poivron, Emmental|bt
Tarte à l’oignon|e|Onion tart|Pâte brisée, Oignon, Œufs, Crème fraîche, Lardons|rbt
Croque-monsieur|e|Toasted ham and cheese sandwich|Pain de mie, Jambon cuit, Emmental, Sauce béchamel|rbsh
Gougères|e|Cheese puffs|Pâte à choux, Emmental|bt
Bisque de homard|e|Lobster bisque|Bisque, Crème liquide, Croûtons|rt
Tapenade et toasts|e|Olive tapenade with toast|Tapenade, Pain|rt
Blanquette de veau|p|Veal in white sauce|Veau, Crème liquide, Farine de blé, Beurre, Jaune d’œuf, Bouillon de volaille, Champignons, Carotte, Riz|rtch
Bœuf bourguignon|p|Beef Burgundy|Bœuf, Vin rouge, Lardons, Farine de blé, Fond de veau, Carotte, Champignons, Oignon|rtch
Pot-au-feu|p|Boiled beef and vegetables|Bœuf, Céleri branche, Poireau, Carotte, Pommes de terre, Moutarde|rt
Coq au vin|p|Chicken in red wine|Pintade, Vin rouge, Lardons, Farine de blé, Fond de veau, Champignons|r
Cassoulet|p|Cassoulet (bean, duck and sausage stew)|Haricots rouges, Canard, Saucisse, Porc, Bouillon de volaille, Chapelure|rt
Choucroute garnie|p|Sauerkraut with sausages|Choucroute, Saucisse de Francfort, Porc, Vin blanc, Pommes de terre, Moutarde|rt
Steak frites|p|Steak and chips|Bœuf, Frites surgelées, Beurre|rsfch
Entrecôte sauce au poivre|p|Rib steak with pepper sauce|Bœuf, Sauce au poivre, Frites surgelées|rh
Côte de bœuf béarnaise|p|Rib of beef with béarnaise sauce|Bœuf, Sauce béarnaise, Frites surgelées|r
Tartare de bœuf|p|Beef tartare|Bœuf, Jaune d’œuf, Moutarde, Câpres, Cornichons, Sauce Worcestershire, Frites surgelées|r
Magret de canard|p|Duck breast|Canard, Fond de veau, Beurre, Pommes de terre|r
Confit de canard|p|Duck confit|Canard, Pommes de terre, Salade verte, Vinaigrette|r
Hachis parmentier|p|Shepherd’s pie|Bœuf, Pommes de terre, Lait, Beurre, Emmental, Fond de veau|rtc
Lasagnes à la bolognaise|p|Beef lasagne|Feuilles de lasagnes, Sauce bolognaise, Bœuf, Sauce béchamel, Fromage râpé|rtcsh
Spaghetti bolognaise|p|Spaghetti Bolognese|Pâtes sèches, Sauce bolognaise, Bœuf, Parmesan|rsch
Pâtes à la carbonara|p|Pasta carbonara|Pâtes sèches, Lardons, Jaune d’œuf, Parmesan, Crème liquide|rsh
Tagliatelles au saumon|p|Salmon tagliatelle|Pâtes fraîches aux œufs, Saumon, Crème liquide|rh
Penne à l’arrabbiata|p|Penne in spicy tomato sauce|Pâtes sèches, Sauce tomate, Piment, Ail|rs
Pâtes au pesto|p|Pasta with pesto|Pâtes sèches, Pesto, Parmesan|rsc
Risotto aux champignons|p|Mushroom risotto|Riz, Champignons, Vin blanc, Parmesan, Beurre, Bouillon de légumes|rh
Gnocchis au gorgonzola|p|Gnocchi with blue cheese|Gnocchis, Gorgonzola, Crème liquide|r
Moules marinières|p|Mussels in white wine|Moules, Vin blanc, Beurre, Oignon, Céleri branche, Herbes fraîches|r
Moules à la crème et frites|p|Mussels in cream with chips|Moules, Crème fraîche, Vin blanc, Oignon, Frites surgelées|r
Filet de dorade|p|Sea bream fillet|Dorade, Huile d’olive, Fenouil, Riz|rh
Sole meunière|p|Sole in butter|Sole, Farine de blé, Beurre, Citron|r
Dos de cabillaud au beurre blanc|p|Cod with butter sauce|Cabillaud, Beurre blanc, Épinards, Pommes de terre|rth
Fish and chips|p|Fish and chips|Cabillaud, Pâte à beignets, Bière, Frites surgelées, Sauce tartare|rsf
Brandade de morue|p|Salt cod mash|Morue, Pommes de terre, Lait, Huile d’olive|rtc
Bouillabaisse|p|Provençal fish stew|Dorade, Lotte, Moules, Fumet de poisson, Rouille, Croûtons|r
Noix de Saint-Jacques poêlées|p|Pan-seared scallops|Coquilles Saint-Jacques, Beurre, Poireau, Crème liquide|r
Pavé de saumon grillé|p|Grilled salmon|Saumon, Haricots verts, Riz, Beurre|rch
Quenelles sauce Nantua|p|Pike dumplings in crayfish sauce|Quenelles de brochet, Bisque, Crème liquide|rt
Paella|p|Paella|Riz, Crevettes, Moules, Calamars, Poulet, Chorizo, Bouillon de volaille|rtc
Couscous royal|p|Couscous with mixed meats|Semoule de blé, Agneau, Poulet, Merguez, Pois chiches, Carotte, Courgette, Navet, Céleri branche, Mélange d’épices|rtc
Tajine de poulet au citron|p|Chicken and lemon tagine|Poulet, Citron, Olives, Oignon, Mélange d’épices|rt
Tajine d’agneau aux pruneaux|p|Lamb and prune tagine|Agneau, Pruneaux, Amandes, Graines de sésame, Mélange d’épices|rt
Poulet rôti|p|Roast chicken|Poulet, Beurre, Fond de veau, Pommes de terre|rtch
Poulet basquaise|p|Basque-style chicken|Poulet, Poivron, Tomate, Vin blanc, Jambon cru, Riz|rtc
Escalope milanaise|p|Breaded veal cutlet|Veau, Chapelure, Œufs, Farine de blé, Pâtes sèches, Sauce tomate|r
Escalope à la crème|p|Cutlet in cream sauce|Dinde, Crème fraîche, Champignons, Beurre, Farine de blé|rh
Cordon bleu et légumes|p|Cordon bleu with vegetables|Cordon bleu, Haricots verts, Beurre|c
Saucisse purée|p|Sausage and mash|Saucisse, Purée en flocons, Lait, Beurre|rc
Andouillette sauce moutarde|p|Tripe sausage in mustard sauce|Andouillette, Moutarde, Crème fraîche, Frites surgelées|r
Lapin à la moutarde|p|Rabbit in mustard sauce|Lapin, Moutarde, Crème fraîche, Vin blanc|rt
Gratin dauphinois|p|Potato gratin|Pommes de terre, Crème liquide, Lait, Ail|rtch
Ratatouille|p|Ratatouille|Courgette, Aubergine, Poivron, Tomate, Oignon, Huile d’olive|rtch
Tartiflette|p|Potato, bacon and Reblochon gratin|Pommes de terre, Reblochon, Lardons, Oignon, Crème fraîche, Vin blanc|rtf
Raclette|p|Raclette|Fromage à raclette, Pommes de terre, Jambon cru, Cornichons|r
Fondue savoyarde|p|Cheese fondue|Comté, Emmental, Vin blanc, Ail, Pain, Fécule de maïs, Kirsch ou calvados|r
Aligot saucisse|p|Cheesy mash with sausage|Pommes de terre, Tomme fraîche, Crème fraîche, Beurre, Saucisse|rf
Légumes grillés|p|Grilled vegetables|Courgette, Aubergine, Poivron, Huile d’olive|rh
Omelette aux champignons|p|Mushroom omelette|Œufs, Champignons, Beurre, Salade verte, Vinaigrette|rh
Galette complète|p|Buckwheat pancake with ham, egg and cheese|Pâte à galettes de sarrasin, Jambon cuit, Œufs, Emmental, Beurre|rf
Pizza margherita|p|Margherita pizza|Pâte à pizza, Sauce tomate, Mozzarella, Herbes fraîches|rsfb
Pizza reine|p|Ham and mushroom pizza|Pâte à pizza, Sauce tomate, Mozzarella, Jambon cuit, Champignons en conserve, Olives|rsf
Pizza quatre fromages|p|Four cheese pizza|Pâte à pizza, Crème fraîche, Mozzarella, Bleu, Fromage de chèvre, Emmental|rsf
Pizza calzone|p|Calzone|Pâte à pizza, Sauce tomate, Mozzarella, Jambon cuit, Œufs|rsf
Pizza au chorizo|p|Chorizo pizza|Pâte à pizza, Sauce tomate, Mozzarella, Chorizo, Olives|rsf
Pizza au saumon|p|Salmon pizza|Pâte à pizza, Crème fraîche, Saumon fumé, Mozzarella|rsf
Pizza végétarienne|p|Vegetarian pizza|Pâte à pizza, Sauce tomate, Mozzarella, Courgette, Champignons, Olives|rsf
Burger classique|p|Classic burger|Pain à burger, Bœuf, Salade verte, Tomate, Oignon, Cornichons, Sauce burger|rsfh
Cheeseburger|p|Cheeseburger|Pain à burger, Bœuf, Cheddar, Salade verte, Tomate, Cornichons, Sauce burger|rsf
Burger au poulet croustillant|p|Crispy chicken burger|Pain à burger, Nuggets de poulet, Salade verte, Mayonnaise|sf
Burger végétarien|p|Vegetarian burger|Pain à burger, Haché végétal, Cheddar, Salade verte, Tomate, Sauce burger|rsf
Kebab|p|Doner kebab|Pain pita, Viande à kebab, Salade verte, Tomate, Oignon, Sauce blanche|sf
Tacos au poulet|p|French-style chicken tacos|Tortilla de blé, Poulet, Frites surgelées, Fromage râpé, Crème liquide, Sauce samouraï|sf
Burrito au bœuf|p|Beef burrito|Tortilla de blé, Bœuf, Riz, Haricots rouges, Cheddar, Guacamole|sf
Fajitas au poulet|p|Chicken fajitas|Tortilla de blé, Poulet, Poivron, Oignon, Crème fraîche, Guacamole, Mélange d’épices|rs
Chili con carne|p|Chili con carne|Bœuf, Haricots rouges, Tomate, Oignon, Mélange d’épices, Riz|rtc
Hot-dog|p|Hot dog|Pain à burger, Saucisse de Francfort, Moutarde, Ketchup, Oignon|sf
Panini jambon fromage|p|Ham and cheese panini|Pain, Jambon cuit, Mozzarella, Tomate|bs
Jambon-beurre|p|Ham and butter baguette|Pain, Jambon cuit, Beurre, Cornichons|bs
Sandwich poulet crudités|p|Chicken salad sandwich|Pain, Poulet, Mayonnaise, Salade verte, Tomate, Œufs|bs
Sandwich thon crudités|p|Tuna salad sandwich|Pain, Thon, Mayonnaise, Salade verte, Tomate, Œufs|bs
Club sandwich|p|Club sandwich|Pain de mie, Poulet, Lardons, Mayonnaise, Œufs, Salade verte, Tomate|rsh
Wrap au poulet|p|Chicken wrap|Tortilla de blé, Poulet, Salade verte, Sauce César, Parmesan|bs
Pan-bagnat|p|Pan bagnat (Niçoise sandwich)|Pain, Thon, Anchois, Œufs, Tomate, Olives, Huile d’olive|bs
Bagel au saumon|p|Smoked salmon bagel|Pain bagel, Saumon fumé, Fromage frais à tartiner, Concombre|bs
Falafel en pain pita|p|Falafel in pita bread|Pain pita, Falafels, Houmous, Salade verte, Sauce blanche|sf
Nuggets de poulet|p|Chicken nuggets|Nuggets de poulet, Sauce barbecue|sfc
Frites|p|Chips|Frites surgelées, Huile de tournesol|rsfc
Poulet tikka masala|p|Chicken tikka masala|Poulet, Yaourt, Crème liquide, Sauce tomate, Curry en poudre, Riz|rst
Poulet au beurre|p|Butter chicken|Poulet, Beurre, Crème liquide, Sauce tomate, Noix de cajou, Curry en poudre, Riz|r
Curry vert au poulet|p|Green chicken curry|Poulet, Pâte de curry, Lait de coco, Sauce nuoc-mâm, Riz|r
Pad thaï aux crevettes|p|Prawn pad thai|Nouilles de riz, Crevettes, Œufs, Cacahuètes, Sauce nuoc-mâm, Pousses de soja|rsf
Bo bun|p|Vietnamese beef noodle salad|Nouilles de riz, Bœuf, Sauce nuoc-mâm, Cacahuètes, Salade verte, Pousses de soja|rsf
Pho au bœuf|p|Beef pho|Bouillon de bœuf, Nouilles de riz, Bœuf, Sauce nuoc-mâm, Herbes fraîches|rs
Riz cantonais|p|Egg fried rice|Riz, Œufs, Jambon cuit, Haricots verts, Sauce soja|rst
Poulet au caramel|p|Caramel chicken|Poulet, Caramel, Sauce soja, Sauce nuoc-mâm, Riz|rst
Ramen au porc|p|Pork ramen|Nouilles de blé, Porc, Œufs, Sauce soja, Bouillon de volaille, Huile de sésame, Algue nori|r
Assortiment de sushis|p|Sushi selection|Riz vinaigré, Saumon, Thon, Crevettes, Algue nori, Sauce soja, Wasabi, Gingembre mariné|rst
Makis au saumon|p|Salmon maki|Riz vinaigré, Saumon, Algue nori, Fromage frais à tartiner, Sauce soja|rst
Poke bowl au saumon|p|Salmon poke bowl|Riz vinaigré, Saumon, Avocat, Edamame, Graines de sésame, Sauce soja|rsf
Bibimbap|p|Bibimbap|Riz, Bœuf, Œufs, Pousses de soja, Sauce soja, Huile de sésame|rf
Moussaka|p|Moussaka|Agneau, Aubergine, Sauce tomate, Sauce béchamel, Fromage râpé|rt
Souvlaki et tzatziki|p|Souvlaki with tzatziki|Porc, Pain pita, Tzatziki, Tomate|sf
Mafé|p|Peanut beef stew|Bœuf, Beurre de cacahuète, Tomate, Bouillon de bœuf, Riz|rt
Poulet yassa|p|Senegalese lemon chicken|Poulet, Oignon, Citron, Moutarde, Olives, Riz|rt
Thiéboudiène|p|Senegalese fish and rice|Cabillaud, Riz, Tomate, Carotte, Chou, Bouillon de légumes|rt
Colombo de poulet|p|Caribbean chicken curry|Poulet, Curry en poudre, Lait de coco, Pommes de terre, Riz|rtf
Rougail saucisse|p|Réunion sausage stew|Saucisse, Tomate, Oignon, Riz, Lentilles|rtf
Purée maison|p|Mashed potatoes|Pommes de terre, Lait, Beurre|rc
Riz pilaf|p|Pilaf rice|Riz, Oignon, Beurre, Bouillon de volaille|rc
Crème brûlée|d|Crème brûlée|Jaune d’œuf, Crème liquide, Sucre, Vanille|rh
Mousse au chocolat|d|Chocolate mousse|Chocolat noir, Œufs, Beurre, Sucre|rtch
Tarte Tatin|d|Caramelised apple tart|Pâte brisée, Pommes, Beurre, Sucre, Crème fraîche|rb
Tarte au citron meringuée|d|Lemon meringue pie|Pâte sablée, Œufs, Citron, Beurre, Meringue|rbth
Tarte aux pommes|d|Apple tart|Pâte brisée, Pommes, Compote, Sucre|rbtch
Tarte aux fraises|d|Strawberry tart|Pâte sablée, Crème pâtissière, Fraises|rbt
Tarte normande|d|Normandy apple tart|Pâte brisée, Pommes, Crème fraîche, Œufs, Poudre d’amande|rb
Fondant au chocolat|d|Chocolate fondant|Chocolat noir, Beurre, Œufs, Farine de blé, Crème anglaise|rth
Brownie|d|Brownie|Chocolat noir, Beurre, Œufs, Farine de blé, Noix|bsfrt
Cookie aux pépites de chocolat|d|Chocolate chip cookie|Farine de blé, Beurre, Œufs, Chocolat noir|bsf
Profiteroles|d|Profiteroles|Pâte à choux, Glace à la crème, Chocolat noir, Crème liquide|r
Île flottante|d|Floating island|Blanc d’œuf, Crème anglaise, Caramel, Amandes|rc
Riz au lait|d|Rice pudding|Riz, Lait, Sucre, Vanille|rtc
Tiramisu|d|Tiramisu|Mascarpone, Œufs, Biscuits à la cuillère, Café, Marsala, Cacao|rsth
Panna cotta aux fruits rouges|d|Panna cotta with berries|Crème liquide, Gélatine, Sucre, Fruits rouges|rsh
Crème caramel|d|Caramel custard|Lait, Œufs, Caramel|rtc
Clafoutis aux cerises|d|Cherry clafoutis|Farine de blé, Œufs, Lait, Cerises, Beurre|rb
Baba au rhum|d|Rum baba|Pâte à brioche, Rhum, Crème fouettée|rb
Café gourmand|d|Coffee with mini desserts|Café, Crème liquide, Œufs, Chocolat noir, Biscuits spéculoos, Glace à la crème|rh
Crêpe au sucre|d|Sugar pancake|Pâte à crêpes, Beurre, Sucre|rfs
Crêpe pâte à tartiner|d|Chocolate hazelnut pancake|Pâte à crêpes, Pâte à tartiner cacao-noisette|rfs
Gaufre chantilly|d|Waffle with whipped cream|Pâte à gaufres, Crème fouettée, Sucre|fsg
Salade de fruits|d|Fruit salad|Fruits frais, Citron, Sucre|rtch
Fromage blanc au miel|d|Fromage blanc with honey|Fromage blanc, Miel|rch
Cheesecake|d|Cheesecake|Fromage frais à tartiner, Biscuits spéculoos, Beurre, Œufs|rbs
Pavlova aux fruits rouges|d|Berry pavlova|Meringue, Crème fouettée, Fruits rouges|rt
Far breton|d|Breton prune flan|Farine de blé, Œufs, Lait, Pruneaux, Beurre|rb
Coupe dame blanche|d|Vanilla sundae with chocolate sauce|Glace à la crème, Chocolat noir, Crème fouettée, Amandes|gr
Banana split|d|Banana split|Banane, Glace à la crème, Chocolat noir, Crème fouettée, Amandes|gr
Glace vanille|d|Vanilla ice cream|Glace à la crème, Cornet de glace|g
Glace chocolat|d|Chocolate ice cream|Glace à la crème, Chocolat noir, Cornet de glace|g
Glace pistache|d|Pistachio ice cream|Glace à la crème, Pistaches, Cornet de glace|g
Glace noisette|d|Hazelnut ice cream|Glace à la crème, Noisettes, Cornet de glace|g
Glace caramel beurre salé|d|Salted caramel ice cream|Glace à la crème, Caramel au beurre salé, Cornet de glace|g
Glace rhum-raisin|d|Rum and raisin ice cream|Glace à la crème, Raisins secs, Rhum, Cornet de glace|g
Sorbet citron|d|Lemon sorbet|Sorbet, Citron|gr
Sorbet framboise|d|Raspberry sorbet|Sorbet, Framboises|gr
Baguette de tradition|b|Traditional baguette|Farine de blé, Levure de boulanger, Malt ou améliorant de panification|b
Pain de campagne|b|Country loaf|Pain de campagne|b
Pain aux céréales|b|Multigrain bread|Farine de blé, Levure de boulanger, Mélange de graines pour pain|b
Pain aux noix|b|Walnut bread|Farine de blé, Farine de seigle, Levure de boulanger, Noix|b
Fougasse aux olives|b|Olive flatbread|Farine de blé, Levure de boulanger, Olives, Huile d’olive|b
Croissant|b|Croissant|Pâte à viennoiserie, Beurre, Œufs|bh
Pain au chocolat|b|Chocolate pastry|Pâte à viennoiserie, Beurre, Œufs, Chocolat noir|bh
Pain aux raisins|b|Raisin swirl|Pâte à viennoiserie, Crème pâtissière, Raisins secs, Œufs|bh
Chausson aux pommes|b|Apple turnover|Pâte feuilletée, Compote, Œufs|b
Croissant aux amandes|b|Almond croissant|Pâte à viennoiserie, Crème d’amande, Amandes|b
Brioche|b|Brioche|Pâte à brioche|bh
Chouquettes|b|Sugar puffs|Pâte à choux, Sucre|b
Éclair au chocolat|b|Chocolate éclair|Pâte à choux, Crème pâtissière, Chocolat noir, Fondant pâtissier|b
Éclair au café|b|Coffee éclair|Pâte à choux, Crème pâtissière, Café, Fondant pâtissier|b
Religieuse au chocolat|b|Chocolate cream puff|Pâte à choux, Crème pâtissière, Chocolat noir, Beurre|b
Millefeuille|b|Vanilla slice|Pâte feuilletée, Crème pâtissière, Fondant pâtissier|b
Paris-Brest|b|Praline choux ring|Pâte à choux, Crème pâtissière, Praliné, Amandes, Beurre|br
Saint-honoré|b|Caramel cream puff cake|Pâte feuilletée, Pâte à choux, Crème pâtissière, Crème fouettée, Caramel|b
Opéra|b|Coffee and chocolate layer cake|Poudre d’amande, Œufs, Farine de blé, Beurre, Chocolat noir, Café|b
Macarons|b|Macarons|Poudre d’amande, Blanc d’œuf, Beurre, Sucre|bt
Financier|b|Almond cake|Poudre d’amande, Blanc d’œuf, Farine de blé, Beurre|b
Madeleine|b|Madeleine|Farine de blé, Œufs, Beurre, Levure chimique|bh
Cannelé|b|Cannelé|Farine de blé, Œufs, Lait, Beurre, Rhum|b
Flan pâtissier|b|Custard tart|Pâte brisée, Lait, Œufs, Fécule de maïs|b
Galette des rois|b|Epiphany almond cake|Pâte feuilletée, Crème d’amande, Œufs|b
Bûche au chocolat|b|Chocolate yule log|Génoise, Chocolat noir, Crème liquide, Beurre|bt
Forêt-noire|b|Black Forest gateau|Génoise, Chocolat noir, Crème fouettée, Cerises, Kirsch ou calvados|b
Kouign-amann|b|Breton butter cake|Farine de blé, Levure de boulanger, Beurre, Sucre|b
Meringue|b|Meringue|Meringue|b
Sablés au beurre|b|Butter biscuits|Pâte sablée|b
Friand à la viande|b|Sausage roll|Pâte feuilletée, Saucisse, Œufs|b
Salade grecque|e|Greek salad|Tomate, Concombre, Oignon, Feta, Olives, Huile d’olive|rst
Assiette de crudités|e|Raw vegetable platter|Carotte, Concombre, Betterave, Vinaigrette|rtch
Soupe du jour|e|Soup of the day|Légumes de saison, Bouillon de légumes, Crème liquide|rch
Croque-madame|e|Toasted ham and cheese sandwich with egg|Pain de mie, Jambon cuit, Emmental, Sauce béchamel, Œufs|rbsh
Rôti de porc|p|Roast pork|Porc, Fond de veau, Pommes de terre, Moutarde|rtc
Souris d’agneau|p|Lamb shank|Agneau, Fond de veau, Vin rouge, Purée en flocons|r
Joue de bœuf|p|Braised beef cheek|Bœuf, Vin rouge, Fond de veau, Carotte|r
Poisson du jour|p|Fish of the day|Cabillaud, Beurre, Légumes de saison, Riz|rch
Moules frites|p|Mussels and chips|Moules, Vin blanc, Céleri branche, Oignon, Beurre, Frites surgelées|r
Wok de légumes|p|Vegetable stir-fry|Légumes de saison, Nouilles de blé, Sauce soja, Huile de sésame|rsf
Pain perdu|d|French toast|Pâte à brioche, Œufs, Lait, Beurre, Sucre|rhs
Tarte au chocolat|d|Chocolate tart|Pâte sablée, Chocolat noir, Crème liquide, Œufs|rb
Crumble aux pommes|d|Apple crumble|Pommes, Pâte à crumble, Glace à la crème|r
Assiette de fromages|d|Cheese plate|Comté, Fromage de chèvre, Camembert, Pain, Noix|rh
Muffin au chocolat|d|Chocolate muffin|Farine de blé, Œufs, Lait, Beurre, Chocolat noir, Levure chimique|bsh
Cake au citron|d|Lemon loaf cake|Farine de blé, Œufs, Beurre, Citron, Levure chimique|bth
Verre de vin blanc|x|Glass of white wine|Vin blanc|rh
Verre de vin rouge|x|Glass of red wine|Vin rouge|rh
Bière pression|x|Draught beer|Bière|rsfh
Cidre|x|Cider|Cidre|r
Kir|x|White wine with blackcurrant|Vin blanc, Crème de cassis|rh
Chocolat chaud|x|Hot chocolate|Lait, Cacao, Crème fouettée|rsgh
Cappuccino|x|Cappuccino|Café, Lait|rsgh
Milk-shake|x|Milkshake|Lait, Glace à la crème|sfg
Lassi à la mangue|x|Mango lassi|Yaourt, Mangue|rsf
Mai tai|x|Mai tai|Rhum, Sirop d’orgeat, Citron|r
`;
  /* mots de carte courants, quand le plat exact n'est pas connu : mot | ingrédients habituels */
  const BASES = `burger|Pain à burger, Bœuf, Cheddar, Sauce burger
cheese|Pain à burger, Bœuf, Cheddar, Sauce burger
pizza|Pâte à pizza, Sauce tomate, Mozzarella
quiche|Pâte brisée, Œufs, Crème fraîche, Emmental
tarte|Pâte brisée, Œufs
tartelette|Pâte sablée, Œufs
risotto|Riz, Vin blanc, Parmesan, Beurre, Bouillon de légumes
veloute|Bouillon de légumes, Crème liquide
soupe|Bouillon de légumes, Crème liquide
gratin|Crème liquide, Emmental
wok|Sauce soja, Huile de sésame
curry|Curry en poudre, Lait de coco
tajine|Mélange d’épices
couscous|Semoule de blé, Mélange d’épices, Céleri branche
lasagnes|Feuilles de lasagnes, Sauce tomate, Sauce béchamel, Fromage râpé
sandwich|Pain, Beurre
baguette garnie|Pain, Beurre
wrap|Tortilla de blé
panini|Pain, Mozzarella
bagel|Pain bagel, Fromage frais à tartiner
tacos|Tortilla de blé, Frites surgelées, Fromage râpé, Crème liquide
burrito|Tortilla de blé, Riz, Haricots rouges, Cheddar
ramen|Nouilles de blé, Œufs, Sauce soja, Bouillon de volaille
sushi|Riz vinaigré, Algue nori, Sauce soja, Wasabi
sushis|Riz vinaigré, Algue nori, Sauce soja, Wasabi
maki|Riz vinaigré, Algue nori, Sauce soja
california|Riz vinaigré, Algue nori, Graines de sésame, Sauce soja
poke|Riz vinaigré, Edamame, Graines de sésame, Sauce soja
cheesecake|Fromage frais à tartiner, Biscuits spéculoos, Beurre, Œufs
crumble|Pâte à crumble
gateau|Farine de blé, Œufs, Beurre
moelleux|Farine de blé, Œufs, Beurre, Chocolat noir
fondant|Farine de blé, Œufs, Beurre, Chocolat noir
muffin|Farine de blé, Œufs, Lait, Beurre, Levure chimique
cake|Farine de blé, Œufs, Beurre, Levure chimique
cookie|Farine de blé, Beurre, Œufs, Chocolat noir
eclair|Pâte à choux, Crème pâtissière, Fondant pâtissier
buche|Génoise, Crème liquide, Beurre
entremets|Génoise, Crème liquide, Gélatine
mousse|Œufs, Crème liquide
croquettes|Chapelure, Œufs, Lait, Farine de blé
beignets|Pâte à beignets
milkshake|Lait, Glace à la crème
smoothie|Fruits frais, Yaourt
sundae|Glace à la crème, Crème fouettée
parmentier|Pommes de terre, Lait, Beurre, Emmental
bruschetta|Pain, Tomate, Mozzarella
tartine|Pain
`;
  const SECTIONS = { e: ['Entrées', 'Starters'], p: ['Plats', 'Main courses'], d: ['Desserts', 'Desserts'], b: ['Boulangerie et pâtisserie', 'Bakery'], x: ['Boissons', 'Drinks'] };
  /* titres de section reconnus dans une carte collée : [expression, titre français, titre anglais] */
  const TITRES = [[/^(nos |les |la )?(entrees?|hors[- ]d.?oeuvres?|pour commencer|a partager|tapas|aperitif|planches?|starters?)\b/, 'Entrées', 'Starters'], [/^(nos |les )?(salades?)$/, 'Salades', 'Salads'], [/^(nos |les )?(soupes?|potages?)$/, 'Soupes', 'Soups'], [/^(nos |les )?(plats?|suites?|viandes?|grillades?|plats? principa(l|ux)|main courses?)\b/, 'Plats', 'Main courses'], [/^(nos |les )?(poissons?)( et crustaces| et fruits de mer)?$/, 'Poissons', 'Fish'], [/^(nos |les )?(pates|pastas?)( fraiches)?$/, 'Pâtes', 'Pasta'], [/^(nos |les )?pizzas?$/, 'Pizzas', 'Pizzas'], [/^(nos |les )?burgers?$/, 'Burgers', 'Burgers'], [/^(nos |les )?(sandwichs?|sandwiches|paninis?|wraps?)$/, 'Sandwichs', 'Sandwiches'], [/^(nos |les )?(accompagnements?|garnitures?|sides?)$/, 'Accompagnements', 'Sides'], [/^(nos |les )?fromages?$/, 'Fromages', 'Cheese'], [/^(nos |les )?(desserts?|douceurs?|sucres?)\b/, 'Desserts', 'Desserts'], [/^(nos |les )?(glaces?|sorbets?|glaces? et sorbets?|coupes? glacees?|parfums?)$/, 'Glaces et sorbets', 'Ice creams and sorbets'], [/^(nos |les )?(crepes?|galettes?|crepes? et galettes?)$/, 'Crêpes et galettes', 'Pancakes'], [/^(nos |les )?pains?$/, 'Pains', 'Breads'], [/^(nos |les )?viennoiseries?$/, 'Viennoiseries', 'Pastries'], [/^(nos |les )?patisseries?$/, 'Pâtisseries', 'Cakes'], [/^(nos |les )?(boissons?|vins?|cocktails?|bieres?|carte des vins|drinks?)\b/, 'Boissons', 'Drinks'], [/^(menu|menus|formules?)( enfants?| du jour| midi)?$/, 'Menus et formules', 'Set menus'], [/^(sushis?|makis?)$/, 'Sushis', 'Sushi'], [/^petit[- ]dejeuner$/, 'Petit-déjeuner', 'Breakfast'], [/^(traiteur|sale)$/, 'Traiteur', 'Savoury']];
  const METIERS = [
    { v: 'r', label: 'Restaurant, bistrot, brasserie', desc: 'Service à table', exemple: ['Œufs mayonnaise', 'Soupe à l’oignon gratinée', 'Salade de chèvre chaud', 'Escargots de Bourgogne', 'Blanquette de veau', 'Moules marinières', 'Entrecôte sauce au poivre', 'Dos de cabillaud au beurre blanc', 'Risotto aux champignons', 'Crème brûlée', 'Tarte au citron meringuée', 'Mousse au chocolat', 'Verre de vin blanc'] },
    { v: 'b', label: 'Boulangerie, pâtisserie', desc: 'Vente en vitrine', exemple: ['Baguette de tradition', 'Pain aux céréales', 'Pain aux noix', 'Croissant', 'Pain au chocolat', 'Chausson aux pommes', 'Éclair au chocolat', 'Paris-Brest', 'Tarte au citron meringuée', 'Flan pâtissier', 'Quiche lorraine', 'Sandwich poulet crudités'] },
    { v: 's', label: 'Snack, burger, pizza, kebab', desc: 'Sur place et à emporter', exemple: ['Burger classique', 'Cheeseburger', 'Burger végétarien', 'Kebab', 'Tacos au poulet', 'Pizza margherita', 'Pizza reine', 'Nuggets de poulet', 'Frites', 'Tiramisu', 'Cookie aux pépites de chocolat'] },
    { v: 'f', label: 'Food-truck', desc: 'À emporter, marchés, événements', exemple: ['Fish and chips', 'Burger classique', 'Bo bun', 'Falafel en pain pita', 'Poke bowl au saumon', 'Frites', 'Gaufre chantilly', 'Bière pression'] },
    { v: 't', label: 'Traiteur', desc: 'Vitrine, buffets, livraisons', exemple: ['Taboulé', 'Céleri rémoulade', 'Salade piémontaise', 'Gougères', 'Lasagnes à la bolognaise', 'Paella', 'Bœuf bourguignon', 'Gratin dauphinois', 'Macarons', 'Mousse au chocolat'] },
    { v: 'g', label: 'Glacier, salon de thé', desc: 'Glaces, crêpes, gaufres', exemple: ['Glace vanille', 'Glace chocolat', 'Glace pistache', 'Glace caramel beurre salé', 'Glace rhum-raisin', 'Sorbet citron', 'Sorbet framboise', 'Coupe dame blanche', 'Gaufre chantilly', 'Crêpe au sucre', 'Chocolat chaud'] },
    { v: 'c', label: 'Cantine privée, restaurant d’entreprise', desc: 'Restauration collective', exemple: ['Carottes râpées', 'Betteraves vinaigrette', 'Hachis parmentier', 'Pavé de saumon grillé', 'Cordon bleu et légumes', 'Ratatouille', 'Riz pilaf', 'Fromage blanc au miel', 'Tarte aux pommes', 'Salade de fruits'] },
    { v: 'h', label: 'Hôtel, chambres d’hôtes', desc: 'Petit-déjeuner et restaurant', exemple: ['Croissant', 'Pain au chocolat', 'Brioche', 'Omelette aux champignons', 'Croque-monsieur', 'Club sandwich', 'Salade César', 'Pavé de saumon grillé', 'Café gourmand', 'Salade de fruits', 'Chocolat chaud'] }
  ];
  /* partages de matériel : ce qui peut faire passer un allergène d'un plat à l'autre */
  const PARTAGES = [
    { v: 'friteuse', label: 'La même friteuse pour les frites et les produits panés ou les beignets', court: 'Friteuse commune', al: 'GEPCK', mots: /frit|beignet|tempura|nugget|pané|panee|croustillant|nem|accra|samoussa|falafel/i, ing: ['Frites surgelées', 'Falafels', 'Nuggets de poulet', 'Pâte à beignets', 'Pâte à tempura'], conseil: 'Une friteuse ou un panier réservé aux frites, avec son huile à part.' },
    { v: 'farine', label: 'De la farine de blé travaillée dans la même pièce (pizza, pâtisserie, pain)', court: 'Farine dans l’air', al: 'G', tous: true, conseil: 'Préparer les plats sans gluten avant de sortir la farine, plan de travail lavé.' },
    { v: 'grill', label: 'Une même plancha, un même grill ou un même four pour tout', court: 'Plancha ou grill commun', al: 'PCKG', mots: /grill|plancha|rôti|roti|steak|burger|entrecôte|brochette|souvlaki|panini/i, ing: [], conseil: 'Nettoyer la plaque à fond ou cuire dans une poêle propre, avec une matière grasse neuve.' },
    { v: 'eau', label: 'La même eau de cuisson pour les pâtes et les légumes', court: 'Eau de cuisson commune', al: 'G', ing: ['Gnocchis', 'Riz', 'Haricots verts', 'Nouilles de riz'], conseil: 'Casserole et eau neuves pour une commande allergie.' },
    { v: 'cuillere', label: 'La même cuillère ou pince pour plusieurs bacs (glaces, buffet, salades)', court: 'Ustensile de service commun', al: 'NALE', mots: /glace|sorbet|coupe|buffet/i, ing: ['Glace à la crème', 'Sorbet'], conseil: 'Un ustensile par bac, bac neuf ouvert pour un client allergique.' },
    { v: 'toaster', label: 'Un seul grille-pain, un seul couteau à pain ou une seule planche', court: 'Grille-pain et planche communs', al: 'GR', ing: ['Pain', 'Pain de mie', 'Pain à burger', 'Pain bagel', 'Pain pita'], conseil: 'Planche et couteau propres, pain spécial réchauffé au four dans du papier.' }
  ];

  /* ---------- lecture des tableaux ---------- */
  const norm = s => String(s || '').toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, '\'').replace(/[^a-z0-9' -]/g, ' ').replace(/\s+/g, ' ').trim();
  const codes = s => { const out = {}; (s || '').split(/\s+/).filter(Boolean).forEach(x => { const [k, d] = x.split('='); out[ORDER.indexOf(k)] = d || ''; }); return out; };
  const ingredients = []; const byName = new Map(); let grp = '';
  ING.trim().split('\n').forEach(l => { if (l[0] === '#') { grp = l.slice(1); return; } const [nom, c, v, syn, note] = l.split('|'); const o = { nom, groupe: grp, c: codes(c), v: codes(v), syn: (syn || '').split(',').filter(Boolean).map(norm), note: note || '' }; o.cle = norm(nom); ingredients.push(o); byName.set(nom, o); });
  const names = [...byName.keys()].sort((a, b) => b.length - a.length);
  const splitIng = s => { const out = []; let r = s; while (r) { const hit = names.find(n => r.startsWith(n) && (r.length === n.length || r.slice(n.length, n.length + 2) === ', ')); if (!hit) { const i = r.indexOf(', '); out.push(i < 0 ? r : r.slice(0, i)); r = i < 0 ? '' : r.slice(i + 2); } else { out.push(hit); r = r.slice(hit.length + 2); } } return out; };
  const plats = PLATS.trim().split('\n').map(l => { const [nom, sec, en, ing, met] = l.split('|'); return { nom, sec, en, ing: splitIng(ing), met, cle: norm(nom) }; });
  const platByName = new Map(plats.map(p => [p.cle, p]));
  const bases = BASES.trim().split('\n').map(l => { const [mot, ing] = l.split('|'); return { cle: norm(mot), ing: splitIng(ing) }; });
  root.DATA = { ORDER, bases, ALLERGENS, CEREALS, NUTS, SECTIONS, TITRES, METIERS, PARTAGES, ingredients, plats, norm, ing: n => byName.get(n), plat: n => platByName.get(norm(n)) };
  if (typeof module !== 'undefined') module.exports = root.DATA;
})(typeof window !== 'undefined' ? window : globalThis);
