/* Поиск по меню и Seven Гид. Один движок на русский и казахский: опечатки, латиница, чужая раскладка, слитно/раздельно,
   синонимы и сленг, казахские слова (и без казахских букв), цена «до 2000», вопросы не про еду (бронь, адрес, оплата).
   Грузится только когда гость открыл поиск. STFind.make(docs).find(q) — движок, STFind.menu(q) — меню на главной. */
!function(W){
var D=W.document,KZ=D&&D.documentElement.lang==="kk";
/* ---------- буквы ---------- */
var FOLD={"ё":"е","й":"и","ә":"а","і":"и","ї":"и","ң":"н","ғ":"г","ү":"у","ұ":"у","қ":"к","ө":"о","һ":"х","ъ":"","ь":"","э":"е","щ":"ш","ы":"и"};
function norm(s){
  s=String(s||"").toLowerCase().replace(/[m\u043c]\s*[&\u0438n]?\s*[m\u043c]\s*[`'’´]?\s*[s\u0441]?(?![a-zа-я])/g," mms ").replace(/(\d)[.,](\d)/g,"$1$2");
  return s.replace(/[ёйәіїңғүұқөһъьэщы]/g,function(c){return FOLD[c]}).replace(/[`'’´]/g,"").replace(/([a-zа-я])\1+/g,"$1")
}
function words(s){return norm(s).replace(/(\d)([a-zа-я])/g,"$1 $2").replace(/([a-zа-я])(\d)/g,"$1 $2").match(/[a-z]+|[а-я]+|\d+/g)||[]}
var LAT=[[/sch|sh/g,"ш"],[/tch|ch/g,"ч"],[/zh/g,"ж"],[/kh/g,"х"],[/ph/g,"ф"],[/th/g,"т"],[/ts|tz/g,"ц"],[/ck/g,"к"],[/qu/g,"кв"],[/oo|ou/g,"у"],[/ee|ea/g,"и"],[/ya|ja/g,"я"],[/yu|ju/g,"ю"],[/yo|jo|ye/g,"е"],[/c(?=[eiy])/g,"ц"],[/x/g,"кс"]],
 L1={a:"а",b:"б",c:"к",d:"д",e:"е",f:"ф",g:"г",h:"х",i:"и",j:"ж",k:"к",l:"л",m:"м",n:"н",o:"о",p:"п",q:"к",r:"р",s:"с",t:"т",u:"у",v:"в",w:"в",y:"и",z:"з"};
function lat(w){LAT.forEach(function(p){w=w.replace(p[0],p[1])});return w.replace(/[a-z]/g,function(c){return L1[c]})}
/* звучание: гласные и парные согласные схлопываем — «фелодельфея» и «филадельфия» звучат почти одинаково */
var PH={"о":"а","я":"а","е":"и","ю":"у","б":"п","в":"ф","г":"к","д":"т","ж":"ш","з":"с","ц":"с","ч":"ш"};
function phon(w){if(/^[a-z]/.test(w))w=lat(w);return w.replace(/тс|дс|тц/g,"с").replace(/[оаяеюбвгджзцч]/g,function(c){return PH[c]||c}).replace(/(.)\1+/g,"$1")}
function stem(w){
  if(w.length<4||/^[a-z\d]/.test(w))return w;
  var a=w.replace(/(иями|ями|ами|ого|его|ому|ему|ими|ои|еи|ии|ая|яя|ое|ее|ие|ую|юю|ом|ем|ям|ам|ах|ях|ов|ев|а|я|о|е|и|у|ю)$/,"");
  if(a.length<3)a=w;
  var b=w.replace(/(пен|бен|мен|ка|ке|га|ге|ти|ди|ни|дан|ден|тан|тен)$/,"").replace(/(лар|лер|дар|дер|тар|тер)(и|им|ин)?$/,"");
  return b.length>=4&&b.length<a.length?b:a
}
/* раскладка: «gbwwf» → «пицца», «сщсф» → «coca» */
var EN="`qwertyuiop[]asdfghjkl;'zxcvbnm,.",RU="ёйцукенгшщзхъфывапролджэячсмитьбю";
function swap(s){return String(s).toLowerCase().replace(/./g,function(c){var i=EN.indexOf(c);if(i>=0)return RU[i];i=RU.indexOf(c);return i>=0?EN[i]:c})}
/* расстояние с перестановкой соседних букв, с ранним выходом */
function dist(a,b,mx){
  var n=a.length,m=b.length;if(Math.abs(n-m)>mx)return 9;
  var p2,p=[],c,i,j;for(j=0;j<=m;j++)p[j]=j;
  for(i=1;i<=n;i++){c=[i];var lo=i;
    for(j=1;j<=m;j++){var k=a[i-1]===b[j-1]?0:1,v=Math.min(p[j]+1,c[j-1]+1,p[j-1]+k);
      if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])v=Math.min(v,p2[j-2]+1);
      c[j]=v;if(v<lo)lo=v}
    if(lo>mx)return 9;p2=p;p=c}
  return p[m]
}
/* сколько ошибок прощаем: до 3 букв — ни одной, 4–5 — одну, 6–8 — две, дальше — три */
function close(a,b,pen){var n=Math.min(a.length,b.length),m=n<4?0:n<7?1:n<11?2:3,d=dist(a,b,m);return d<=m?d+pen:9}
/* ---------- движок ---------- */
var NUM=Object.assign(Object.create(null),{"один":"1","два":"2","три":"3","четире":"4","пят":"5","сем":"7"});
/* docs: [{f:[[вес,текст],…]}], syn: [[слова гостя],[что искать],похожее?], stop: {слово:1} */
function make(docs,syn,stop){
  var V=Object.create(null),L=[],SY=Object.create(null);stop=stop||{};
  function add(w,d,k){var o=V[w];if(!o){o=V[w]={w:w,s:stem(w),p:phon(w),d:{},m:0};L.push(o)}if(!(o.d[d]>=k))o.d[d]=k;if(k>o.m)o.m=k}
  docs.forEach(function(x,d){x.f.forEach(function(f){var l=words(f[1]),i;
    for(i=0;i<l.length;i++){add(l[i],d,f[0]===1&&!i?1.05:f[0]);
      if(/^[a-z]/.test(l[i])&&l[i].length>2)add(norm(lat(l[i])),d,f[0]);
      if(f[0]>=.9&&i&&l[i].length>1&&l[i-1].length>1&&!/\d/.test(l[i]+l[i-1]))add(l[i-1]+l[i],d,f[0]*.96)}})});
  var SL=[];(syn||[]).forEach(function(g,i){words(g[0]).forEach(function(w){if(!SY[w]){SY[w]=[];SL.push({w:w,s:stem(w),p:phon(w)})}SY[w].push(i)})});
  function put(r,o,k){for(var d in o.d){var v=o.d[d]*k;if(!(r[d]>=v))r[d]=v}}
  function near(t,ts,x,syno){ /* насколько слово гостя — это слово x (точно, начало, форма слова) */
    if(x.w===t)return 1;
    if(t.length<(syno?4:2))return 0;
    if(x.w.indexOf(t)===0)return t.length>2?.93:.85;
    if(ts.length>2&&x.s===ts)return .92;
    if(ts.length>3&&x.w.indexOf(ts)===0)return .86;
    if(x.s.length>4&&ts.indexOf(x.s)===0&&ts.length-x.s.length<5)return .82;
    if(!syno&&t.length>4&&x.w.indexOf(t)>0)return .8;
    return 0
  }
  function direct(t,r,k){var ts=stem(t),hit=0;L.forEach(function(o){var q=near(t,ts,o);q&&(hit=1,put(r,o,q*(k||1)))});return hit}
  function syns(w,r,k,st){SY[w].forEach(function(i){var g=syn[i],c={};
    words(g[1]).forEach(function(t,j){direct(t,c,.95-Math.min(j,5)*.01)});
    for(var d in c){var v=c[d]*k;if(!(r[d]>=v))r[d]=v}
    if(g[2]){st.alt=1}else st.real=1})}
  function look(t,tier){
    var r={},st={},hit=0,ts=stem(t);
    if(/^\d/.test(t)){if(V[t])put(r,V[t],1),hit=1;return hit&&{r:r}}
    if(tier===0){
      hit=direct(t,r);hit&&(st.real=1);
      SL.forEach(function(x){var q=near(t,ts,x,1);if(q){hit=1;syns(x.w,r,q,st)}});
      if(/^[a-z]/.test(t)){var c=norm(lat(t)),z=look(c,0);if(z){hit=1;for(var d in z.r)if(!(r[d]>=z.r[d]))r[d]=z.r[d];z.alt||(st.real=1)}}
    }else if(tier===1){
      var p=phon(t),ps=phon(ts);if(p.length<3)return 0;
      L.forEach(function(o){var q=o.p===p?.9:phon(o.s)===ps&&ps.length>2?.86:p.length>3&&o.p.indexOf(p)===0?.84:0;q&&(hit=1,put(r,o,q))});
      SL.forEach(function(x){if(x.p===p||p.length>4&&x.p.indexOf(p)===0||ps.length>3&&phon(x.s)===ps)hit=1,syns(x.w,r,.86,st)});
    }else{
      if(t.length<4)return 0;
      var P=phon(t),T=/^[a-z]/.test(t)?norm(lat(t)):t,Ts=stem(T),best=9,C=[];
      var go=function(o,sy){
        if(o.w.length<3||/^\d/.test(o.w))return;
        var d=Math.min(close(T,o.w,0),close(P,o.p,.3),Ts.length>4?close(Ts,o.s,.1):9);
        if(o.w.length>T.length)d=Math.min(d,close(T,o.w.slice(0,T.length),.5));
        if(d>8)return;
        if(o.p[0]!==P[0]){if(d>=1.3)return;d+=.5}
        if(Math.min(o.w.length,T.length)<5&&d>=1.5)return;
        if(!sy&&o.m<.6)d+=.35;
        if(d<best)best=d;C.push([d,o,sy])};
      L.forEach(function(o){go(o)});SL.forEach(function(x){go(x,1)});
      C.forEach(function(c){if(c[0]<=best+.15){hit=1;var k=.8-.1*c[0];c[2]?syns(c[1].w,r,k,st):put(r,c[1],k)}});
    }
    return hit&&{r:r,alt:st.alt&&!st.real}
  }
  function word(t,max){ /* слово целиком, потом — слитно написанное */
    for(var i=0;i<=max;i++){var x=look(t,i);if(x){x.tier=i;return x}
      if(i===max-1&&i>0||max===0){var s=split(t);if(s)return s}}
    return null}
  function split(t){if(t.length<6)return null;
    for(var i=3;i<=t.length-3;i++){var a=t.slice(0,i),b=t.slice(i);
      if((V[a]||SY[a])&&(V[b]||SY[b])){var x=look(a,0),y=look(b,0),r={},n=0;if(!x||!y)continue;for(var d in x.r)if(y.r[d]){r[d]=(x.r[d]+y.r[d])/2;n++}if(n)return{r:r,tier:1}}}
    return null}
  function run(T,max){
    var R=T.map(function(t){return word(t,max)}),ok=R.filter(Boolean),S={},n=ok.length;
    ok.forEach(function(x){for(var d in x.r){var s=S[d]||(S[d]={n:0,s:0,lo:1});s.n++;s.s+=x.r[d];s.lo=Math.min(s.lo,x.r[d])}});
    var top=0,l=[];for(var d in S)top=Math.max(top,S[d].n);
    for(d in S)if(S[d].n===top)l.push({i:+d,s:S[d].s/top,lo:S[d].lo});
    return{l:l,full:n===T.length&&top===n,miss:T.filter(function(t,i){return!R[i]}),top:top,tier:ok.reduce(function(a,x){return Math.max(a,x.tier)},0),alt:ok.some(function(x){return x.alt})}
  }
  function toks(s){return words(s).map(function(w){return NUM[w]||w}).filter(function(w){return!stop[w]})}
  function find(q){
    var T=toks(q),out,a,b;if(!T.length)return{l:[],full:false,miss:[],t:T,tier:0};
    var sw=!/[a-z]/i.test(q)||!/[а-я]/i.test(q)?toks(swap(q)):[];
    for(var i=0;i<3;i++){
      a=run(T,i);a.t=T;
      if(a.full)return a;
      if(i<2&&sw.length){b=run(sw,0);if(b.full&&!(a.top&&i>0&&a.miss.length===0)){b.t=sw;b.sw=1;return b}}
      if(T.length>1&&i===0){var tj=T.join(""),j=V[tj]||SY[tj]?run([tj],0):{};if(j.full){j.t=T;return j}}
      out=a}
    if(!out.l.length&&sw.length){b=run(sw,2);if(b.l.length){b.t=sw;b.sw=1;return b}}
    return out
  }
  return{find:find,words:toks}
}
/* ---------- словарь гостей ---------- */
/* слова гостя = что искать в меню; «~» — такого у нас нет, показываем ближайшее */
var SYN=`курица куриный куриная куриные куриное курочка курятина цыпленок птица чикен chicken тауық тауықпен тауыкты=куриц курин чикен наггетсы
говядина говяжий говяжья говяжье телятина beef=говядин говяж телятин
мясо мясной мясное мясная мяса фарш ет етті еті етпен meat=мясо мяс говядин говяж телятин баранин фарш
баранина бараний баран барашек ягненок қой қозы lamb=баранин
рыба рыбный рыбное рыбу балық балықты fish=лосось семга угорь сяке унаги уха
лосось лососевый семга семужка красная албырт salmon сяке форель=лосось семга сяке
креветка креветки креветками креветочный эби асшаян shrimp=креветка эби
морепродукты морской теңіз seafood=креветка эби краб кани
краб крабовый крабик кани crab=краб кани
угорь унаги угрем жыланбалық=угорь угрем унаги
сыр сырный сырное сыром чиз ірімшік ірімшікпен cheese=сыр моцарелла гауда пармезан чизбургер хачапури
гриб грибы грибной грибочки шампиньоны саңырауқұлақ mushroom=грибы грибами шампиньоны
картошка картофель картошечка картоп картопты фритюр fries фришка=фри картофель картошка деревенски
дольки айдахо=деревенски
суши суси роллы роллдар ролды роллдарды роллчик ролы ролики rolls sushi япония японский японское жапон=ролл
шаурма шаверма шавуха шаурмичка донер донар донерка дюрум лаваш кебаб=донер
лапша кеспе вок wok лапшичка=лапша удон рамен лагман
паста макароны макарошки спагетти лазанья италия итальянское итальянская=паста фарфалле фетучини карбонара
итальянская=пицца
пельмени пельмешки пелмен тұшпара вареники=пельмени пельмень
суп супчик первое бульон сорпа сорпалар көже горячее soup=суп
шурпа шорпо шурпо сорпа=шорпа
завтрак завтраки завтрака утром утренний таңғы breakfast=завтрак завтраки
обед обеденный обедик түскі ланч lunch бизнесланч комплексный=ланч
ужин вторые второе горячее кешкі негізгі=основные
бургер бургеры бургерлер гамбургер burger котлета=бургер
сэндвич сендвич сандвич бутер бутерброд клаб sandwich тост=сэндвич
крылья крылышки крыло крылышек қанат қанаттар wings kfc кфс=крылышки
таяқша таяқшалары=палочки
снеки закуска закуски перекус=палочки наггетсы чебупели крылышки фри
нагетсы нагетс nuggets=наггетсы
хлеб хлебушек булочка лепешка нан=чиабатта
соус соусы тұздық sauce дип=соус горчица
десерт десерты сладкое сладенькое сладости сладкого тәтті тәттілер dessert=сырники bounty mms сгущённым коктейль
торт тортик торты чизкейк пирожное мороженое эклер тирамису круассан cake=~сырники bounty mms коктейль
блин блины блинчики блинчик құймақ панкейк панкейки оладьи pancake=блины
каша овсянка ботқа хлопья=~завтрак сырники
яичница яйцо яйца яичный глазунья омлет омлетик скрембл жұмыртқа=яйцо яйца омлет шакшука
кофе кофеек кофейку coffee=кофе
эспрессо экспрессо еспресо espresso=эспрессо
капучино капучинка капуч капучинно cappuccino=капучино
чай чаек чайник чайку шай tea=чай
вода водичка су минералка минеральная негазированная газированная бонаква аква water=aqua
напиток напитки попить пить выпить сусын сусындар ішетін drink=напитки лимонады
газировка газировки газводы кола колу колы кока спрайт фанта cola=coca fanta sprite
пепси pepsi севенап миринда=~coca fanta sprite
сок соки соков шырын шырыны juice=сок piko
холодный холодное освежающее лед ледяной суық=айс лимонады мохито
айсти фьюз фьюзти липтон=fuse
какао горячий=~мокко шоколадный
милкшейк молочный шейк=коктейль
клубника клубничный клубничная клубничное құлпынай strawberry=клубника клубничный
малина малиновый таңқурай=малиновый малиной
яблоко яблочный алма apple=яблоко
апельсин апельсиновый orange=апельсин апельсиновый
груша грушевый алмұрт=грушевый
облепиха облепиховый шырғанақ=облепиховый
имбирь имбирный зімбір ginger=имбирный имбирь
мята мятный жалбыз=мятой мохито
ягода ягоды ягодный жидек=ягодный ягоды малиновый клубничный клубника
шоколад шоколадный шоколадка=шоколадный bounty mms мокко
цезарь caesar=цезарь
поке poke=боул
сникерс твикс нутелла=~bounty mms
мед медовый бал=мед медом
молоко молочное сүт=молоко молоком молоке латте капучино
сгущенка сгуха=сгущённым
дети детям ребенок ребенку детский детское малыш сын дочка балалар балаларға бала kids=детское детский kids наггетсы
двоих вдвоем троих компания компанию семья семейный друзья друзьями большой тойымды екі=сет комбо
сет сеты сетик набор наборы ассорти сеттер=сет
комбо combo=комбо
острый острое острая остренькое поострее ащы spicy=спайси чили халапенью томям пряном
жареный жареные жаренный жаренные темпура темпурный қуырылған=жаренный жареные темпура
горячие теплые теплый запеченный запеченные печеный жылы пісірілген=запеченный теплый темпура
новинка новинки новое сезонное сезонные жаңа маусымдық=сезонное
мусс овощи овощной овощное көкөніс=салат баклажан огурец
салат салаты салатик греческий оливье салаттар salad=салат цезарь ачичук
лук пияз=лук луком
томат томаты помидор помидоры помидорка қызанақ=помидоры помидорами томат
огурец огурцы огурчик қияр=огурец огурцом огурцы
чеснок сарымсақ=чесноком чесночный
свекла свекольный винегрет қызылша=свекольный
чечевица чечевичный жасымық=чечевичный
рис рисовый күріш rice=рис
плов палау гречка=~рис
шашлык шашлычок стейк ребра ребрышки қабырға люля казан=~медальоны тайски оджахури говядин
бешбармак бешпармак бесбармак беш казы қазы=~куырдак манты шорпа
казахский казахская национальное қазақ қазақша=куырдак казахский шорпа манты
куырдак кырдак курдак қуырдақ=куырдак
узбекский узбекская ташкент=ачичук манты ташкентский шорпа
грузинский грузинская=хачапури оджахури
корейский корейская рамен рамён рамэн доширак ramen=рамен
тайский тайская тай=тайски ям
хотдог сосиска сосиски корндог самса чебурек пирожок=~донер сэндвич чебупели
тако буррито шаурмен=~донер
том томям=ям
халапеньо=халапенью
барбекю=bbq
бери бэрри блэк блек=black
мини маленький=kids
хит популярное лучшее топ танымал=хит
горчица қыша=горчица
`.trim().split("\n").map(function(s){var p=s.split("="),a=p[1][0]==="~";return[p[0],p[1].replace("~",""),a]});
var STOP=Object.create(null);words("с со и или в во на по к за от из о об у а же ли бы мне мы вы вас нам нас я есть хочу хочется можно нужен нужна нужно надо дайте дай заказать закажу купить покажи найти ищу где какой какая какие какое что чтото чего нибудь пожалуйста плиз здравствуйте привет салем сәлем добрый день меню блюдо блюда еда еду покушать поесть кушать вкусный вкусное вкусная вкусно порция порции штук шт г гр мл л литр см сантиметров тг тенге теңге бар ма ме керек маған бір мен және жоқ па пе бар тағам тамақ тамақтар ас соусом собой сколько стоит цена баға бағасы самый самая самое сегодня сейчас срочно быстро быстрый отдельно один одну одна пару пара қосылған косылган the a with and for please food menu").forEach(function(w){STOP[w]=1});
/* ---------- меню ---------- */
/* чего нет в названии, но гость так ищет */
var CATK={"Японская кухня":"ролл роллы","Сеты":"ролл роллы сет","Напитки":"напитки напиток","Лимонады":"лимонад холодный","Смузи и мохито":"холодный","Безалкогольные коктейли":"молочный коктейль"},
 NAMEK=[[/^(Black Berry|Нанатаби|Филадельфия Гурме|Сливочная Филадельфия)$/,"ролл роллы"],[/^(Филадельфия Гурме|Сливочная Филадельфия)$/,"лосось"],[/^Фокс/,"рис"],[/^Фокс Эби/,"креветка"],[/Bon Aqua/,"вода aqua"],[/Piko/,"сок"],[/Fuse Tea/,"холодный чай"],[/^Фри$/,"картофель"],[/^По деревенски/,"картофель"]];
function price(i){if(i.price)return i.price;var m=[];String(i.mods||"").split("|").forEach(function(x){var n=parseInt(x.split(":")[1]);n&&m.push(n)});return m.length?Math.min.apply(0,m):0}
function kkOf(s){var K=W.KK;return K&&s&&K[s]&&K[s]!==s?K[s]:""}
function clean(c){return String(c).replace(/[^\wа-яёА-ЯЁ\s.,-]/g,"").trim()}
function build(M){
  var A=[],U={};
  Object.keys(M).forEach(function(c){var cn=c.replace(/\s+с 1 ноября$/,"");(M[c]||[]).forEach(function(i){
    var k=(CATK[clean(cn)]||"");NAMEK.forEach(function(n){n[0].test(i.name)&&(k+=" "+n[1])});
    if(/хит/i.test(i.badge||""))k+=" хит";
    A.push({i:i,c:cn,f:[[1,i.name],[1,kkOf(i.name)],[1,i.synonyms||""],[.95,String(i.mods||"").replace(/:\d+/g," ")],[.9,k],[.8,cn+" "+kkOf(cn)],[.45,(i.desc||"")+" "+kkOf(i.desc)]]})})});
  return{A:A,E:make(A,SYN,STOP)}
}
var MEAT=/мяс|говя|говяж|теля|барани|куриц|курин|чикен|chicken|фарш|ветчин|колбас|салями|пепперони|сосис|бекон|лосос|с[её]мг|краб|кани|креветк|эби|угор|угр|унаги|сяке|рыб|уха|масаго|шорпа|бульон|том ям|фокс|карбонара|кон карне|чебупел|наггетс|крыл|пельмен|манты|лагман|zupi|zari|kids|рамен|удон|суп|лапша/i,
 FOOD=/^(Сезонное|Завтраки|Японская|Блины|Салаты|Основные|Пицца|Гарниры)/;
/* вопросы не про еду */
var GO=[
 ["Забронировать столик","Үстел брондау","booking/","бронь брони бронировать забронировать бронирование столик стол столики место места брондау үстел резерв"],
 ["Адреса и график ресторанов","Мейрамханалар мекенжайы мен кестесі","restaurants/","адрес адреса график режим работаете работает открыты открыто закрываетесь часы филиал филиалы ресторан рестораны находитесь находится самал абулхаир скоробогатова центр карта2 мекенжай мекенжайы кесте қайда маршрут"],
 ["Доставка: цена, время, районы","Жеткізу: бағасы, уақыты, аудандар","faq/#s1","доставка доставки доставку доставляете курьер привезите жеткізу жеткізесіз жеткізіңіз зачаганск"],
 ["Самовывоз и заказ","Тапсырыс және өзі алып кету","faq/#s7","самовывоз самовывозом забрать ватсап вацап whatsapp номер телефон позвонить контакты"],
 ["Карта лояльности","Лоялдық карта","loyalty/","лояльность лояльности карта карты бонус бонусы кэшбек кешбэк скидка скидки жеңілдік лоялдық"],
 ["Промокоды","Промокодтар","faq/#q5-2","промокод промокоды промо купон акция акции подарок подарки сыйлық"],
 ["Оплата","Төлем","faq/#s0","оплата оплатить каспи kaspi халык наличные наличка картой рассрочка төлем төлеу"],
 ["У вас халал?","Сіздерде халал ма?","faq/#q4-3","халал халяль halal свинина свинину шошқа"],
 ["Аллергия и состав","Аллергия және құрамы","faq/#q4-0","аллергия аллерген состав орехи глютен лактоза калории калорийность бжу құрамы"],
 ["Алкоголь, кальян, питомцы","Алкоголь, кальян, жануарлар","faq/#q3-13","алкоголь пиво вино водка виски кальян сыра шампанское коньяк"],
 ["Торты и десерты","Торт пен десерттер","faq/#q2-16","торт торты тортик чизкейк пирожное"],
 ["День рождения и праздники","Туған күн және мерекелер","faq/#s9","рождения именинник праздник банкет банкетный корпоратив свадьба туған той"],
 ["Вакансии","Бос жұмыс орындары","vacancy/","вакансия вакансии работа работу устроиться официантом поваром курьером жұмыс"],
 ["Мои заказы","Менің тапсырыстарым","profile/","заказы история профиль повторить тапсырыстарым"],
 ["Забытые вещи","Ұмытылған заттар","faq/#s10","забыл забыла потерял потеряла забытые ұмыттым жоғалттым"],
 ["Проблема с заказом","Тапсырысқа қатысты мәселе","faq/#s8","жалоба жалобы претензия возврат вернуть опоздали шағым"],
 ["Вы есть в Wolt?","Wolt-та барсыздар ма?","faq/#q1-15","вольт волт wolt глово glovo яндекс"],
 ["Парковка и Wi‑Fi","Тұрақ және Wi‑Fi","faq/#q3-5","парковка вайфай wifi розетка тұрақ"],
 ["Можно убрать ингредиент из блюда?","Тағамнан ингредиентті алып тастауға бола ма?","faq/#q4-6","убрать уберите"]
],GE=null;
var _mc=[];
function model(M){var s=(W.KK?"k":"r");Object.keys(M).forEach(function(c){s+="|"+c;(M[c]||[]).forEach(function(i){s+=i.id+i.name.length+"."+(i.desc||"").length+(i.badge||"").length+(i.mods||"").length})});
  for(var j=0;j<_mc.length;j++)if(_mc[j].s===s)return _mc[j].m;var m=build(M);_mc.unshift({s:s,m:m});_mc.length>3&&(_mc.length=3);return m}
function ask(q,M){
  var R={main:[],more:[],go:[],h:""},m=model(M),s=" "+String(q).toLowerCase().replace(/ё/g,"е").trim()+" ",max=0,cheap=0,veg=0,f;
  s=s.replace(/қуырылған картоп|куырылган картоп/g,"фри").replace(/\sсиыр[а-яіңғ]*(?=\s)/g," говядина").replace(/([а-яәіңғүұқөһ]{3,})\s+ет[іи](?=\s)/g,"$1");
  s=s.replace(/(\d)\s(?=\d{3}(\D|$))/g,"$1");
  if(f=/(?:^|\s)(?:до|дешевле|не дороже|максимум|макс|в пределах|за|на)\s*(\d+)\s*(к|k|т|тыс[а-я]*|мын|мың)?(?=[\s.,]|$)/.exec(s)){var n=+f[1]*(f[2]?1000:1);if(f[2]==="т"&&+f[1]>99)n=+f[1];if(n>=300){max=n;s=s.replace(f[0]," ")}}
  if(!max&&(f=/\s(\d{3,5})\s*(тг|тенге|теңге|теңгеге|тнг|₸)?\s*(дейін|дейин|шейін)?(?=\s)/.exec(s))&&+f[1]>=500&&!/^(шт|мл|гр|г)\s/.test(s.slice(f.index+f[0].length).trim()+" ")){max=+f[1];s=s.replace(f[0]," ")}
  s=s.replace(/\s(подешевле|дешево|дешевое|дешевый|дешевые|дешевле|недорого|недорогое|недорогой|бюджетно|бюджетное|эконом|арзан|арзандау)(?=\s)/g,function(){cheap=1;return" "});
  s=s.replace(/\s(вегетариан[а-я]*|веган[а-я]*|вегет[а-я]*|постн[а-я]*|без мяса|без мясо|етсіз|етсиз)(?=\s)/g,function(){veg=1;return" "});
  var no=0;s=s.replace(/\sбез\s+[а-яәіңғүұқөһ]+(\s+и\s+[а-я]+)?/g,function(){no=1;return" "});
  s=s.trim();
  if(!GE)GE=make(GO.map(function(g){return{f:[[1,g[3]]]}}),[],STOP);
  var gT=GE.words(s),gh={};
  var r=s?m.E.find(s):{l:[],t:[],full:false,miss:[]};
  gT.forEach(function(t){if(t.length<3&&t!=="стол")return;var g=GE.find(t);if(!g.full||g.sw&&t.length<4)return;if(g.tier===2&&(t.length<7||r.full))return;if(r.full&&t.length<5&&g.l[0].s<1)return;if(g.l[0].s<.9&&t.length<5)return;
    gh[t]=1;g.l.forEach(function(x){x.s>=g.l[0].s-.05&&R.go.indexOf(x.i)<0&&R.go.push(x.i)})});
  no&&R.go.push(GO.length-1);R.go=R.go.slice(0,2);
  /* слова-вопросы из поиска еды убираем: «доставка пиццы» → пицца + ответ про доставку */
  var food=gT.filter(function(t){return!gh[t]});
  if(s&&(!r.full||r.tier>0)&&gT.length>food.length)r=food.length?m.E.find(food.join(" ")):{l:[],t:[],full:false,miss:[],only:1};
  var L=r.l;
  if(veg||((max||cheap)&&!r.t.length)){
    var base=L.length?L:m.A.map(function(x,i){return{i:i,s:.9,lo:.9}});
    L=base.filter(function(x){var a=m.A[x.i],i=a.i;if(veg)return FOOD.test(a.c)&&(i.desc||/сыр/i.test(i.name))&&!/^Соус|^Сыр 100|горчиц/.test(i.name)&&!MEAT.test(i.name+" "+(i.desc||"")+" "+(i.mods||""));return !/^(Гарниры|Напитки|Кофе|Авторский|Лимонады|Смузи|Безалког)/.test(a.c)});
    r.full=true}
  if(r.tier===2&&!r.full&&r.t.length>1)L=L.filter(function(x){return x.s>.5});
  var seen={},dip=!/соус|тузд|кетч|горч|кыша|дип|sauce|халап/.test(norm(s));
  L=L.map(function(x){var a=m.A[x.i],i=a.i,w=words(i.name),p=price(i);
    return{a:a,i:i,p:p,s:x.s+((r.t||[]).length>=w.filter(function(y){return!/^\d|^шт$/.test(y)}).length?.02:0)-(dip&&/^Соус|горчица|^Халапен/.test(i.name)?.12:0),lo:x.lo,n:x.i}})
   .filter(function(x){if(max&&!(x.p&&x.p<=max))return false;var k=x.i.name+"|"+x.p;if(seen[k])return false;seen[k]=1;return true});
  var top=L.reduce(function(a,x){return Math.max(a,x.lo)},0);
  L.sort(function(a,b){return(a.i.stopped?1:0)-(b.i.stopped?1:0)||(veg?a.n-b.n:max&&!r.t.length?b.p-a.p:cheap?a.p-b.p:0)||b.s-a.s||a.n-b.n});
  L.forEach(function(x){(x.lo>=top*.62||cheap||max&&!r.t.length?R.main:R.more).push(x.i)});
  if(r.alt||!r.full)R.more=[];
  if(!R.main.length){R.main=R.more;R.more=[]}
  R.named=top>=.8;R.miss=r.miss||[];
  R.h=!L.length?"none":veg?"veg":r.alt||!r.full?"alt":r.tier===2?"like":"ok";
  R.only=!L.length&&R.go.length>0;
  return R
}
/* ---------- экран ---------- */
var T=KZ?{n:function(n){return n+" тағам табылды"},like:"Осыны іздеген сияқтысыз",alt:"Дәл сәйкестік жоқ. Ұқсас тағамдар",veg:"Құрамында ет пен балық көрсетілмеген. Маңызды болса, тапсырыс кезінде нақтылаңыз",none:function(q){return"«"+q+"» бойынша ештеңе табылмады"},more:"Құрамында бар",at:"Тек мына филиалда: ",open:"Мәзірін ашу",ch:["Роллдар","Пицца","Бургерлер","Сорпалар","Салаттар","Комбо"]}
 :{n:function(n){var a=n%10,b=n%100;return"Нашли "+n+(a===1&&b!==11?" блюдо":a>1&&a<5&&(b<12||b>14)?" блюда":" блюд")},like:"Похоже, вы искали это",alt:"Точного совпадения нет. Вот что близко",veg:"В составе не указаны мясо и рыба. Если это важно, уточните при заказе",none:function(q){return"По запросу «"+q+"» ничего не нашли"},more:"Есть в составе",at:"Готовят на ",open:"Открыть меню",ch:["Роллы","Пицца","Бургеры","Супы","Салаты","Комбо"]};
function $(i){return D.getElementById(i)}
function el(t,c,x){var e=D.createElement(t);c&&(e.className=c);x!=null&&(e.textContent=x);return e}
var Y=0,on=false,last="",lt=0,logged="";
function off(){ /* вернуть меню как было */
  var mc=$("menuContent"),b=$("findBox"),d=$("findMore");on=false;last="";clearTimeout(lt);
  mc.classList.remove("srch","items-grid");D.body.classList.remove("srch-on");b&&(b.innerHTML="");var o=$("findBr");o&&o.parentNode.removeChild(o);d&&d.parentNode.removeChild(d);
  [].forEach.call(mc.querySelectorAll(".item-card"),function(c){c.style.display="";c.style.order=""});
  try{_cvOn||lazyLayoutSections(mc)}catch(e){}
  W.scrollTo({top:Y,behavior:"instant"});
  try{W._scrollHandler&&requestAnimationFrame(W._scrollHandler)}catch(e){}
}
function other(q){ /* блюдо есть, но его готовит другой филиал */
  try{
    if(!_oBranch||!_menuFull)return null;
    var H={},k=0,have={};Object.keys(menuData).forEach(function(c){menuData[c].forEach(function(i){have[i.id]=1})});
    Object.keys(_menuFull).forEach(function(c){var l=_menuFull[c].filter(function(i){return!have[i.id]});if(l.length){H[c]=l;k+=l.length}});
    if(!k)return null;
    var r=ask(q,H);if(!r.named||r.h!=="ok"&&r.h!=="like")return null;
    var ids=[];try{ids=_geoRank()}catch(e){}BRANCHES.forEach(function(b){ids.indexOf(b.id)<0&&ids.push(b.id)});
    var cat=function(i){return Object.keys(H).filter(function(c){return H[c].indexOf(i)>=0})[0]};
    for(var j=0;j<ids.length;j++){var b=ids[j];if(b===_oBranch)continue;var no=BR_NO_CATS[b]||{c:[],n:[]},L=r.main.filter(function(i){return no.n.indexOf(i.name)<0&&no.c.indexOf(cat(i))<0});
      if(L.length)return{b:b,l:L}}
  }catch(e){}
  return null
}
function setQ(v){var i=$("searchInput");i.value=v;menu(v);try{i.focus({preventScroll:true})}catch(e){}}
function menu(q){
  var mc=$("menuContent");if(!mc)return;
  q=String(q||"").slice(0,80);
  if(!words(q).length){if(on)off();return}
  try{menuFlush();lazyLayoutOff()}catch(e){}
  var box=$("findBox");if(!box){box=el("div");box.id="findBox";box.setAttribute("aria-live","polite");mc.parentNode.insertBefore(box,mc)}
  if(!on){on=true;Y=W.scrollY||0}
  var R=ask(q,menuData),O=other(q),pos=Object.create(null),n=0;
  if(O&&(R.h==="none"||R.h==="alt")&&!R.go.length){R.main=[];R.more=[];R.h="none"}
  R.main.forEach(function(i){pos[i.id]=++n});R.more.forEach(function(i,k){pos[i.id]=1001+k});
  mc.classList.add("srch","items-grid");D.body.classList.add("srch-on");
  [].forEach.call(mc.querySelectorAll(".item-card"),function(c){var p=pos[c.dataset.id];c.style.display=p?"":"none";c.style.order=p||"";p&&c.classList.add("visible")});
  var d=$("findMore");if(R.more.length){if(!d){d=el("div","find-more",T.more);d.id="findMore"}d.parentNode!==mc&&mc.appendChild(d)}else d&&d.parentNode.removeChild(d);
  box.innerHTML="";var ob=$("findBr");ob&&ob.parentNode.removeChild(ob);
  var any=R.main.length,h=any?(R.h==="ok"?T.n(any+R.more.length):T[R.h]):R.go.length||O?"":T.none(q.trim());
  h&&box.appendChild(el("p","find-h",h));
  R.go.forEach(function(g){var a=el("a","find-go",GO[g][KZ?1:0]);a.href=GO[g][2];a.addEventListener("click",function(){lg("Поиск: открыл страницу",GO[g][0])});box.appendChild(a)});
  if(O){var w=el("button","find-go find-br"),x=el("span","",T.at+branchDisplayName(O.b)+": "+O.l.slice(0,3).map(function(i){return trn(i.name)}).join(", "));w.type="button";w.appendChild(x);w.appendChild(el("em","",T.open));
    if(KZ)x.textContent=T.at+branchDisplayName(O.b)+". "+O.l.slice(0,3).map(function(i){return trn(i.name)}).join(", ");
    w.addEventListener("click",function(){lg("Поиск: сменил филиал",branchDisplayName(O.b));_brPickNav(O.b)});w.id="findBr";any?mc.appendChild(w):box.appendChild(w)}
  if(!any&&!R.go.length&&!O){var c=el("div","find-ch");T.ch.forEach(function(t){var b=el("button","",t);b.type="button";b.addEventListener("click",function(){setQ(t)});c.appendChild(b)});box.appendChild(c)}
  if(q!==last)W.scrollTo({top:0,behavior:"instant"});
  last=q;clearTimeout(lt);
  /* что ищут гости — в журнал; длинные цифры (телефоны) не пишем */
  lt=setTimeout(function(){var v=q.trim().toLowerCase();if(v.length<2||v===logged||/\d{6}/.test(v.replace(/\D/g,"")))return;logged=v;
    var z=R.h==="none"?(O?" (в другом филиале)":R.go.length?" (вопрос)":" (ничего не нашли)"):R.h==="alt"?" (нет в меню, показали похожее)":R.h==="like"?" (с ошибкой, поняли)":"";
    lg("Искал в меню",v+z);try{logStat("search",v+z)}catch(e){}},1200)
}
function lg(a,b){try{logGuestEvent(a,b)}catch(e){}}
if(D.addEventListener){
  D.addEventListener("keydown",function(e){var t=e.target;if(e.key==="Enter"&&t&&(t.id==="searchInput"||t.id==="spQ")){e.preventDefault();t.blur()}});
  /* листаешь результаты — клавиатура не мешает */
  D.addEventListener("touchmove",function(e){var a=D.activeElement;if(on&&a&&a.id==="searchInput"&&!(e.target.closest&&e.target.closest(".search-ov-bar")))a.blur()},{passive:true})
}
W.STFind={make:make,SYN:SYN,STOP:STOP,words:words,norm:norm,swap:swap,ask:ask,menu:menu,warm:function(){try{ask("пицца",menuData);other("пицца")}catch(e){}},set:setQ,GO:GO,price:price,KZ:KZ};
}(typeof window==="undefined"?globalThis:window);
