import json, os
from collections import Counter
E=[
("Pizza is a famous dish that comes from Italy.","Tacos are a classic food of Mexico.","Paella is a traditional dish from Portugal.","Paella comes from Valencia, Spain."),
("Sushi is a Japanese dish built around vinegared rice.","Kimchi is a Korean dish of fermented vegetables.","Haggis is the national dish of Wales.","Haggis is the national dish of Scotland."),
("Champagne is a sparkling wine from France.","Tequila is made from the agave plant.","Sake is brewed by fermenting potatoes.","Sake is brewed from rice."),
("Chocolate is made from cacao beans.","Parmesan is a famous hard cheese from Italy.","Maple syrup is made from the sap of pine trees.","Maple syrup is made from maple tree sap."),
("Spanish is the main language of Mexico.","Portuguese is the official language of Brazil.","The official language of Iran is Arabic.","Iran's official language is Persian, also called Farsi."),
("Mandarin Chinese has more native speakers than English.","Hindi is written in the Devanagari script.","Russian is written in the Greek alphabet.","Russian is written in the Cyrillic alphabet."),
("Oktoberfest is a huge beer festival held in Munich.","Diwali is the Hindu festival of lights.","Holi, the festival of colors, is celebrated mainly in Japan.","Holi is celebrated mainly in India and Nepal."),
("Children in China traditionally receive red envelopes with money at Lunar New Year.","Mardi Gras is famously celebrated in New Orleans.","US Thanksgiving is celebrated in July.","US Thanksgiving falls in November."),
("The Day of the Dead is a Mexican holiday honoring ancestors.","Carnival in Rio de Janeiro features large samba parades.","Bastille Day is the national day of Spain.","Bastille Day, 14 July, is the national day of France."),
("Hinduism began in India.","Buddhism is based on the teachings of Siddhartha Gautama.","The holy city of Mecca is in Egypt.","Mecca is in Saudi Arabia."),
("Christmas celebrates the birth of Jesus in Christian tradition.","Ramadan is a month of daytime fasting for Muslims.","The Torah is the holy book of Islam.","The Torah is Jewish scripture; Islam's holy book is the Quran."),
("Hanukkah is celebrated for eight nights.","Vatican City is the home of the Pope.","Shinto is a native religion of China.","Shinto is the native religion of Japan."),
("The Mona Lisa was painted by Leonardo da Vinci.","Vincent van Gogh painted The Starry Night.","The Scream was painted by Claude Monet.","Edvard Munch painted The Scream."),
("Pablo Picasso was born in Spain.","Michelangelo painted the ceiling of the Sistine Chapel.","Frida Kahlo was a famous painter from Argentina.","Frida Kahlo was Mexican."),
("The Louvre museum is in Paris.","The Statue of Liberty was a gift from France to the USA.","The Taj Mahal is in Pakistan.","The Taj Mahal is in Agra, India."),
("Beethoven kept composing after he went deaf.","Mozart was born in Salzburg.","Johann Sebastian Bach was an Italian composer.","Bach was German."),
("Reggae music began in Jamaica.","The tango developed around Buenos Aires, Argentina.","Flamenco music and dance come from Italy.","Flamenco comes from Andalusia, in Spain."),
("Bagpipes are strongly associated with Scotland.","The sitar is a traditional instrument of India.","The didgeridoo is a traditional instrument of Peru.","The didgeridoo comes from Aboriginal Australians."),
("K-pop comes from South Korea.","Samba is a music and dance style tied to Brazil.","Bollywood is the Hindi film industry based in Beijing.","Bollywood is based in Mumbai, India."),
("A kimono is a traditional Japanese garment.","A sari is a traditional garment worn in India.","A dirndl is a traditional dress from Greece.","The dirndl is traditional in Bavaria and Austria."),
("In Japan, people usually take off their shoes before entering a home.","Many Hindus consider cows sacred.","In Japan, leaving a big tip in restaurants is customary.","Tipping is not customary in Japanese restaurants."),
("Bowing is a common greeting in Japan.","Namaste is a greeting used in India and Nepal.","The Maori hongi greeting is a handshake and a kiss on the cheek.","The hongi is pressing noses together."),
("The croissant is a French pastry.","The baguette is a classic French bread.","Gouda cheese comes from Switzerland.","Gouda comes from the Netherlands."),
("Poutine is a dish from Canada.","Pierogi are traditional dumplings from Poland.","Goulash is the national dish of Finland.","Goulash is a Hungarian dish."),
("Hummus is made mainly from chickpeas.","Tofu is made from soybeans.","Guacamole is made mainly from tomatoes.","Guacamole is made mainly from avocados."),
("The San Fermin festival in Pamplona features the running of the bulls.","Songkran is the Thai New Year, known for water fights.","La Tomatina, the tomato fight, takes place in Italy.","La Tomatina takes place in Bunol, Spain."),
("Hogmanay is the Scottish New Year celebration.","Venice's carnival is famous for its masks.","The Notting Hill Carnival is held in Sydney.","The Notting Hill Carnival is held in London."),
("Yoga began in ancient India.","Bonsai is the Japanese art of growing miniature trees.","Ikebana, the art of flower arranging, comes from Brazil.","Ikebana is a Japanese art."),
("A sauna is a Finnish tradition, and the word is Finnish.","The smorgasbord is a Swedish buffet tradition.","Fondue is a traditional dish of Denmark.","Fondue is a traditional Swiss dish."),
("Latin is the ancestor of Spanish, French and Italian.","Swahili is widely spoken in East Africa.","Esperanto was invented in the 1600s.","Esperanto was created in 1887 by L. L. Zamenhof."),
("Korean is written in the Hangul alphabet.","Japanese writing uses kanji characters.","Hebrew is written from left to right.","Hebrew is written from right to left."),
("Pad thai is a stir-fried noodle dish from Thailand.","Ramen is a noodle soup popular in Japan.","Pho is a noodle soup from Korea.","Pho is a noodle soup from Vietnam."),
("Gelato is an Italian frozen dessert.","Baklava is a pastry layered with nuts and syrup.","Churros are a traditional snack from Russia.","Churros are a fried dough snack associated with Spain."),
("Belgium is famous for its waffles.","Feta is a famous cheese from Greece.","Feta is traditionally made from camel milk.","Feta is traditionally made from sheep's milk, sometimes mixed with goat's."),
("Wine is made from grapes.","Cider is made from apples.","Beer is mainly brewed from grapes.","Beer is mainly brewed from grain, usually barley."),
("St Patrick's Day is celebrated in Ireland.","Valentine's Day is on 14 February.","St Patrick's Day falls on 17 April.","St Patrick's Day falls on 17 March."),
("Eid al-Fitr marks the end of Ramadan.","Passover recalls the Israelites' exodus from Egypt.","Easter celebrates the birth of Jesus.","Easter celebrates the resurrection of Jesus; Christmas marks his birth."),
("Hindus honor Ganesha, a god with an elephant head.","Many Hindus consider the Ganges river sacred.","The Pope lives in Spain.","The Pope lives in Vatican City."),
("A violin has four strings.","A standard piano has 88 keys.","A standard guitar has eight strings.","A standard guitar has six strings."),
("The Terracotta Army was buried with Qin Shi Huang, China's first emperor.","The Great Wave off Kanagawa is by Hokusai.","Rodin's The Thinker is a painting on canvas.","The Thinker is a bronze sculpture."),
]
M=[
("Vegemite is an Australian spread made from yeast extract.","Marmite is a yeast-extract spread from Britain.","Nutella was invented in France.","Nutella was invented in Italy."),
("Saffron comes from the crocus flower.","Vanilla comes from an orchid.","Cinnamon is made from a root.","Cinnamon is made from the inner bark of a tree."),
("Injera is a sourdough flatbread central to Ethiopian cuisine.","Jollof rice is a popular dish in West Africa.","Couscous is a traditional staple of Chile.","Couscous is a traditional staple of North Africa."),
("Peking duck is a famous dish from Beijing.","Dim sum is closely tied to Cantonese cuisine.","Bibimbap is a Japanese rice dish.","Bibimbap is a Korean rice dish."),
("Gazpacho is a cold tomato soup from Spain.","Borscht is a beet soup common in Ukraine and Eastern Europe.","Tom yum is a traditional soup from Indonesia.","Tom yum is a traditional soup from Thailand."),
("Yerba mate is a popular drink in Argentina and Uruguay.","Chanoyu is the Japanese tea ceremony.","Yerba mate is brewed from coffee plant leaves.","Yerba mate is brewed from leaves of a holly, Ilex paraguariensis."),
("Lassi is a yogurt drink from India.","Ayran is a salted yogurt drink from Turkey.","Kefir originated in Scandinavia.","Kefir originated in the Caucasus."),
("Grappa is an Italian spirit made from grape pomace.","Vodka is strongly associated with Russia and Poland.","Ouzo is a Greek spirit flavored with cinnamon.","Ouzo is a Greek spirit flavored with aniseed."),
("Guinness stout is brewed in Dublin at St James's Gate.","Pilsner beer is named after the Czech city of Plzen.","Scotch whisky must be aged at least one year.","Scotch whisky must be aged at least three years."),
("Basque is a language isolate unrelated to its neighbors.","Icelandic is very close to Old Norse.","Hungarian is a Slavic language.","Hungarian is Uralic, distantly related to Finnish."),
("Papua New Guinea has over 800 languages.","Hawaiian has 13 letters in its alphabet.","Hawaiian has 26 letters in its alphabet.","The Hawaiian alphabet has 13 letters."),
("The word tsunami comes from Japanese.","The word robot comes from the Czech word robota.","The word kindergarten comes from Dutch.","Kindergarten comes from German."),
("Belgium has three official languages: Dutch, French and German.","Canada's federal government is officially bilingual in English and French.","Switzerland has only two national languages.","Switzerland has four national languages."),
("Sequoyah created the Cherokee syllabary.","Mandarin is a tonal language with four main tones.","Sequoyah created the Cherokee syllabary in the 1920s.","Sequoyah created it in the 1820s."),
("Obon is a Japanese festival honoring ancestors' spirits.","On Setsubun in Japan, people throw roasted beans.","Hanami is the Japanese custom of viewing autumn leaves.","Hanami is viewing cherry blossoms."),
("Up Helly Aa is a fire festival held in Shetland.","Inti Raymi is an Inca sun festival in Cusco, Peru.","France's Fete de la Musique takes place on 21 December.","The Fete de la Musique takes place on 21 June."),
("Sinterklaas is celebrated in the Netherlands around 5 December.","Many Japanese families eat fried chicken at Christmas.","Icelandic folklore has seven Yule Lads.","Icelandic folklore has thirteen Yule Lads."),
("Nowruz is the Persian New Year, at the spring equinox.","Rosh Hashanah is the Jewish New Year.","Tet is the Vietnamese New Year.","Nowruz is celebrated at the spring equinox, not winter solstice."),
("Hajj is a pilgrimage to Mecca.","Muslims pray facing toward Mecca.","Islam has seven pillars.","Islam has five pillars."),
("The Buddha attained enlightenment at Bodh Gaya, India.","Zen is the Japanese name for Chan Buddhism from China.","Siddhartha Gautama was born in Japan.","Siddhartha Gautama was born in Lumbini, in present-day Nepal."),
("The Golden Temple is in Amritsar.","Sikhism was founded by Guru Nanak.","The Golden Temple is in Delhi.","The Golden Temple is in Amritsar, Punjab."),
("Shinto shrines are marked by torii gates.","Angkor Wat was originally built as a Hindu temple.","Angkor Wat is in Thailand.","Angkor Wat is in Cambodia."),
("The Last Supper by Leonardo is painted on a wall in Milan.","Rembrandt was a Dutch painter.","Salvador Dali was a surrealist from Portugal.","Dali was from Catalonia, Spain."),
("Vermeer painted Girl with a Pearl Earring.","Klimt used gold leaf in The Kiss.","Gustav Klimt was a Swiss painter.","Klimt was Austrian."),
("Delftware is blue-and-white pottery from the Netherlands.","Matryoshka are Russian nesting dolls.","Murano glass is made near Prague.","Murano glass is made in Venice."),
("The kora is a West African harp-lute.","Mariachi music comes from Mexico.","Gamelan is a traditional orchestra from Thailand.","Gamelan comes from Indonesia, notably Java and Bali."),
("Yodeling is a tradition in the Alps.","Tuva is known for throat singing.","Fado is a traditional music style of Greece.","Fado is from Portugal."),
("La Scala opera house is in Milan.","Stradivari violins were made in Cremona.","The Blue Danube waltz was composed by Mozart.","Johann Strauss II composed The Blue Danube."),
("Noh theatre uses masks.","Peking opera is a Chinese art form.","Kabuki traditionally has an all-female cast.","Kabuki traditionally has an all-male cast."),
("In Bulgaria, nodding the head can mean no.","In Japan, standing chopsticks upright in rice recalls funeral rites and is rude.","In Thailand, patting a child's head is polite.","In Thailand, the head is sacred and touching it is rude."),
("In Russia, bringing an odd number of flowers is customary.","Sumo wrestlers throw salt into the ring to purify it.","In Germany, avoiding eye contact when clinking glasses is polite.","In Germany, eye contact is expected when clinking glasses."),
("Camembert comes from Normandy.","Gruyere is a Swiss cheese.","Roquefort is made from cow's milk.","Roquefort is made from sheep's milk."),
("The pavlova dessert is named after ballerina Anna Pavlova.","Tiramisu means pick me up in Italian.","Sachertorte is a famous cake from Switzerland.","Sachertorte is from Vienna, Austria."),
("Potatoes were first domesticated in the Andes.","Tomatoes are native to the Americas.","Chili peppers were first grown in India.","Chili peppers originated in the Americas."),
("The Aztecs drank chocolate.","Tea was first cultivated in China.","Coffee is native to Colombia.","Coffee is native to Ethiopia."),
]
H=[
("Surstromming is Swedish fermented herring.","Casu marzu is a Sardinian cheese with live insect larvae.","Hakarl is Icelandic fermented tuna.","Hakarl is made from fermented Greenland shark."),
("Worcestershire sauce contains anchovies.","Fortune cookies are not a traditional Chinese food.","Caesar salad was named after Julius Caesar.","Caesar salad is named after chef Caesar Cardini, in Tijuana."),
("The kiwi fruit was once called the Chinese gooseberry.","Bubble tea comes from Taiwan.","Hawaiian pizza was invented in Honolulu.","Hawaiian pizza was invented in Ontario, Canada, in the 1960s."),
("Baijiu is a Chinese spirit typically distilled from sorghum.","Georgian winemakers use clay qvevri vessels buried underground.","Georgian qvevri are oak barrels stored above ground.","Qvevri are clay jars buried in the ground."),
("Lambic beer is made with spontaneous fermentation in Belgium.","Pulque is a Mexican drink fermented from agave sap.","Kvass is a Slavic drink fermented from rice.","Kvass is traditionally fermented from rye bread."),
("Xhosa uses click consonants.","Tok Pisin is an official language of Papua New Guinea.","Swahili uses click consonants.","Swahili has no click consonants."),
("Finnish uses one pronoun, han, for both he and she.","Hungarians traditionally put the family name first.","Turkish has three grammatical genders.","Turkish has no grammatical gender."),
("Armenian has its own alphabet, made by Mesrop Mashtots.","Albanian forms its own branch of the Indo-European family.","Georgian is written in the Cyrillic alphabet.","Georgian has its own script, Mkhedruli."),
("Hangul's consonant shapes imitate the speech organs.","Hangul was published in 1446.","Hangul was invented by Chinese scholars in the 1700s.","Hangul was created under King Sejong in the 1440s."),
("Finland hosts the Wife Carrying World Championships.","Thailand's Loy Krathong floats decorated baskets on rivers.","The Cooper's Hill cheese rolling takes place in Scotland.","Cooper's Hill is in Gloucestershire, England."),
("Mongolia's Naadam festival has wrestling, horse racing and archery.","Kyoto's Gion Matsuri takes place in July.","Kyoto's Gion Matsuri takes place in December.","Gion Matsuri is held in July."),
("The Dragon Boat Festival commemorates the poet Qu Yuan.","Qingming is a Chinese tomb-sweeping festival.","The Dragon Boat Festival is marked by eating mooncakes.","Mooncakes are for Mid-Autumn; Dragon Boat has zongzi."),
("Parsis in India are Zoroastrian.","Fire is a sacred symbol in Zoroastrianism.","The Zoroastrian holy text is the Vedas.","The Zoroastrian holy text is the Avesta."),
("Jainism stresses ahimsa, or nonviolence.","Some Jain monks sweep the path to avoid stepping on insects.","Jainism was founded by Guru Nanak.","Guru Nanak founded Sikhism, not Jainism."),
("Rumi was a 13th-century Persian poet.","The Mevlevi order is known for whirling dervishes.","The Mevlevi order originated in Morocco.","The Mevlevi order originated in Konya, now in Turkey."),
("The Rastafari movement began in Jamaica in the 1930s.","Rastafari revere Ethiopian emperor Haile Selassie.","Rastafari began in Haiti.","Rastafari began in Jamaica."),
("Kintsugi repairs broken pottery with gold lacquer.","Rangoli is a floor art made at Indian festivals.","Tibetan sand mandalas are preserved for centuries.","Tibetan sand mandalas are swept away after completion."),
("The Lascaux cave paintings are in France.","Chauvet cave in France contains very old paintings.","The Altamira cave paintings are in Italy.","The Altamira cave paintings are in Spain."),
("The Bayeux Tapestry depicts the Norman conquest of England.","The Bayeux Tapestry is about 70 meters long.","The Bayeux Tapestry is a woven tapestry.","The Bayeux Tapestry is an embroidered cloth."),
("Gregorian chant is named after Pope Gregory I.","The theremin was invented by the Russian Leon Theremin.","The theremin is played by pressing keys.","The theremin is played without touching it."),
("A raga is a melodic framework in Indian classical music.","Hindustani classical music is mainly from northern India.","Carnatic classical music is mainly from northern India.","Carnatic music is mainly from southern India."),
("The ukulele arrived in Hawaii with Portuguese immigrants in 1879.","The ukulele descends from a Portuguese instrument, the machete.","The ukulele was brought to Hawaii by Spanish sailors in the 1700s.","Portuguese immigrants brought it in 1879."),
("In China, giving a clock as a gift is taboo.","In Japan, slurping noodles is acceptable.","In Ethiopia, the gursha, feeding someone by hand, is an insult.","The gursha is a gesture of friendship."),
("The haka is a traditional Maori performance.","Ka Mate was composed by Te Rauparaha.","The haka is performed only by women.","The haka is performed by men and women."),
("The Welsh name for Wales is Cymru.","Irish is the first official language of Ireland.","Welsh is a Germanic language.","Welsh is a Celtic language."),
]
assert len(E)==40 and len(M)==35 and len(H)==25
out=[]
k=0
for d,L in (("easy",E),("medium",M),("hard",H)):
    for a,b,f,n in L:
        pos=k%3
        k+=1
        t=[a,b]
        t.insert(pos,f)
        out.append({"d":d,"s":t,"lie":pos,"n":n})
p=r"C:\Users\mohartle\.kiro\crew\workspace\fact-game\pools\pool-03.json"
os.makedirs(os.path.dirname(p),exist_ok=True)
json.dump(out,open(p,"w",encoding="utf-8"),indent=0,ensure_ascii=False)
r=json.load(open(p,encoding="utf-8"))
print(len(r),Counter(x["d"] for x in r),Counter(x["lie"] for x in r))
for x in r:
    assert len(x["s"])==3 and x["lie"] in (0,1,2)
    for s in x["s"]:
        if len(s.split())>20: print("long",s)
    if len(x["n"].split())>15: print("longn",x["n"])
