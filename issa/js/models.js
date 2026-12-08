/* =====================================================================
   النماذج العشرة لسؤال الكلمات (Grammar & Vocabulary) · الصف الخامس
   مبنية على الاختبار القصير ٢ «Then and Now» (مدرسة الحواري، الفصل الأول ٢٠٢٦/٢٠٢٧).

   كل نموذج: نص قصير بخمس فراغات، ولكل فراغ ثلاثة اختيارات a/b/c.
   في النص يُكتب الفراغ هكذا: {1} {2} ...
   q[i] = { o:[a,b,c], a:رقم الصحيح (0..2), k:نوع المهارة, r:رقم سؤال الامتحان الحقيقي (1..5) إن كان منه }

   توزيع أسئلة الامتحان الحقيقي الخمسة (كل سؤال يتكرر ٣ مرات بتباعد، بنفس اختياراته وترتيبها):
     R1 wrote      ← النماذج 1 و5 و8
     R2 couldn't   ← النماذج 3 و7 و10
     R3 keyboard   ← النماذج 2 و6 و10
     R4 will       ← النماذج 1 و4 و8
     R5 telescope  ← النماذج 3 و6 و9
   مرة بالجملة نفسها تقريبًا، ومرة في سياق جديد، فيتعرّف الطالب الفكرة لا الحفظ.
   ===================================================================== */
'use strict';
var REAL = [
  null,
  {s:'He ______ a letter to his friend.', o:['write','wrote','writes'], a:1},
  {s:'He ______ send emails because there were no computers.', o:["couldn't",'can','will'], a:0},
  {s:'Today, I type on a ______.', o:['rocket','comet','keyboard'], a:2},
  {s:'In the future, I ______ be an astronaut.', o:['was','will','did'], a:1},
  {s:'At night, I look at stars and planets with my ______.', o:['keyboard','letter','telescope'], a:2}
];

/* أنواع المهارات وتلميحها بالعربية */
var SKILLS = {
  past:   {n:'الماضي البسيط', tip:'كلمات مثل ago وlast وyesterday وwhen he was young تدل على الماضي، فنختار الفعل في الماضي (wrote, went, played).'},
  modal:  {n:'could / couldn\'t', tip:'couldn\'t تعني «لم يستطع» في الماضي، وcould تعني «استطاع». انتبه لكلمة because بعدها: هي تشرح السبب.'},
  present:{n:'المضارع البسيط', tip:'كلمات مثل today وnow وevery day تدل على الحاضر. مع he وshe وit نضيف s للفعل (sends, reads).'},
  future: {n:'المستقبل will', tip:'In the future وnext وtomorrow وone day تدل على المستقبل، فنستعمل will ثم الفعل بدون تغيير (will be).'},
  tech:   {n:'مفردات التقنية', tip:'كلمات التقنية: keyboard لوحة المفاتيح نكتب عليها، mouse الفأرة، screen الشاشة، tablet الجهاز اللوحي، laptop الحاسوب المحمول.'},
  space:  {n:'مفردات الفضاء', tip:'كلمات الفضاء: telescope المِقراب ننظر به إلى النجوم، rocket الصاروخ، comet المذنّب له ذيل، planet الكوكب، astronaut رائد الفضاء.'}
};

