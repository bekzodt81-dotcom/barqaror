/* 10 кун, ҳар куни 3 воқеа. Қатор: улар гапи|таржима|сизнинг гапингиз|таржима|нотўғри1|нотўғри2 */
const s = (pl, who, uz, m, x) => ({ pl, who, uz, m, x: x.trim().split('\n').map(l => l.trim().split('|')) });
export const WHO = { Officer: ['Паспорт назоратчиси', '#3f5d7d'], Grace: ['Уй бекаси', '#7a5a86'], Seller: ['Сотувчи', '#4e7a5a'], Emma: ['Кафедаги бариста', '#b0562f'], Tom: ['Китоб дўкони мудири', '#3d6b75'], Priya: ['Қўшнингиз', '#a83f62'], Customer: ['Харидор', '#6b6240'], Driver: ['Ҳайдовчи', '#a32323'], Oliver: ['Ҳамкасбингиз', '#2f6f5e'], Pharmacist: ['Дорихоначи', '#33808a'], Waiter: ['Официант', '#5a4a3c'], Woman: ['Йўловчи аёл', '#87543f'], Clerk: ['Почта ходими', '#a8482a'], Receptionist: ['Қабулхона ходими', '#4a6796'] };
export const DAYS = [
  ['Келиш', [
    s('Аэропорт', 'Officer', 'Самолёт қўнди. Паспорт назоратидасиз.', 0, `Good morning. Passport, please.|Хайрли тонг. Паспортингиз, илтимос.|Good morning. Here you are.|Хайрли тонг. Мана, марҳамат.|Good night. Goodbye.|I am a passport.
      What is your name?|Исмингиз нима?|My name is Bekhzod.|Менинг исмим Бекзод.|I am fine, thanks.|It is in London.
      Where are you from?|Қаердансиз?|I am from Uzbekistan.|Мен Ўзбекистонданман.|I am going home.|I am twenty.
      Why are you here?|Нега келдингиз?|I am here to work.|Мен ишлаш учун келдим.|I like tea.|Yes, please.
      Welcome to London!|Лондонга хуш келибсиз!|Thank you very much.|Катта раҳмат.|No, thank you.|See you yesterday.`),
    s('Янги уй', 'Grace', 'Ижарага олган хонангиз. Уй бекаси эшикни очди.', 0, `Hello! Nice to meet you.|Салом! Танишганимдан хурсандман.|Nice to meet you too.|Мен ҳам танишганимдан хурсандман.|I meet you no.|You are nice room.
      This is your room.|Бу сизнинг хонангиз.|It is very nice.|Жуда чиройли экан.|It is very late.|He is my brother.
      Do you need anything?|Бирор нарса керакми?|Where is the bathroom?|Ҳаммом қаерда?|I need London.|What time is he?
      It is on the left. Here is your key.|Чап томонда. Мана калитингиз.|Thank you, Grace.|Раҳмат, Грейс.|Turn right, Grace.|I am on the left.`),
    s('Дўкон', 'Seller', 'Кечқурун. Уйда ҳеч нарса йўқ, бурчакдаги дўконга чиқдингиз.', -4, `Hi there. Can I help you?|Салом. Ёрдам берайми?|I need some milk and bread.|Менга сут ва нон керак.|I am milk and bread.|You can help Tom.
      Milk is over there.|Сут ҳув анави ерда.|Thanks. How much is it?|Раҳмат. Қанча туради?|Thanks. How old is it?|Where is my name?
      Four pounds, please.|Тўрт фунт, илтимос.|Can I pay by card?|Карта билан тўласам бўладими?|Can I pay by bus?|I am four pounds.
      Of course. Do you need a bag?|Албатта. Пакет керакми?|No, thank you.|Йўқ, раҳмат.|No, I am not a bag.|Yes, I do bread.`)]],
  ['Биринчи иш куни', [
    s('Кафе', 'Emma', 'Уй ёнидаги кичик кафе. Навбатингиз келди.', -3, `Morning! What would you like?|Хайрли тонг! Нима хоҳлайсиз?|A tea, please.|Битта чой, илтимос.|I would like you.|It is morning tea.
      With milk?|Сут биланми?|Yes, a little milk.|Ҳа, озгина сут.|Yes, a little table.|No, I am milk.
      Anything else?|Яна бирор нарса?|No, that is all.|Йўқ, ҳаммаси шу.|No, that is wall.|Else is good.
      What is your name?|Исмингиз нима?|I am Bekhzod. And you?|Мен Бекзодман. Сиз-чи?|I have Bekhzod.|You are a name.`),
    s('Китоб дўкони', 'Tom', 'Биринчи иш кунингиз. Мудир сизни кутяпти.', 45, `You must be Bekhzod!|Сиз Бекзод бўлсангиз керак!|Yes, I am. Good morning.|Ҳа, ўша менман. Хайрли тонг.|Yes, I have. Good night.|No, he must.
      Are you ready to start?|Бошлашга тайёрмисиз?|Yes, I am ready.|Ҳа, тайёрман.|Yes, I am red.|Start is Monday.
      Put these books on the shelf, please.|Бу китобларни жавонга қўйинг, илтимос.|This shelf here?|Мана бу жавонгами?|This book is my house?|I put on a coat.
      Yes. Do you understand?|Ҳа. Тушундингизми?|Can you say that again, please?|Яна бир марта айта оласизми, илтимос?|Can you eat that again?|I stand under it.`),
    s('Йўлак', 'Priya', 'Уйга қайтдингиз. Қўшни эшик очилди.', 0, `Oh, hello! Are you new here?|О, салом! Бу ерда янгимисиз?|Yes, I live next door.|Ҳа, мен қўшни хонада яшайман.|Yes, I am the door.|No, I live tomorrow.
      I am Priya. What do you do?|Мен Прияман. Нима иш қиласиз?|I work in a bookshop.|Мен китоб дўконида ишлайман.|I do my hair.|I am fine, thanks.
      That sounds great! Do you like it?|Ажойиб-ку! Сизга ёқадими?|Yes, I like it a lot.|Ҳа, менга жуда ёқади.|Yes, it likes me.|I like lot book is.
      See you soon!|Тез орада кўришгунча!|See you. Good night!|Кўришгунча. Хайрли тун!|See me. Good morning!|I saw you soon.`)]],
  ['Харидорлар', [
    s('Кафе', 'Emma', 'Эмма сизни таниди.', -4, `Hi, Bekhzod! The usual?|Салом, Бекзод! Одатдагиданми?|Yes, tea with milk, please.|Ҳа, сутли чой, илтимос.|Yes, the usual is me.|No, I usually Tuesday.
      How are you today?|Бугун қалайсиз?|I am a bit tired.|Бироз чарчаганман.|I am a bit tyre.|I am Tuesday.
      Would you like something to eat?|Бирор нарса ейсизми?|What do you have?|Нималар бор?|What do you hate?|I eat you.
      We have fresh cakes.|Янги пирожнийларимиз бор.|I will have this one.|Мен мана бунисини оламан.|I will be this one.|This one has me.`),
    s('Китоб дўкони', 'Customer', 'Сизга биринчи марта харидор мурожаат қилди.', 45, `Excuse me, do you work here?|Кечирасиз, шу ерда ишлайсизми?|Yes. How can I help you?|Ҳа. Қандай ёрдам берай?|Yes. How old are you?|No. I am working you.
      I am looking for a book about history.|Тарих ҳақида китоб қидиряпман.|It is on the second floor.|У иккинчи қаватда.|It is in the second week.|I look at your book.
      Is it open now?|Ҳозир очиқми?|Yes, we close at six.|Ҳа, соат олтида ёпиламиз.|Yes, we close the six.|Open is a door.
      Can you show me?|Кўрсата оласизми?|Of course. Follow me, please.|Албатта. Ортимдан юринг, илтимос.|Of course. Swallow me.|I show you no.`),
    s('Автобус бекати', 'Driver', 'Уйга қизил автобусда қайтасиз.', -2, `Hello. Where are you going?|Салом. Қаерга борасиз?|Does this bus go to the station?|Бу автобус вокзалга борадими?|Is this bus a station?|I go bus yesterday.
      Yes, it does.|Ҳа, боради.|How long does it take?|Қанча вақт кетади?|How long is your hair?|How many does it cook?
      About ten minutes.|Ўн дақиқача.|Can you tell me when to get off?|Қачон тушишимни айта оласизми?|Can you take off me?|When do you get up?
      No problem.|Муаммо йўқ.|Thanks a lot.|Катта раҳмат.|Problem is a lot.|Yes, I problem.`)]],
  ['Уйга қўнғироқ', [
    s('Кафе', 'Emma', 'Бугун очсиз.', -7, `Good morning! Hungry?|Хайрли тонг! Қорнингиз очми?|Yes, I am very hungry.|Ҳа, жуда очман.|Yes, I am very angry.|Yes, I am Hungary.
      The breakfast is seven pounds.|Нонушта етти фунт.|Is there any pork in it?|Унда чўчқа гўшти борми?|Is there any park in it?|Is it a breakfast table?
      No, just eggs, beans and toast.|Йўқ, фақат тухум, ловия ва қовурилган нон.|Great, I will take it.|Зўр, оламан.|Great, I will talk it.|I am eggs and beans.
      Eat here or take away?|Шу ерда ейсизми ёки олиб кетасизми?|I will eat here.|Шу ерда ейман.|I will hear eat.|Take me away.`),
    s('Китоб дўкони', 'Oliver', 'Ҳамкасбингиз билан танишасиз.', 45, `Hey, I am Oliver. What time is it?|Салом, мен Оливерман. Соат неча?|It is half past twelve.|Ўн икки ярим.|It is twelve years.|It is a half cake.
      Time for lunch! Are you coming?|Тушлик вақти! Борасизми?|Yes, give me five minutes.|Ҳа, менга беш дақиқа беринг.|Yes, give me five euros.|I came last year.
      Do you have a family?|Оилангиз борми?|Yes, I have a son.|Ҳа, ўғлим бор.|Yes, I have a sun.|No, I am family.
      Do you miss them?|Соғиняпсизми?|Yes, I miss them every day.|Ҳа, ҳар куни соғинаман.|Yes, I missed the bus.|They miss is me.`),
    s('Ошхона', 'Grace', 'Грейс чой дамлади ва оилангиз ҳақида сўради.', 0, `Did you call home today?|Бугун уйга қўнғироқ қилдингизми?|Yes, I called my parents.|Ҳа, ота-онамга қўнғироқ қилдим.|Yes, I am a phone.|Yes, I cold my parents.
      How are they?|Улар қалай?|They are fine, thank you.|Улар яхши, раҳмат.|They are in the fridge.|He is fine, thank you.
      What do they do?|Улар нима иш қилишади?|My father is a teacher.|Отам ўқитувчи.|My father is a tea cup.|They do my father.
      How lovely. More tea?|Қандай яхши. Яна чойми?|Yes, please. It is delicious.|Ҳа, илтимос. Жуда мазали.|Yes, please. It is dangerous.|No, I am more.`)]],
  ['Ёмғир', [
    s('Кафе', 'Emma', 'Ташқарида ёмғир. Инглизлар об-ҳаводан гап очади.', -3, `Terrible weather today!|Бугун ҳаво жуда ёмон!|Yes, it is raining again.|Ҳа, яна ёмғир ёғяпти.|Yes, it is training again.|Yes, I am raining.
      Is it cold in your country?|Юртингизда совуқми?|In winter it is cold.|Қишда совуқ бўлади.|In winter I am a cold.|In window it is cold.
      And in summer?|Ёзда-чи?|In summer it is very hot.|Ёзда жуда иссиқ.|In summer it is very hat.|Summer is a season ticket.
      Lucky you! Take an umbrella.|Омадлисиз! Соябон олинг.|Good idea. Have a nice day!|Яхши фикр. Кунингиз яхши ўтсин!|Good idea. Have a nice dog!|I am lucky umbrella.`),
    s('Касса', 'Customer', 'Том сизни кассага қўйди.', 45, `I would like to buy these, please.|Мана буларни олмоқчиман.|That is fifteen pounds fifty.|Ўн беш фунту эллик пенс бўлади.|That is fifty people.|I would buy you.
      Here is twenty.|Мана йигирма.|Here is your change.|Мана қайтимингиз.|Here is your chance.|Here I am changing.
      Can I have a receipt?|Чек берасизми?|Sure, here you go.|Албатта, мана.|Sure, here you are going.|Yes, I have a recipe.
      Can I return it later?|Кейин қайтариб берсам бўладими?|Yes, within thirty days.|Ҳа, ўттиз кун ичида.|Yes, with thirty dogs.|Later is a return.`),
    s('Дорихона', 'Pharmacist', 'Ёмғирда қолиб, бошингиз оғриб қолди.', -5, `Hello. What is the problem?|Салом. Нима безовта қиляпти?|I have a headache.|Бошим оғрияпти.|I have a head.|I am a headache.
      Do you have a temperature?|Иситмангиз борми?|No, I do not think so.|Йўқ, менимча йўқ.|No, I do not sink so.|Yes, it is Tuesday.
      Are you allergic to anything?|Бирор нарсага аллергиянгиз борми?|No, nothing.|Йўқ, ҳеч нарсага.|No, everything.|Yes, I am anything.
      Read the label and rest.|Йўриқномасини ўқинг ва дам олинг.|Thank you for your help.|Ёрдамингиз учун раҳмат.|Thank you for your hat.|I rest the label.`)]],
  ['Дам олиш', [
    s('Бозор', 'Seller', 'Шанба. Очиқ бозорга бордингиз.', -5, `Fresh apples! Two pounds a kilo!|Янги олма! Килоси икки фунт!|Can I have one kilo, please?|Бир кило берасизми?|Can I be one kilo?|I am a fresh apple.
      Red or green?|Қизилими, яшилими?|Red ones, please.|Қизилини, илтимос.|Read ones, please.|Green is my friend.
      Anything else, my friend?|Яна нима, дўстим?|How much are the oranges?|Апельсин қанчадан?|How many are the orange?|How old are the oranges?
      Three pounds. Very sweet!|Уч фунт. Жуда ширин!|That is too expensive.|Бу жуда қиммат.|That is two expensive.|That is too elephant.`),
    s('Музей', 'Receptionist', 'Лондонда кўп катта музейларга кириш бепул.', 0, `Welcome to the museum.|Музейга хуш келибсиз.|How much is a ticket?|Чипта қанча?|How much is a chicken?|Where am I ticket?
      It is free!|Бепул!|Really? That is wonderful.|Ростданми? Ажойиб-ку.|Really? That is Wednesday.|I am free tomorrow.
      Do you want a map?|Харита керакми?|Yes, please. Where do I start?|Ҳа, илтимос. Қаердан бошлай?|Yes, please. Where do I sleep?|No, I am a map.
      Go straight and turn left.|Тўғри юриб, чапга бурилинг.|Can I take photos?|Расмга олсам бўладими?|Can I take you home?|Can I photo left?`),
    s('Ресторан', 'Waiter', 'Ўзингизни кечки овқат билан сийлайсиз.', -14, `Good evening. A table for one?|Хайрли кеч. Бир кишиликми?|Yes, by the window, please.|Ҳа, дераза ёнидан, илтимос.|Yes, buy the window, please.|No, I am a table.
      Are you ready to order?|Буюртма беришга тайёрмисиз?|I would like the fish, please.|Менга балиқ, илтимос.|I would like the finish.|I am the fish, please.
      And to drink?|Ичишга-чи?|Just water, please.|Фақат сув, илтимос.|Just winter, please.|I drink the menu.
      How was your meal?|Овқат қандай эди?|It was great. The bill, please.|Зўр эди. Ҳисобни келтиринг, илтимос.|It was great. The bell, please.|I was a great meal.`)]],
  ['Адашдим', [
    s('Кафе', 'Priya', 'Якшанба. Прия сизни кафеда кўриб қолди.', -3, `Hi! Are you free today?|Салом! Бугун бўшмисиз?|Yes, I am. Why?|Ҳа, бўшман. Нима эди?|Yes, I am three. Why?|No, I am a day.
      Let us go to the park.|Юринг, паркка борамиз.|Sounds good. When?|Яхши фикр. Қачон?|Sounds food. When?|Go is a park.
      At two o'clock?|Соат иккида?|Where shall we meet?|Қаерда учрашамиз?|Where shall we meat?|What shall we clock?
      At the station.|Метро ёнида.|OK, see you there.|Бўлди, ўша ерда кўришамиз.|OK, see you chair.|I am the station.`),
    s('Кўча', 'Woman', 'Телефон ўчди. Йўлдан адашдингиз.', 0, `Are you all right?|Ҳаммаси жойидами?|Excuse me, I am lost.|Кечирасиз, адашиб қолдим.|Excuse me, I am last.|Yes, I am right hand.
      Where do you want to go?|Қаерга бормоқчисиз?|How do I get to the park?|Паркка қандай борсам бўлади?|How do I get the pork?|I want go you.
      Turn right at the traffic lights.|Светофордан ўнгга бурилинг.|Is it far from here?|Бу ердан узоқми?|Is it fat from here?|Is it traffic right?
      No, five minutes on foot.|Йўқ, пиёда беш дақиқа.|You are very kind. Thank you.|Жуда меҳрибонсиз. Раҳмат.|You are very kid. Thank you.|I have five foot.`),
    s('Ошхона', 'Priya', 'Кечқурун бирга овқат пиширяпсиз.', -6, `Can you cook?|Овқат пиширишни биласизми?|Yes, I can cook plov.|Ҳа, палов пишира оламан.|Yes, I can cook you.|Yes, I am a cook book.
      What is plov?|Палов нима?|It is rice with meat and carrots.|Бу гўшт ва сабзили гуруч.|It is ice with meat and carrots.|It is mice with carrots.
      Can I help you?|Ёрдам берайми?|Yes, cut the onions, please.|Ҳа, пиёзни тўғранг, илтимос.|Yes, cat the onions, please.|Yes, call the onions.
      Wow, this is so good!|Вой, жуда мазали экан!|I am glad you like it.|Сизга ёққанидан хурсандман.|I am glass you like it.|I am sad you like it.`)]],
  ['Кечикиш', [
    s('Телефон', 'Tom', 'Автобус келмаяпти. Томга қўнғироқ қилдингиз.', 0, `Hello, Tom speaking.|Алло, Том эшитади.|Hi Tom, I am running late.|Салом Том, кечикяпман.|Hi Tom, I am running a race.|Hi Tom, I late you.
      What happened?|Нима бўлди?|The bus did not come.|Автобус келмади.|The boss did not come.|I did not bus.
      When will you be here?|Қачон етиб келасиз?|In about twenty minutes.|Йигирма дақиқалардан кейин.|In about twenty months.|I will be a minute.
      All right. Do not worry.|Майли. Хавотир олманг.|I am really sorry.|Чин дилдан узр.|I am really story.|You are really sorry.`),
    s('Китоб дўкони', 'Customer', 'Харидор тушкун: китоб йўқ.', 45, `Do you have this book?|Мана бу китоб борми?|Let me check.|Қараб кўрай.|Let me cheek.|Let me cheese.
      Take your time.|Шошилманг.|I am afraid it is sold out.|Афсуски, тугаб қолибди.|I am afraid of books.|I am sold out.
      Oh no. I need it for my daughter.|Эҳ. Қизимга керак эди.|I can order it for you.|Сизга буюртма қилиб бераман.|I can order you for it.|I can water it for you.
      How long will it take?|Қанча кутаман?|It will be here on Friday.|Жума куни шу ерда бўлади.|It will be here on fire.|It will take you Friday.`),
    s('Почта', 'Clerk', 'Уйингизга совға юборяпсиз.', -12, `Next, please!|Навбатдаги, марҳамат!|I want to send this parcel.|Бу посилкани юбормоқчиман.|I want to sand this parcel.|I am next parcel.
      Where to?|Қаерга?|To Uzbekistan, please.|Ўзбекистонга, илтимос.|Two Uzbekistan, please.|From tomorrow, please.
      What is inside?|Ичида нима бор?|Some books and a toy.|Китоблар ва ўйинчоқ.|Some cooks and a boy.|I am inside.
      Please fill in this form.|Мана шу варақани тўлдиринг.|Can I borrow a pen?|Ручкангизни бериб турасизми?|Can I borrow a pan?|Can I fill a pen?`)]],
  ['Режалар', [
    s('Телефон', 'Receptionist', 'Врачга ёзиляпсиз.', 0, `Good morning, City Clinic.|Хайрли тонг, Сити клиникаси.|I would like to see a doctor.|Врач қабулига ёзилмоқчиман.|I would like to be a doctor.|I see a clinic doctor.
      Is it urgent?|Шошилинчми?|No, but I have a sore throat.|Йўқ, лекин томоғим оғрияпти.|No, but I have a sore coat.|Yes, it is agent.
      Is Thursday at ten OK?|Пайшанба соат ўн бўладими?|Can I come in the afternoon?|Тушдан кейин келсам бўладими?|Can I come in the after?|Can Thursday come at me?
      Yes, at three. Your name, please?|Ҳа, соат учда. Исмингиз?|Bekhzod. Let me spell it.|Бекзод. Ҳарфлаб айтай.|Bekhzod. Let me smell it.|Three is my name.`),
    s('Тушлик', 'Oliver', 'Оливер режаларингизни сўраяпти.', 45, `What are you doing on Saturday?|Шанба куни нима қиласиз?|I am going to visit Oxford.|Оксфордга бормоқчиман.|I am going to wizard Oxford.|I did Saturday.
      How will you get there?|Қандай борасиз?|By train. It is faster.|Поездда. Тезроқ.|By rain. It is faster.|I get by there.
      Can I join you?|Сизга қўшилсам бўладими?|Sure, that would be fun.|Албатта, қизиқ бўлади.|Sure, that would be run.|Join is a train.
      I will buy the tickets.|Чипталарни мен оламан.|Great. I will bring some food.|Зўр. Мен овқат олиб келаман.|Great. I will bring some foot.|I will be a ticket.`),
    s('Кийим дўкони', 'Seller', 'Иссиқ пальто керак.', -35, `Are you looking for anything special?|Бирор нарса қидиряпсизми?|I need a warm coat.|Менга иссиқ пальто керак.|I need a warm goat.|I am looking special.
      What size are you?|Размерингиз қанча?|Medium, I think.|Менимча, М.|Medium, I sink.|I am a size.
      Try this one on.|Мана бунисини кийиб кўринг.|It is too small. Do you have a bigger one?|Кичик экан. Каттароғи борми?|It is too smile. Do you have a bag?|I am too small one.
      Here. It suits you!|Мана. Сизга ярашди!|I will take it.|Мен оламан.|I will make it.|It will take me.`)]],
  ['Дўстлар', [
    s('Кафе', 'Emma', 'Ўн кун ўтди. Эмма ҳикоянгизни сўраяпти.', -3, `You have been here ten days now!|Келганингизга ўн кун бўлди!|Yes, time flies.|Ҳа, вақт учиб кетяпти.|Yes, time is flies.|Yes, I fly ten times.
      What did you do before?|Олдин нима иш қилгансиз?|I worked in an office.|Идорада ишлаганман.|I walked in an orange.|I work tomorrow in office.
      Is London different?|Лондон бошқачами?|Yes, it is bigger and louder.|Ҳа, каттароқ ва шовқинлироқ.|Yes, it is biggest loud.|Yes, it is a ladder.
      Your English is much better!|Инглизчангиз анча яхшиланди!|Thanks. I practise every day.|Раҳмат. Ҳар куни машқ қиламан.|Thanks. I practise every dog.|English is better me.`),
    s('Китоб дўкони', 'Tom', 'Том сизни хонасига чақирди.', 60, `Please sit down.|Ўтиринг, илтимос.|Is everything all right?|Ҳаммаси жойидами?|Is everything a night?|I sit up down.
      Yes! You are doing a great job.|Ҳа! Ишни зўр уддалаяпсиз.|Thank you. I enjoy working here.|Раҳмат. Бу ерда ишлаш менга ёқади.|Thank you. I enjoy walking hair.|I am a great job.
      Would you like more hours?|Кўпроқ соат ишлашни хоҳлайсизми?|Can I think about it?|Ўйлаб кўрсам бўладими?|Can I drink about it?|I like more ours.
      Of course. Tell me tomorrow.|Албатта. Эртага айтарсиз.|I will let you know.|Сизга хабар бераман.|I will let you no.|Tomorrow tells me.`),
    s('Грейс уйи', 'Priya', 'Кутилмаган кеч: ҳамма сиз учун йиғилибди.', 0, `Surprise!|Сюрприз!|Oh! I do not know what to say.|Вой! Нима дейишни билмайман.|Oh! I do not know who to eat.|Yes, I surprise.
      Are you happy here?|Бу ерда бахтлимисиз?|Yes, I have good friends.|Ҳа, яхши дўстларим бор.|Yes, I have good fridge.|Yes, I happy have.
      What is your plan for next year?|Келаси йилга режангиз қандай?|I want to speak English well.|Инглизча яхши гапиришни истайман.|I want to break English well.|Next year is my plan yesterday.
      You will. We believe in you!|Уддалайсиз. Сизга ишонамиз!|Thank you all for everything.|Ҳаммангизга ҳамма нарса учун раҳмат.|Thank you wall for everything.|I believe in cake.`)]],
];