var MODELS = [
  { id:1, title:'My Father\'s Letters', ar:'رسائل أبي',
    text:'Thirty years ago, my father had no mobile phone. He {1} a letter to his friend every month. Today, he {2} messages on his phone. He reads the news on his {3}. I love space. In the future, I {4} be an astronaut. I will travel to the moon in a big {5}.',
    q:[ {o:['write','wrote','writes'], a:1, k:'past', r:1},
        {o:['send','sends','sent'], a:1, k:'present'},
        {o:['comet','laptop','planet'], a:1, k:'tech'},
        {o:['was','will','did'], a:1, k:'future', r:4},
        {o:['rocket','keyboard','letter'], a:0, k:'space'} ] },

  { id:2, title:'Grandpa\'s Village', ar:'قرية جدي',
    text:'Sixty years ago, there was no electricity in my grandpa\'s village. People {1} candles at night. My grandpa {2} have a computer or a TV. Now, I have a computer at home. Today, I type on a {3}. Tomorrow, we {4} visit grandpa in his village. At night, we will see the bright {5} in the sky.',
    q:[ {o:['use','used','uses'], a:1, k:'past'},
        {o:["didn't","doesn't","won't"], a:0, k:'past'},
        {o:['rocket','comet','keyboard'], a:2, k:'tech', r:3},
        {o:['went','will','did'], a:1, k:'future'},
        {o:['moon','mouse','screen'], a:0, k:'space'} ] },

  { id:3, title:'Life Without the Internet', ar:'الحياة بلا إنترنت',
    text:'When my mother was young, there was no internet. She {1} books from the library. She {2} send emails because there were no computers. Today, my mother {3} e-books on her tablet. In the future, robots {4} help us at home. At night, I look at stars and planets with my {5}.',
    q:[ {o:['borrow','borrowed','borrows'], a:1, k:'past'},
        {o:["couldn't",'can','will'], a:0, k:'modal', r:2},
        {o:['read','reads','reading'], a:1, k:'present'},
        {o:['will','was','did'], a:0, k:'future'},
        {o:['keyboard','letter','telescope'], a:2, k:'space', r:5} ] },

  { id:4, title:'Space Camp', ar:'مخيم الفضاء',
    text:'Last summer, I {1} to a space camp. At the camp, we {2} a model rocket. One night, we saw a {3} with a long, bright tail. It was amazing! In the future, I {4} be an astronaut. I will fly into {5} and visit other planets.',
    q:[ {o:['go','went','goes'], a:1, k:'past'},
        {o:['make','made','makes'], a:1, k:'past'},
        {o:['comet','keyboard','mouse'], a:0, k:'space'},
        {o:['was','will','did'], a:1, k:'future', r:4},
        {o:['space','letter','screen'], a:0, k:'space'} ] },

  { id:5, title:'Grandfather\'s Shop', ar:'دكان جدي',
    text:'Fifty years ago, my grandfather had a small shop. He {1} a letter to his friend in Muscat. He {2} call his friend because he had no phone. Today, my uncle works in the shop. He uses a {3} to count the money. Next month, my uncle {4} a new shop. He will also sell things on the {5}.',
    q:[ {o:['write','wrote','writes'], a:1, k:'past', r:1},
        {o:["can't","couldn't","won't"], a:1, k:'modal'},
        {o:['computer','comet','planet'], a:0, k:'tech'},
        {o:['opened','will open','opens'], a:1, k:'future'},
        {o:['internet','telescope','rocket'], a:0, k:'tech'} ] },

  { id:6, title:'Our New Computer Lab', ar:'مختبر الحاسوب الجديد',
    text:'Our school has a new computer lab. Today, I type on a {1}. Last week, our teacher {2} us a video about space. In the video, astronauts lived in a space {3}. After school, I look at stars and planets with my {4}. Next year, my class {5} the planetarium.',
    q:[ {o:['rocket','comet','keyboard'], a:2, k:'tech', r:3},
        {o:['show','showed','shows'], a:1, k:'past'},
        {o:['station','keyboard','letter'], a:0, k:'space'},
        {o:['keyboard','letter','telescope'], a:2, k:'space', r:5},
        {o:['visits','will visit','visited'], a:1, k:'future'} ] },

  { id:7, title:'Old Toys, New Toys', ar:'ألعاب الأمس واليوم',
    text:'When my father was a child, he {1} with simple toys. He {2} play computer games because there were no computers. Now, children {3} games on tablets. My little brother clicks the {4} to play his favourite game. One day, I {5} make my own video game!',
    q:[ {o:['play','played','plays'], a:1, k:'past'},
        {o:["couldn't",'can','will'], a:0, k:'modal', r:2},
        {o:['play','played','playing'], a:0, k:'present'},
        {o:['mouse','comet','moon'], a:0, k:'tech'},
        {o:['did','will','was'], a:1, k:'future'} ] },

  { id:8, title:'A Trip to the Observatory', ar:'رحلة إلى المرصد',
    text:'Last Friday, my family {1} an observatory. After the trip, my sister {2} a letter to her friend about it. We saw Saturn through a very big {3}. Saturn is a beautiful {4} with rings. In the future, I {5} be an astronaut and go there!',
    q:[ {o:['visit','visited','visits'], a:1, k:'past'},
        {o:['write','wrote','writes'], a:1, k:'past', r:1},
        {o:['telescope','keyboard','letter'], a:0, k:'space'},
        {o:['planet','comet','rocket'], a:0, k:'space'},
        {o:['was','will','did'], a:1, k:'future', r:4} ] },

  { id:9, title:'A Night in the Desert', ar:'ليلة في الصحراء',
    text:'Last winter, we {1} in the desert for two nights. There were no lights, so we {2} see the stars very clearly. Now, at home, I look at stars and planets with my {3}. In the desert, we also saw a {4} with a bright tail. Next winter, we {5} go to the desert again.',
    q:[ {o:['camp','camped','camps'], a:1, k:'past'},
        {o:['could',"can't","won't"], a:0, k:'modal'},
        {o:['keyboard','letter','telescope'], a:2, k:'space', r:5},
        {o:['comet','keyboard','tablet'], a:0, k:'space'},
        {o:['went','will','did'], a:1, k:'future'} ] },

  { id:10, title:'Then and Now', ar:'الأمس واليوم',
    text:'A long time ago, people had no computers. They {1} send emails because there were no computers. They wrote letters by hand. Today, I type on a {2}. I {3} my homework on the computer every day. I also watch videos on a big {4}. In the future, cars {5} fly in the sky!',
    q:[ {o:["couldn't",'can','will'], a:0, k:'modal', r:2},
        {o:['rocket','comet','keyboard'], a:2, k:'tech', r:3},
        {o:['do','did','doing'], a:0, k:'present'},
        {o:['screen','comet','letter'], a:0, k:'tech'},
        {o:['will','was','did'], a:0, k:'future'} ] }
];
