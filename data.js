/* Derivera mera – uppgiftsdata.
   Uppgifterna kommer från klassens övningsprov för kapitel 2 (Matematik 5000).
   Lösningarna är skrivna på nytt och rättade där lösningsförslaget hade fel (28c, 33, 27, 47).

   Fält (F):
     expr   uttryck i x (eller fler variabler, vars), rättas numeriskt
     num    ett tal, exakt uttryck tillåtet (pi, e, sqrt)
     list   flera tal i valfri ordning
     choice flerval, v = rätt index
     anti   en funktion vars derivata ska vara v
   Poäng (p): ['EP', 'text'] = nivå E, förmåga P.
   ext:   nummer i extrahäftet "Övningar tillämpningar derivata" (visas som Extra 1–15).
   integ: 'int'  = kräver integraler, hör inte till derivatakapitlet. Tas inte med i pass och prov.
          'prim' = använder primitiva funktioner men löses med derivata. Märks men tas med. */

const R = String.raw;

const TEST = { at: '2026-12-11T08:30:00', label: 'Fredag 11 december kl 08.30', length: 'Ca 2 h' };

const SKILLS = [
  { id: 'trig', g: 0, name: 'sin och cos', long: 'sin och cos med inre derivata',
    sheet: R`På formelbladet: $D\,\sin x=\cos x$, $D\,\cos x=-\sin x$ och kedjeregeln.`,
    recipe: [
      R`Derivera den yttre funktionen och låt det som står inuti vara kvar: sin blir cos, cos blir $-$sin.`,
      R`Multiplicera med inre derivatan: $D\,\sin kx=k\cos kx$ och $D\,\cos kx=-k\sin kx$.`,
      R`En konstant framför följer bara med: $D\,(5\cos 6x)=5\cdot(-6\sin 6x)=-30\sin 6x$.`],
    miss: 'Glömmer inre derivatan eller minustecknet vid cos.' },
  { id: 'pow', g: 0, name: 'Potenser och (ax + b)ⁿ', long: R`Potenser och $(ax+b)^n$`,
    sheet: R`På formelbladet: $D\,x^n=nx^{n-1}$ och kedjeregeln. Mönstret för $(ax+b)^n$ får du ur kedjeregeln.`,
    recipe: [
      R`$D\,x^n=nx^{n-1}$ gäller alla reella $n$, även $\sqrt{x}=x^{1/2}$ och $\frac{1}{x}=x^{-1}$.`,
      R`$D\,(ax+b)^n=n\,(ax+b)^{n-1}\cdot a$. Inre derivatan är $a$.`,
      R`Exponenten minskar med 1, parentesen ändras inte.`],
    miss: 'Glömmer att multiplicera med inre derivatan a.' },
  { id: 'ln', g: 0, name: 'ln-derivator', long: 'ln-derivator',
    sheet: R`På formelbladet: $D\,\ln x=\frac{1}{x}$. Logaritmlagarna står som lg-lagar men gäller likadant för ln.`,
    recipe: [
      R`$D\,\ln x=\dfrac{1}{x}$.`,
      R`$D\,\ln g(x)=\dfrac{g'(x)}{g(x)}$ (kedjeregeln).`,
      R`Förenkla gärna först: $\ln kx=\ln k+\ln x$, så $D\,\ln kx=\frac{1}{x}$. Och $\ln x^2=2\ln x$.`],
    miss: R`Skriver $D\,\ln 2x=\frac{1}{2x}$ i stället för $\frac{1}{x}$.` },
  { id: 'exp', g: 0, name: 'e-funktioner', long: R`$e^{kx}$ och $e^{g(x)}$`,
    sheet: R`På formelbladet: $D\,e^x=e^x$ och $D\,e^{kx}=ke^{kx}$.`,
    recipe: [
      R`$D\,e^{kx}=k\,e^{kx}$.`,
      R`$D\,e^{g(x)}=g'(x)\,e^{g(x)}$ (kedjeregeln).`,
      R`Exponenten ändras aldrig, bara faktorn framför.`],
    miss: 'Ändrar exponenten eller glömmer inre derivatan.' },
  { id: 'prod', g: 1, name: 'Produktregeln', long: 'Produktregeln',
    sheet: R`På formelbladet: $D\,\big(f\cdot g\big)=f'\cdot g+f\cdot g'$.`,
    recipe: [
      R`Dela upp i två faktorer: $f(x)\cdot g(x)$.`,
      R`Derivera var för sig och sätt ihop: $f'g+fg'$.`,
      R`Bryt gärna ut en gemensam faktor, t.ex. $e^x$: $e^x+xe^x=e^x(x+1)$.`],
    miss: R`Deriverar bara faktorerna var för sig, $f'\cdot g'$.` },
  { id: 'quot', g: 1, name: 'Kvotregeln', long: 'Kvotregeln',
    sheet: R`På formelbladet: $D\,\dfrac{f}{g}=\dfrac{f'g-fg'}{g^2}$.`,
    recipe: [
      R`Täljaren är $f$, nämnaren är $g$. Derivera båda.`,
      R`$\dfrac{f'g-fg'}{g^2}$. Ordningen i täljaren spelar roll: täljarens derivata först.`,
      R`Ibland är det enklare att skriva om: $\dfrac{1}{2x+1}=(2x+1)^{-1}$.`],
    miss: 'Byter plats på termerna i täljaren och får fel tecken.' },
  { id: 'simp', g: 1, name: 'Förenkla och faktorisera', long: 'Förenkla och faktorisera',
    sheet: 'Logaritmlagarna står på formelbladet (som lg-lagar).',
    recipe: [
      'Derivera först, förenkla sedan.',
      R`Bryt ut det som är gemensamt: $10x\ln x^2+10x=10x(\ln x^2+1)$.`,
      R`Logaritmlagar: $\ln a+\ln b=\ln ab$ och $p\ln x=\ln x^p$.`],
    miss: 'Slutar för tidigt och svarar inte i förenklad form.' },
  { id: 'value', g: 2, name: 'Derivatans värde', long: 'Derivatans värde, exakt',
    sheet: 'Exakta värden för sin och cos står på formelbladets sista sida.',
    recipe: [
      'Derivera hela funktionen först.',
      R`Sätt in $x$-värdet i derivatan, inte i funktionen.`,
      R`Använd exakta värden: $\sin\frac{\pi}{2}=1$, $\cos\frac{\pi}{3}=\frac12$, $\cos\pi=-1$.`],
    miss: 'Sätter in värdet i f(x) i stället för i f′(x).' },
  { id: 'tangent', g: 2, name: 'Tangentens ekvation', long: 'Tangentens ekvation',
    sheet: R`Bara $y=kx+m$ står på formelbladet. Att $k=f'(a)$ måste du kunna utantill.`,
    recipe: [
      R`Lutningen är derivatans värde i punkten: $k=f'(a)$.`,
      R`Punkten är $(a,\,f(a))$.`,
      R`Sätt in i $y=kx+m$ och lös ut $m$. Eller använd $y-f(a)=k(x-a)$.`],
    miss: 'Använder f(a) som lutning i stället för f′(a).' },
  { id: 'second', g: 2, name: 'Andraderivata', long: R`Andraderivata, $f''$`,
    sheet: 'Står inte som egen regel. Det är bara att derivera två gånger.',
    recipe: [
      R`$f''$ är derivatan av $f'$. Derivera två gånger.`,
      R`Med sin och cos: $D^2\sin kx=-k^2\sin kx$ och $D^2\cos kx=-k^2\cos kx$.`,
      'Samla lika termer när du förenklar.'],
    miss: 'Teckenfel vid andra deriveringen av cos.' },
  { id: 'zero', g: 2, name: 'Lös f′(x) = 0', long: R`Lös $f'(x)=0$`,
    sheet: 'Metoden står inte på formelbladet.',
    recipe: [
      'Derivera.',
      R`Sätt $f'(x)=0$ och lös. En produkt är noll om någon faktor är noll. $e^x$ är aldrig noll.`,
      'Trigonometriska ekvationer: ta med perioden och välj de lösningar som ligger i intervallet.'],
    miss: 'Tappar lösningar till trigonometriska ekvationer.' },
  { id: 'extrema', g: 3, name: 'Extrempunkter', long: 'Extrempunkter och karaktär',
    sheet: 'Metoden står inte på formelbladet.',
    recipe: [
      R`Lös $f'(x)=0$ för att hitta möjliga extrempunkter.`,
      R`Bestäm karaktären med teckentabell för $f'$ eller med $f''$: $f''<0$ ger max, $f''>0$ ger min.`,
      R`Ange koordinater: räkna ut $y=f(x)$ i punkten.`],
    miss: 'Glömmer att visa vilken sorts extrempunkt det är.' },
  { id: 'maxmin', g: 3, name: 'Största och minsta värde', long: 'Största och minsta värde',
    sheet: R`På formelbladet: $\sin 2v=2\sin v\cos v$.`,
    recipe: [
      'Hitta extrempunkterna i intervallet.',
      'Jämför med funktionens värden i intervallets ändpunkter.',
      R`För $a\sin kx+b$: största värdet är $|a|+b$. Och $\sin x\cos x=\frac12\sin 2x$.`],
    miss: 'Glömmer att kolla intervallets ändpunkter.' },
  { id: 'chain', g: 4, name: 'Kedjeregeln med grafer', long: 'Kedjeregeln med grafer',
    sheet: R`På formelbladet: $y'=f'(g(x))\cdot g'(x)$.`,
    recipe: [
      R`$h(x)=f(g(x))$ ger $h'(x)=f'(g(x))\cdot g'(x)$.`,
      R`I en graf: $g(0)$ är y-värdet, $g'(0)$ är tangentens lutning där.`,
      R`Produktregeln i en punkt: $r'(a)=p'(a)\,q(a)+p(a)\,q'(a)$.`],
    miss: 'Sätter in fel x-värde i den yttre funktionen.' },
  { id: 'deflim', g: 1, name: 'Derivatans definition', long: 'Derivatans definition och gränsvärden',
    sheet: R`Definitionen står inte på formelbladet: $f'(a)=\lim\limits_{h\to0}\dfrac{f(a+h)-f(a)}{h}$.`,
    recipe: [
      R`Känn igen mönstret $\dfrac{f(a+h)-f(a)}{h}$ när $h\to0$. Det är $f'(a)$.`,
      R`Bestäm vilken funktion $f$ och vilken punkt $a$ det handlar om, derivera och sätt in $a$.`,
      R`Står det $\dfrac{f(h)-f(0)}{h}$ är det $f'(0)$.`],
    miss: R`Försöker sätta in $h=0$ direkt och får $\frac00$.` },
  { id: 'apply', g: 3, name: 'Derivatan i tillämpningar', long: 'Förändringshastighet och modeller',
    sheet: 'Derivatan är förändringshastigheten. Enheten är y-enheten per x-enhet.',
    recipe: [
      R`Läs ut vad $x$ och $y$ betyder och vilken enhet de har.`,
      R`"Hur snabbt", "ökar med" och "förändras" betyder derivata: beräkna $y'$ i rätt punkt.`,
      'Största eller minsta värde: derivera, sätt derivatan till noll och kontrollera. Svara med enhet och i ord.'],
    miss: 'Svarar med funktionsvärdet när frågan gäller förändringshastigheten, eller glömmer enheten.' }
];

const GROUPS = ['Grundregler', 'Regler', 'Använda derivatan', 'Undersöka funktioner', 'A-nivå'];

const TASKS = [
{ n: 1, i: 'Derivera', parts: [
  { L: 'a', k: 'trig', q: R`$f(x)=2\cos 3x$`, F: [{ t: 'expr', v: '-6sin(3x)' }], p: [['EP', 'Korrekt svar']],
    h: R`Yttre derivatan av cos är $-$sin. Glöm inte inre derivatan av $3x$.`,
    s: [R`$D\,\cos 3x=-\sin 3x\cdot 3$`, R`$f'(x)=2\cdot(-3\sin 3x)=-6\sin 3x$`], a: R`$f'(x)=-6\sin 3x$` },
  { L: 'b', k: 'prod', q: R`$g(x)=x\cdot\sin x$`, F: [{ t: 'expr', v: 'sin(x)+x cos(x)', l: R`$g'(x)=$` }], p: [['EP', 'Korrekt svar']],
    h: R`Det är en produkt av $x$ och $\sin x$.`,
    s: [R`Produktregeln med $x$ och $\sin x$. Derivatorna är $1$ och $\cos x$.`, R`$g'(x)=1\cdot\sin x+x\cdot\cos x=\sin x+x\cos x$`], a: R`$g'(x)=\sin x+x\cos x$` }] },

{ n: 2, i: 'Derivera följande funktioner. Endast svar krävs.', parts: [
  { L: 'a', k: 'trig', q: R`$f(x)=\cos 5x$`, F: [{ t: 'expr', v: '-5sin(5x)' }], p: [['EP', 'Korrekt svar']],
    h: R`Inre derivatan är 5.`, s: [R`$f'(x)=-\sin 5x\cdot 5=-5\sin 5x$`], a: R`$f'(x)=-5\sin 5x$` },
  { L: 'b', k: 'prod', q: R`$g(x)=x\cdot e^x$`, F: [{ t: 'expr', v: 'e^x+x e^x', l: R`$g'(x)=$` }], p: [['EP', 'Korrekt svar']],
    h: 'Produktregeln.', s: [R`$g'(x)=1\cdot e^x+x\cdot e^x=e^x(1+x)$`], a: R`$g'(x)=e^x+xe^x=e^x(x+1)$` }] },

{ n: 3, parts: [
  { k: 'ln', q: R`Derivera $f(x)=5\ln x$. Endast svar krävs.`, F: [{ t: 'expr', v: '5/x', d: [0.2, 4] }], p: [['EP', 'Korrekt svar']],
    h: R`$D\,\ln x=\frac1x$ och konstanten 5 följer med.`, s: [R`$f'(x)=5\cdot\dfrac{1}{x}=\dfrac{5}{x}$`], a: R`$f'(x)=\dfrac{5}{x}$` }] },

{ n: 4, parts: [
  { k: 'tangent', q: R`Bestäm ekvationen för den tangent som tangerar kurvan $f(x)=4\ln x$ i punkten $(1,\,0)$.`,
    F: [{ t: 'expr', v: '4x-4', l: R`$y=$`, d: [-2, 3] }],
    p: [['EB', R`Godtagbar ansats, t.ex. deriverar korrekt, $f'(x)=\frac4x$`], ['EP', 'Med i övrigt godtagbar lösning och korrekt svar']],
    h: R`Lutningen är $f'(1)$. Punkten $(1,0)$ ligger på tangenten.`,
    s: [R`$f'(x)=\dfrac{4}{x}$`, R`$k=f'(1)=4$`, R`$y-0=4(x-1)$ ger $y=4x-4$`], a: R`$y=4x-4$` }] },

{ n: 5, parts: [
  { k: 'ln', q: R`Derivera $f(x)=\dfrac{\ln x^2}{3}$. Endast svar krävs.`, F: [{ t: 'expr', v: '2/(3x)', d: [0.2, 4] }], p: [['EP', 'Korrekt svar']],
    h: R`Skriv om $\ln x^2=2\ln x$ först.`, s: [R`$f(x)=\dfrac{2\ln x}{3}=\dfrac23\ln x$`, R`$f'(x)=\dfrac23\cdot\dfrac1x=\dfrac{2}{3x}$`], a: R`$f'(x)=\dfrac{2}{3x}$` }] },

{ n: 6, i: 'Bestäm algebraiskt', parts: [
  { L: 'a', k: 'value', q: R`$f'(2)$ då $f(x)=(3x-4)^5$`, F: [{ t: 'num', v: '240', l: R`$f'(2)=$` }], p: [['EP', 'Korrekt svar']],
    h: R`Derivera med kedjeregeln. Inre derivatan är 3.`, s: [R`$f'(x)=5(3x-4)^4\cdot 3=15(3x-4)^4$`, R`$f'(2)=15\cdot 2^4=15\cdot16=240$`], a: R`$f'(2)=240$` },
  { L: 'b', k: 'value', q: R`$h'(\pi)$ då $h(x)=2\cos\dfrac{x}{2}$`, F: [{ t: 'num', v: '-1', l: R`$h'(\pi)=$` }], p: [['EP', 'Korrekt derivata'], ['EP', 'Korrekt svar']],
    h: R`Inre derivatan av $\frac{x}{2}$ är $\frac12$.`, s: [R`$h'(x)=2\cdot\left(-\sin\dfrac x2\right)\cdot\dfrac12=-\sin\dfrac x2$`, R`$h'(\pi)=-\sin\dfrac{\pi}{2}=-1$`], a: R`$h'(\pi)=-1$` }] },

{ n: 7, i: 'Derivera', parts: [
  { L: 'a', k: 'trig', q: R`$f(x)=3\cos x$`, F: [{ t: 'expr', v: '-3sin(x)' }], p: [['EP', 'Korrekt svar']],
    h: R`$D\,\cos x=-\sin x$.`, s: [R`$f'(x)=3\cdot(-\sin x)=-3\sin x$`], a: R`$f'(x)=-3\sin x$` },
  { L: 'b', k: 'pow', q: R`$g(x)=(3x+1)^7$`, F: [{ t: 'expr', v: '21(3x+1)^6', l: R`$g'(x)=$`, d: [-1, 1] }], p: [['EP', 'Korrekt svar']],
    h: R`Inre derivatan är 3.`, s: [R`$g'(x)=7(3x+1)^6\cdot 3=21(3x+1)^6$`], a: R`$g'(x)=21(3x+1)^6$` }] },

{ n: 8, i: 'Derivera', parts: [
  { L: 'a', k: 'trig', q: R`$f(x)=5\cos 6x$`, F: [{ t: 'expr', v: '-30sin(6x)' }], p: [['EP', 'Korrekt svar']],
    h: 'Inre derivatan är 6.', s: [R`$f'(x)=5\cdot(-\sin 6x)\cdot 6=-30\sin 6x$`], a: R`$f'(x)=-30\sin 6x$` },
  { L: 'b', k: 'pow', q: R`$g(x)=(2x+5)^6$`, F: [{ t: 'expr', v: '12(2x+5)^5', l: R`$g'(x)=$`, d: [-3, 0] }], p: [['EP', 'Korrekt svar']],
    h: 'Inre derivatan är 2.', s: [R`$g'(x)=6(2x+5)^5\cdot 2=12(2x+5)^5$`], a: R`$g'(x)=12(2x+5)^5$` }] },

{ n: 9, i: 'Derivera', parts: [
  { L: 'a', k: 'trig', q: R`$f(x)=\sin 4x$`, F: [{ t: 'expr', v: '4cos(4x)' }], p: [['EP', 'Korrekt svar']],
    h: 'Inre derivatan är 4.', s: [R`$f'(x)=\cos 4x\cdot 4=4\cos 4x$`], a: R`$f'(x)=4\cos 4x$` },
  { L: 'b', k: 'pow', q: R`$g(x)=(x+1)^{12}$`, F: [{ t: 'expr', v: '12(x+1)^11', l: R`$g'(x)=$`, d: [-1.5, -0.5] }], p: [['EP', 'Korrekt svar']],
    h: 'Inre derivatan är 1.', s: [R`$g'(x)=12(x+1)^{11}\cdot 1=12(x+1)^{11}$`], a: R`$g'(x)=12(x+1)^{11}$` }] },

{ n: 10, i: R`Bestäm $f'(x)$ om`, parts: [
  { L: 'a', k: 'trig', q: R`$f(x)=5\sin x$`, F: [{ t: 'expr', v: '5cos(x)' }], p: [['EP', 'Korrekt svar']],
    h: R`$D\,\sin x=\cos x$.`, s: [R`$f'(x)=5\cos x$`], a: R`$f'(x)=5\cos x$` },
  { L: 'b', k: 'trig', q: R`$f(x)=4\cos 5x$`, F: [{ t: 'expr', v: '-20sin(5x)' }], p: [['EP', 'Korrekt svar']],
    h: 'Inre derivatan är 5.', s: [R`$f'(x)=4\cdot(-\sin 5x)\cdot 5=-20\sin 5x$`], a: R`$f'(x)=-20\sin 5x$` }] },

{ n: 11, i: 'Derivera funktionerna.', parts: [
  { L: 'a', k: 'trig', q: R`$f(x)=\sin 3x$`, F: [{ t: 'expr', v: '3cos(3x)' }], p: [['EB', 'Korrekt svar']],
    h: 'Inre derivatan är 3.', s: [R`$f'(x)=3\cos 3x$`], a: R`$f'(x)=3\cos 3x$` },
  { L: 'b', k: 'pow', q: R`$g(x)=(1+2x)^{11}$`, F: [{ t: 'expr', v: '22(1+2x)^10', l: R`$g'(x)=$`, d: [-1, 0] }], p: [['EP', 'Korrekt svar']],
    h: 'Inre derivatan är 2.', s: [R`$g'(x)=11(1+2x)^{10}\cdot 2=22(1+2x)^{10}$`], a: R`$g'(x)=22(1+2x)^{10}$` }] },

{ n: 12, parts: [
  { k: 'second', q: R`Förenkla $f(x)+f''(x)$ om $f(x)=4\sin 3x-5\cos x$.`, F: [{ t: 'expr', v: '-32sin(3x)', l: R`$f(x)+f''(x)=$` }],
    p: [['EP', R`Godtagbar ansats, t.ex. beräknat $f''$ korrekt`], ['EP', 'Godtagbar lösning och korrekt svar']],
    h: R`Derivera två gånger. Lägg sedan ihop med $f(x)$.`,
    s: [R`$f'(x)=12\cos 3x+5\sin x$`, R`$f''(x)=-36\sin 3x+5\cos x$`, R`$f+f''=4\sin 3x-5\cos x-36\sin 3x+5\cos x=-32\sin 3x$`], a: R`$-32\sin 3x$` }] },

{ n: 13, parts: [
  { k: 'second', q: R`Förenkla $f(x)-f''(x)$ om $f(x)=4\sin 3x-5\cos x$.`, F: [{ t: 'expr', v: '40sin(3x)-10cos(x)', l: R`$f(x)-f''(x)=$` }],
    p: [['EP', R`Godtagbar ansats, t.ex. korrekt beräknad $f''$`], ['EP', 'Med godtagbar fortsättning och korrekt svar']],
    h: R`Samma $f''$ som i uppgift 12. Var noga med minustecknet framför parentesen.`,
    s: [R`$f''(x)=-36\sin 3x+5\cos x$`, R`$f-f''=4\sin 3x-5\cos x-(-36\sin 3x+5\cos x)$`, R`$=40\sin 3x-10\cos x$`], a: R`$40\sin 3x-10\cos x$` }] },

{ n: 14, parts: [
  { k: 'value', q: R`Bestäm $f'(\pi)$ för funktionen $f(x)=\sin x$.`, F: [{ t: 'num', v: '-1', l: R`$f'(\pi)=$` }],
    p: [['EP', R`Godtagbar ansats, t.ex. deriverar $f(x)$ korrekt`], ['EP', 'Med i övrigt godtagbar lösning med korrekt svar']],
    h: R`Derivera och använd att $\cos\pi=-1$.`, s: [R`$f'(x)=\cos x$`, R`$f'(\pi)=\cos\pi=-1$`], a: R`$f'(\pi)=-1$` }] },

{ n: 15, parts: [
  { k: 'value', q: R`Beräkna $f'\!\left(\dfrac{\pi}{3}\right)$ då $f(x)=2\sin x$.`, F: [{ t: 'num', v: '1', l: R`$f'\!\left(\frac{\pi}{3}\right)=$` }], p: [['EP', 'Korrekt svar']],
    h: R`$\cos\frac{\pi}{3}=\frac12$ (formelbladet).`, s: [R`$f'(x)=2\cos x$`, R`$f'\!\left(\frac{\pi}{3}\right)=2\cdot\frac12=1$`], a: R`$1$` }] },

{ n: 16, i: R`För funktionen $f$ gäller att $f(x)=5\sin 4x+3$.`, parts: [
  { L: 'a', k: 'maxmin', q: 'Bestäm det största värde som funktionen kan anta.', F: [{ t: 'num', v: '8', l: 'Största värde =' }], p: [['EB', 'Korrekt svar']],
    h: R`$\sin 4x$ kan som mest vara 1.`, s: [R`Största värdet av $\sin 4x$ är $1$.`, R`$5\cdot 1+3=8$`], a: R`$8$` },
  { L: 'b', k: 'trig', q: R`Bestäm $f'(x)$.`, F: [{ t: 'expr', v: '20cos(4x)' }], p: [['EP', 'Korrekt svar']],
    h: 'Konstanten 3 försvinner.', s: [R`$f'(x)=5\cdot 4\cos 4x+0=20\cos 4x$`], a: R`$f'(x)=20\cos 4x$` }] },

{ n: 17, i: R`Låt $f(x)=\ln(3+x)-2x$`, parts: [
  { L: 'a', k: 'ln', q: R`Bestäm derivatan till funktionen $f$. Endast svar krävs.`, F: [{ t: 'expr', v: '1/(3+x)-2', d: [-2.5, 3] }], p: [['EP', 'Korrekt svar']],
    h: R`$D\,\ln g(x)=\frac{g'(x)}{g(x)}$ och här är $g'(x)=1$.`, s: [R`$f'(x)=\dfrac{1}{3+x}-2$`], a: R`$f'(x)=\dfrac{1}{3+x}-2$` },
  { L: 'b', k: 'zero', q: R`Lös ekvationen $f'(x)=0$`, F: [{ t: 'num', v: '-5/2', l: R`$x=$` }], p: [['EP', 'Korrekt lösning']],
    h: R`Flytta över 2 och vänd på bråket.`, s: [R`$\dfrac{1}{3+x}=2$`, R`$3+x=\dfrac12$`, R`$x=-\dfrac52$`], a: R`$x=-\dfrac52$` }] },

{ n: 18, i: 'Derivera. Endast svar krävs.', parts: [
  { L: 'a', k: 'exp', q: R`$f(x)=e^{2x}-\sin x$`, F: [{ t: 'expr', v: '2e^(2x)-cos(x)' }], p: [['EP', 'Korrekt svar']],
    h: R`$D\,e^{kx}=ke^{kx}$.`, s: [R`$f'(x)=2e^{2x}-\cos x$`], a: R`$f'(x)=2e^{2x}-\cos x$` },
  { L: 'b', k: 'prod', dup: '2b', q: R`$g(x)=x\cdot e^x$`, F: [{ t: 'expr', v: 'e^x(x+1)', l: R`$g'(x)=$` }], p: [['EP', 'Korrekt svar']],
    h: 'Produktregeln.', s: [R`$g'(x)=e^x+xe^x=e^x(x+1)$`], a: R`$g'(x)=e^x(x+1)$` },
  { L: 'c', k: 'quot', q: R`$h(x)=\dfrac{1}{2x+1}$`, F: [{ t: 'expr', v: '-2/(2x+1)^2', l: R`$h'(x)=$`, d: [0, 3] }], p: [['EP', 'Korrekt svar']],
    h: R`Skriv om till $(2x+1)^{-1}$ eller använd kvotregeln.`, s: [R`$h(x)=(2x+1)^{-1}$`, R`$h'(x)=-1\cdot(2x+1)^{-2}\cdot 2=-\dfrac{2}{(2x+1)^2}$`], a: R`$h'(x)=-\dfrac{2}{(2x+1)^2}$` }] },

{ n: 19, parts: [
  { k: 'zero', q: R`Bestäm konstanten $k$ så att $f'(3)=0$ då $f(x)=\ln x-kx$.`, F: [{ t: 'num', v: '1/3', l: R`$k=$` }],
    p: [['EP', R`Korrekt derivering av $f$, $f'(x)=\frac1x-k$`], ['EPL', R`Med korrekt bestämning av $k$`]],
    h: R`Derivera och sätt in $x=3$.`, s: [R`$f'(x)=\dfrac1x-k$`, R`$f'(3)=\dfrac13-k=0$`, R`$k=\dfrac13$`], a: R`$k=\dfrac13$` }] },

{ n: 20, i: 'Derivera', parts: [
  { L: 'a', k: 'prod', dup: '1b', q: R`$y=x\sin x$`, F: [{ t: 'expr', v: 'sin(x)+x cos(x)', l: R`$y'=$` }], p: [['EP', 'Använder korrekt deriveringsregel'], ['EP', 'Korrekt svar']],
    h: 'Produktregeln.', s: [R`$y'=1\cdot\sin x+x\cos x$`], a: R`$y'=\sin x+x\cos x$` },
  { L: 'b', k: 'prod', q: R`$y=2x\cdot\ln x$`, F: [{ t: 'expr', v: '2ln(x)+2', l: R`$y'=$`, d: [0.2, 4] }], p: [['EP', 'Använder korrekt deriveringsregel'], ['EP', 'Korrekt svar']],
    h: R`Produktregeln med $2x$ och $\ln x$.`, s: [R`$y'=2\cdot\ln x+2x\cdot\dfrac1x$`, R`$=2\ln x+2$`], a: R`$y'=2\ln x+2$` },
  { L: 'c', k: 'quot', q: R`$y=\dfrac{\sin x}{\cos x}$`, F: [{ t: 'expr', v: '1/cos(x)^2', l: R`$y'=$`, d: [-1.2, 1.2] }], p: [['EP', 'Använder korrekt deriveringsregel'], ['EP', 'Korrekt svar']],
    h: R`Kvotregeln. Använd $\sin^2x+\cos^2x=1$ på slutet.`,
    s: [R`$y'=\dfrac{\cos x\cdot\cos x-\sin x\cdot(-\sin x)}{\cos^2x}$`, R`$=\dfrac{\cos^2x+\sin^2x}{\cos^2x}=\dfrac{1}{\cos^2x}$`], a: R`$y'=\dfrac{1}{\cos^2x}$` }] },

{ n: 21, parts: [
  { k: 'value', q: R`Bestäm $f'\!\left(\dfrac{\pi}{2}\right)$ då $f(x)=x-3\cos x$.`, F: [{ t: 'num', v: '4', l: R`$f'\!\left(\frac{\pi}{2}\right)=$` }],
    p: [['EP', 'Godtagbar ansats, t.ex. deriverar funktionen korrekt'], ['EP', 'Med korrekt svar']],
    h: R`$D(-3\cos x)=3\sin x$.`, s: [R`$f'(x)=1+3\sin x$`, R`$f'\!\left(\frac{\pi}{2}\right)=1+3\cdot 1=4$`], a: R`$4$` }] },

{ n: 22, i: 'Derivera. Endast svar krävs.', parts: [
  { L: 'a', k: 'pow', q: R`$f(x)=6\sqrt{x}$`, F: [{ t: 'expr', v: '3/sqrt(x)', d: [0.2, 4] }], p: [['EP', 'Korrekt svar']],
    h: R`$\sqrt x=x^{1/2}$.`, s: [R`$f(x)=6x^{1/2}$`, R`$f'(x)=6\cdot\frac12x^{-1/2}=\dfrac{3}{\sqrt x}$`], a: R`$f'(x)=\dfrac{3}{\sqrt x}$` },
  { L: 'b', k: 'pow', q: R`$g(x)=(3x+1)^5$`, F: [{ t: 'expr', v: '15(3x+1)^4', l: R`$g'(x)=$` }], p: [['EP', 'Korrekt svar']],
    h: 'Inre derivatan är 3.', s: [R`$g'(x)=5(3x+1)^4\cdot 3=15(3x+1)^4$`], a: R`$g'(x)=15(3x+1)^4$` }] },

{ n: 23, i: 'Derivera', parts: [
  { L: 'a', k: 'quot', q: R`$f(x)=\dfrac{\cos x}{2x+1}$`, F: [{ t: 'expr', v: '(-sin(x)(2x+1)-2cos(x))/(2x+1)^2', d: [0, 3] }], p: [['EP', 'Korrekt svar']],
    h: R`Kvotregeln med $\cos x$ i täljaren och $2x+1$ i nämnaren.`,
    s: [R`$f'(x)=\dfrac{-\sin x\cdot(2x+1)-\cos x\cdot 2}{(2x+1)^2}$`, R`$=\dfrac{-(2x+1)\sin x-2\cos x}{(2x+1)^2}$`], a: R`$f'(x)=\dfrac{-(2x+1)\sin x-2\cos x}{(2x+1)^2}$` },
  { L: 'b', k: 'prod', dup: '2b', q: R`$g(x)=x\cdot e^x$`, F: [{ t: 'expr', v: 'e^x(x+1)', l: R`$g'(x)=$` }], p: [['EP', 'Korrekt svar']],
    h: 'Produktregeln.', s: [R`$g'(x)=e^x+xe^x$`], a: R`$g'(x)=e^x+xe^x$` }] },

{ n: 24, i: 'Derivera följande funktioner', parts: [
  { L: 'a', k: 'quot', q: R`$f(x)=\dfrac{1}{x^2+2}$`, F: [{ t: 'expr', v: '-2x/(x^2+2)^2' }], p: [['EP', 'Rätt deriverat']],
    h: R`Skriv om till $(x^2+2)^{-1}$.`, s: [R`$f(x)=(x^2+2)^{-1}$`, R`$f'(x)=-(x^2+2)^{-2}\cdot 2x=-\dfrac{2x}{(x^2+2)^2}$`], a: R`$f'(x)=-\dfrac{2x}{(x^2+2)^2}$` },
  { L: 'b', k: 'ln', q: R`$g(x)=\ln(e^x)$`, F: [{ t: 'expr', v: '1', l: R`$g'(x)=$` }], p: [['EP', 'Rätt deriverat eller rätt förenklat']],
    h: R`$\ln(e^x)=x$.`, s: [R`$g(x)=\ln e^x=x$`, R`$g'(x)=1$`], a: R`$g'(x)=1$` },
  { L: 'c', k: 'quot', q: R`$h(x)=\dfrac{x^2}{\sin x}$`, F: [{ t: 'expr', v: '(2x sin(x)-x^2 cos(x))/sin(x)^2', l: R`$h'(x)=$`, d: [0.3, 2.8] }], p: [['EP', 'Rätt deriverat']],
    h: R`Kvotregeln med $x^2$ i täljaren och $\sin x$ i nämnaren.`, s: [R`$h'(x)=\dfrac{2x\cdot\sin x-x^2\cdot\cos x}{\sin^2x}$`], a: R`$h'(x)=\dfrac{2x\sin x-x^2\cos x}{\sin^2x}$` },
  { L: 'd', k: 'quot', q: R`$k(x)=\dfrac{e^x}{4x^5}$`, F: [{ t: 'expr', v: 'e^x(x-5)/(4x^6)', l: R`$k'(x)=$`, d: [0.3, 3] }], p: [['EP', 'Rätt deriverat'], ['CPL', 'Förenklat']],
    h: R`Kvotregeln. Bryt sedan ut $4x^4e^x$ och förkorta.`,
    s: [R`$k'(x)=\dfrac{e^x\cdot4x^5-e^x\cdot20x^4}{16x^{10}}$`, R`$=\dfrac{4x^4e^x(x-5)}{16x^{10}}$`, R`$=\dfrac{e^x(x-5)}{4x^6}$`], a: R`$k'(x)=\dfrac{e^x(x-5)}{4x^6}$` }] },

{ n: 25, i: 'Derivera', parts: [
  { L: 'a', k: 'ln', q: R`$f(x)=3\ln 2x$`, F: [{ t: 'expr', v: '3/x', d: [0.2, 4] }], p: [['EP', 'Korrekt svar']],
    h: R`$D\,\ln 2x=\frac{2}{2x}=\frac1x$.`, s: [R`$f'(x)=3\cdot\dfrac{2}{2x}=\dfrac3x$`], a: R`$f'(x)=\dfrac3x$` },
  { L: 'b', k: 'pow', q: R`$g(x)=(3x+7)^4$`, F: [{ t: 'expr', v: '12(3x+7)^3', l: R`$g'(x)=$`, d: [-3, -1.5] }], p: [['EP', 'Korrekt svar']],
    h: 'Inre derivatan är 3.', s: [R`$g'(x)=4(3x+7)^3\cdot3=12(3x+7)^3$`], a: R`$g'(x)=12(3x+7)^3$` },
  { L: 'c', k: 'prod', q: R`$h(x)=x^2e^{3x}$`, F: [{ t: 'expr', v: 'x e^(3x)(2+3x)', l: R`$h'(x)=$`, d: [-1, 1] }], p: [['EP', 'Korrekt svar']],
    h: R`Produktregeln. $D\,e^{3x}=3e^{3x}$.`, s: [R`$h'(x)=2x\cdot e^{3x}+x^2\cdot3e^{3x}$`, R`$=xe^{3x}(2+3x)$`], a: R`$h'(x)=xe^{3x}(2+3x)$` },
  { L: 'd', k: 'trig', q: R`$p(x)=\cos^2 3x$`, F: [{ t: 'expr', v: '-6sin(3x)cos(3x)', l: R`$p'(x)=$` }], p: [['CP', 'Korrekt svar']],
    h: R`$\cos^2 3x=(\cos 3x)^2$. Kedjeregeln två gånger.`, s: [R`$p(x)=(\cos 3x)^2$`, R`$p'(x)=2\cos 3x\cdot(-\sin 3x)\cdot 3$`, R`$=-6\sin 3x\cos 3x$`], a: R`$p'(x)=-6\sin 3x\cos 3x$` }] },

{ n: 26, i: 'Derivera', parts: [
  { L: 'a', k: 'exp', q: R`$f(x)=4e^{2x}-8x$`, F: [{ t: 'expr', v: '8e^(2x)-8' }], p: [['EP', 'Korrekt svar']],
    h: R`$D\,e^{2x}=2e^{2x}$.`, s: [R`$f'(x)=4\cdot2e^{2x}-8=8e^{2x}-8$`], a: R`$f'(x)=8e^{2x}-8$` },
  { L: 'b', k: 'trig', q: R`$g(x)=\sin 4x+\cos x$`, F: [{ t: 'expr', v: '4cos(4x)-sin(x)', l: R`$g'(x)=$` }], p: [['EP', 'Korrekt svar']],
    h: 'Derivera termerna var för sig.', s: [R`$g'(x)=4\cos 4x-\sin x$`], a: R`$g'(x)=4\cos 4x-\sin x$` },
  { L: 'c', k: 'exp', q: R`$h(x)=e^{\sin x}$`, F: [{ t: 'expr', v: 'cos(x)e^(sin(x))', l: R`$h'(x)=$` }], p: [['CP', 'Korrekt svar']],
    h: R`$D\,e^{g(x)}=g'(x)e^{g(x)}$.`, s: [R`Inre funktion $\sin x$ med derivatan $\cos x$.`, R`$h'(x)=\cos x\cdot e^{\sin x}$`], a: R`$h'(x)=\cos x\,e^{\sin x}$` }] },

{ n: 27, parts: [
  { k: 'extrema', q: R`Visa att funktionen $f(x)=2\sin 3x+\cos x-6x$ har en maximipunkt för $x=0$.`,
    F: [{ t: 'expr', v: '6cos(3x)-sin(x)-6', l: R`$f'(x)=$` }],
    p: [['EP', R`Godtagbar ansats, t.ex. bestämmer $f'(x)$ korrekt`], ['EP', R`Med godtagbar fortsättning, visar att $f'(0)=0$`], ['CP', 'Med godtagbar verifiering av att extrempunkten är en maximipunkt']],
    h: R`Visa först att $f'(0)=0$. Använd sedan $f''(0)$ för att visa att det är ett maximum.`,
    s: [R`$f'(x)=6\cos 3x-\sin x-6$`, R`$f'(0)=6\cdot1-0-6=0$, alltså en möjlig extrempunkt.`, R`$f''(x)=-18\sin 3x-\cos x$`, R`$f''(0)=0-1=-1<0$, alltså en maximipunkt.`],
    a: R`$f'(0)=0$ och $f''(0)=-1<0$, alltså maximipunkt.` }] },

{ n: 28, i: R`Bestäm $f'(x)$ om`, parts: [
  { L: 'a', k: 'trig', q: R`$f(x)=4\cos 3x$`, F: [{ t: 'expr', v: '-12sin(3x)' }], p: [['EP', 'Korrekt svar']],
    h: 'Inre derivatan är 3.', s: [R`$f'(x)=4\cdot(-3\sin 3x)=-12\sin 3x$`], a: R`$f'(x)=-12\sin 3x$` },
  { L: 'b', k: 'pow', q: R`$f(x)=(3-2x)^6$`, F: [{ t: 'expr', v: '-12(3-2x)^5', d: [1, 2] }], p: [['EP', 'Korrekt svar']],
    h: R`Inre derivatan är $-2$.`, s: [R`$f'(x)=6(3-2x)^5\cdot(-2)=-12(3-2x)^5$`], a: R`$f'(x)=-12(3-2x)^5$` },
  { L: 'c', k: 'prod', q: R`$f(x)=x^2\cdot e^{3x}$`, F: [{ t: 'expr', v: '2x e^(3x)+3x^2 e^(3x)', d: [-1, 1] }], p: [['CP', 'Korrekt svar']],
    h: R`Samma som 25c.`, s: [R`$f'(x)=2xe^{3x}+x^2\cdot3e^{3x}$`, R`$=xe^{3x}(2+3x)$`],
    a: R`$f'(x)=2xe^{3x}+3x^2e^{3x}=xe^{3x}(2+3x)$`, note: R`Lösningsförslaget har fel faktor här. Rätt är $xe^{3x}(2+3x)$.` }] },

{ n: 29, parts: [
  { k: 'extrema', q: R`Funktionen $f(x)=\ln x-x$ är definierad för $x>0$ och har exakt en extrempunkt. Bestäm extrempunktens $x$-koordinat och undersök om det är en maximi- eller minimipunkt.`,
    F: [{ t: 'num', v: '1', l: R`$x=$` }, { t: 'choice', o: ['Maximipunkt', 'Minimipunkt', 'Terrasspunkt'], v: 0, l: 'Karaktär' }],
    p: [['EP', 'Godtagbar ansats, t.ex. bestämmer derivatans nollställe korrekt'], ['ER', 'Med i övrigt godtagbar lösning med korrekt svar'], ['CK', 'Lösningen går att följa, är välstrukturerad och använder matematiska symboler korrekt']],
    h: R`Lös $f'(x)=0$. Kolla tecknet på $f''$.`,
    s: [R`$f'(x)=\dfrac1x-1=0$ ger $x=1$.`, R`$f''(x)=-\dfrac{1}{x^2}$, så $f''(1)=-1<0$.`, R`Alltså en maximipunkt för $x=1$.`], a: R`$x=1$, maximipunkt` }] },

{ n: 30, i: R`Funktionen $f$ ges av $f(x)=-x^3\cdot\ln x^3$.`, parts: [
  { L: 'a', k: 'tangent', q: R`Bestäm ekvationen för den tangent som tangerar $f$ i punkten $(1,\,0)$.`, F: [{ t: 'expr', v: '-3x+3', l: R`$y=$` }],
    p: [['EPL', R`Godtagbar ansats, t.ex. deriverar korrekt, $f'(x)=-3x^2(3\ln x+1)$`], ['EP', R`Med godtagbar fortsättning, t.ex. bestämmer $k=-3$`], ['EP', 'Med i övrigt godtagbar lösning och korrekt svar']],
    h: R`Skriv om $\ln x^3=3\ln x$, så $f(x)=-3x^3\ln x$. Produktregeln.`,
    s: [R`$f(x)=-3x^3\ln x$`, R`$f'(x)=-9x^2\ln x-3x^3\cdot\dfrac1x=-3x^2(3\ln x+1)$`, R`$k=f'(1)=-3(0+1)=-3$`, R`$y-0=-3(x-1)$ ger $y=-3x+3$`], a: R`$y=-3x+3$` },
  { L: 'b', k: 'extrema', q: 'Funktionen har en extrempunkt. Bestäm koordinaterna för den exakt och ange dess karaktär.',
    F: [{ t: 'num', v: 'e^(-1/3)', l: R`$x=$` }, { t: 'num', v: '1/e', l: R`$y=$` }, { t: 'choice', o: ['Maximipunkt', 'Minimipunkt', 'Terrasspunkt'], v: 0, l: 'Karaktär' }],
    p: [['EB', R`Godtagbar ansats, t.ex. sätter $f'(x)=0$`], ['CP', R`Löser ekvationen och konstaterar att bara $x=e^{-1/3}$ ger en extrempunkt, eftersom $f$ inte är definierad för $x=0$`], ['CB', 'Med korrekt koordinat och lämplig metod för att visa att det är en maximipunkt']],
    h: R`Sätt $-3x^2(3\ln x+1)=0$. Faktorn $x^2$ ger $x=0$, som inte ligger i definitionsmängden.`,
    s: [R`$-3x^2(3\ln x+1)=0$`, R`$x=0$ duger inte ($\ln 0$ är inte definierat). Kvar: $3\ln x+1=0$, alltså $\ln x=-\frac13$ och $x=e^{-1/3}$.`,
      R`$f(e^{-1/3})=-e^{-1}\cdot\ln e^{-1}=-e^{-1}\cdot(-1)=\dfrac1e$`, R`Teckentabell: $f'>0$ till vänster (t.ex. $x=0{,}5$) och $f'<0$ till höger (t.ex. $x=1$). Alltså maximipunkt.`],
    a: R`$\left(e^{-1/3},\ \dfrac1e\right)$, maximipunkt` },
  { L: 'c', k: 'extrema', q: R`Ange definitions- och värdemängd för funktionen $f$. Endast svar krävs.`, F: [],
    p: [['CB', 'Korrekt definitions- och värdemängd']],
    h: R`$\ln x^3$ kräver $x>0$. Största värdet fick du i b.`, s: [R`$D_f:\ x>0$`, R`Största värdet är $\frac1e$ och $f$ går mot $-\infty$, så $V_f:\ y\le\dfrac1e$.`], a: R`$D_f:\ x>0$ och $V_f:\ y\le\dfrac1e$` }] },

{ n: 31, parts: [
  { k: 'prod', q: R`Bestäm derivatan av funktionen $f(x)=(2x-1)e^x$.`, F: [{ t: 'expr', v: 'e^x(2x+1)' }],
    p: [['EB', 'Visat förståelse för derivering av produkt'], ['CP', 'Med redovisat godtagbar bestämning av derivatan']],
    h: R`Produktregeln med $2x-1$ och $e^x$.`, s: [R`$f'(x)=2\cdot e^x+(2x-1)\cdot e^x$`, R`$=e^x(2+2x-1)=e^x(2x+1)$`], a: R`$f'(x)=e^x(2x+1)$` }] },

{ n: 32, parts: [
  { k: 'zero', q: R`Funktionen $f$ definieras genom $f(x)=x\cdot e^x$. Lös ekvationen $f'(x)=0$.`, F: [{ t: 'num', v: '-1', l: R`$x=$` }],
    p: [['EP', R`Korrekt derivering, $f'(x)=xe^x+e^x$`], ['CP', 'Med korrekt lösning av ekvationen']],
    h: R`Bryt ut $e^x$. Den faktorn kan aldrig bli noll.`, s: [R`$f'(x)=e^x(x+1)$`, R`$e^x>0$, så $x+1=0$`, R`$x=-1$`], a: R`$x=-1$` }] },

{ n: 33, parts: [
  { k: 'simp', q: R`Derivera $f(x)=5x^2\cdot\ln x^2$, förenkla så långt möjligt och svara i faktoriserad form.`, F: [{ t: 'expr', v: '10x(2ln(x)+1)', d: [0.2, 4] }],
    p: [['EP', 'Godtagbar ansats, t.ex. deriverar med produktregeln'], ['CP', 'Med i övrigt godtagbar lösning och korrekt faktoriserat svar']],
    h: R`Produktregeln. $D\,\ln x^2=\frac{2x}{x^2}=\frac2x$.`,
    s: [R`$f'(x)=10x\cdot\ln x^2+5x^2\cdot\dfrac2x$`, R`$=10x\ln x^2+10x$`, R`$=10x(\ln x^2+1)=10x(2\ln x+1)$`],
    a: R`$f'(x)=10x(\ln x^2+1)=10x(2\ln x+1)$`, note: 'Rättningen kollar att värdet stämmer, inte att svaret är faktoriserat. Det får du kolla själv.' }] },

{ n: 34, parts: [
  { k: 'simp', q: R`Derivera $f(x)=3\ln x\cdot\ln 4x+e^{3x}$ och förenkla så långt möjligt.`, F: [{ t: 'expr', v: '6ln(2x)/x+3e^(3x)', d: [0.3, 2] }],
    p: [['EP', 'Godtagbar ansats, t.ex. deriverar korrekt'], ['CP', 'Med i övrigt godtagbar lösning och korrekt förenklat svar']],
    h: R`Produktregeln på $3\ln x\cdot\ln 4x$. Slå ihop logaritmerna på slutet.`,
    s: [R`$f'(x)=\dfrac3x\ln 4x+3\ln x\cdot\dfrac1x+3e^{3x}$`, R`$=\dfrac3x(\ln 4x+\ln x)+3e^{3x}=\dfrac3x\ln 4x^2+3e^{3x}$`, R`$\ln 4x^2=\ln(2x)^2=2\ln 2x$, så $f'(x)=\dfrac6x\ln 2x+3e^{3x}$`],
    a: R`$f'(x)=\dfrac6x\ln 2x+3e^{3x}$`, note: 'Rättningen kollar att värdet stämmer, inte hur förenklat svaret är.' }] },

{ n: 35, parts: [
  { k: 'second', q: R`Funktionen $f$ är definierad genom $f(x)=x^2-\sin 3x$. Bestäm det största värde som andraderivatan $f''(x)$ kan anta.`, F: [{ t: 'num', v: '11', l: 'Största värde =' }],
    p: [['EP', R`Korrekt bestämning av $f''(x)=2+9\sin 3x$`], ['CR', 'Med godtagbar motivering och korrekt svar']],
    h: R`Ta fram $f''$. Hur stort kan $\sin 3x$ bli?`, s: [R`$f'(x)=2x-3\cos 3x$`, R`$f''(x)=2+9\sin 3x$`, R`$\sin 3x\le1$, så största värdet är $2+9=11$`], a: R`$11$` }] },

{ n: 36, parts: [
  { k: 'second', dup: '12', q: R`Förenkla $f(x)+f''(x)$ om $f(x)=4\sin 3x-5\cos x$.`, F: [{ t: 'expr', v: '-32sin(3x)', l: R`$f(x)+f''(x)=$` }],
    p: [['EP', R`Redovisat korrekt bestämning av $f''$`], ['CP', 'Korrekt förenkling']],
    h: 'Samma uppgift som 12.', s: [R`$f''(x)=-36\sin 3x+5\cos x$`, R`$f+f''=-32\sin 3x$`], a: R`$-32\sin 3x$` }] },

{ n: 37, i: 'Derivera. Endast svar krävs.', parts: [
  { L: 'a', k: 'trig', q: R`$f(x)=\sin 2x-\sin x$`, F: [{ t: 'expr', v: '2cos(2x)-cos(x)' }], p: [['EP', 'Korrekt svar']],
    h: 'Termvis. Inre derivatan av 2x är 2.', s: [R`$f'(x)=2\cos 2x-\cos x$`], a: R`$f'(x)=2\cos 2x-\cos x$` },
  { L: 'b', k: 'ln', q: R`$g(x)=\ln(2x+1)$`, F: [{ t: 'expr', v: '2/(2x+1)', l: R`$g'(x)=$`, d: [0, 3] }], p: [['CP', 'Korrekt svar']],
    h: R`$D\,\ln g=\frac{g'}{g}$.`, s: [R`$g'(x)=\dfrac{2}{2x+1}$`], a: R`$g'(x)=\dfrac{2}{2x+1}$` }] },

{ n: 38, parts: [
  { k: 'tangent', q: R`Bestäm ekvationen för tangenten till kurvan $y=\sin ax-\cos x$ i den punkt där $x=0$.`, F: [{ t: 'expr', v: 'a x-1', l: R`$y=$`, vars: ['x', 'a'] }],
    p: [['EB', R`Godtagbar ansats, t.ex. bestämmer $m=-1$`], ['CP', 'Med korrekt svar']],
    h: R`$a$ är en konstant. Räkna ut $y(0)$ och $y'(0)$.`, s: [R`$y(0)=\sin 0-\cos 0=-1$, alltså $m=-1$`, R`$y'=a\cos ax+\sin x$, så $k=y'(0)=a$`, R`$y=ax-1$`], a: R`$y=ax-1$` }] },

{ n: 39, i: 'Derivera funktionerna. Endast svar krävs.', parts: [
  { L: 'a', k: 'trig', q: R`$f(x)=\sin 2x+\cos x$`, F: [{ t: 'expr', v: '2cos(2x)-sin(x)' }], p: [['EP', 'Korrekt svar']],
    h: 'Termvis.', s: [R`$f'(x)=2\cos 2x-\sin x$`], a: R`$f'(x)=2\cos 2x-\sin x$` },
  { L: 'b', k: 'ln', dup: '37b', q: R`$g(x)=\ln(2x+1)$`, F: [{ t: 'expr', v: '2/(2x+1)', l: R`$g'(x)=$`, d: [0, 3] }], p: [['CP', 'Korrekt svar']],
    h: 'Samma som 37b.', s: [R`$g'(x)=\dfrac{2}{2x+1}$`], a: R`$g'(x)=\dfrac{2}{2x+1}$` }] },

{ n: 40, parts: [
  { k: 'zero', q: R`Funktionen $f$ är definierad genom $f(x)=3x+\cos 2x$. Bestäm eventuella nollställen till derivatan $f'(x)$ och tolka vad derivatan säger om funktionens utseende.`,
    F: [{ t: 'expr', v: '3-2sin(2x)' }, { t: 'choice', o: [R`Inga nollställen, $f$ är växande för alla $x$`, R`Nollställen finns, $f$ har extrempunkter`, R`Inga nollställen, $f$ är avtagande för alla $x$`], v: 0, l: 'Slutsats' }],
    p: [['EP', 'Bestämmer korrekt derivata'], ['CR', R`Drar slutsatsen att det inte finns några extrempunkter och att $f$ är växande för alla $x$`]],
    h: R`Hur liten kan $3-2\sin 2x$ bli?`, s: [R`$f'(x)=3-2\sin 2x$`, R`$\sin 2x\le1$, så $f'(x)\ge3-2=1>0$`, R`Derivatan har inga nollställen. $f$ saknar extrempunkter och är växande för alla $x$.`],
    a: R`Inga nollställen. $f'(x)\ge1>0$, så $f$ är växande och saknar extrempunkter.` }] },

{ n: 41, parts: [
  { k: 'zero', q: R`Bestäm samtliga lösningar till ekvationen $f'(x)=0$ i intervallet $0\le x\le\pi$ då $f(x)=2x+\cos 4x$.`,
    F: [{ t: 'list', v: ['pi/24', '5pi/24', '13pi/24', '17pi/24'], l: R`$x=$`, ph: 'π/24; 5π/24; …' }],
    p: [['EP', 'Godtagbar ansats, t.ex. deriverar och sätter derivatan lika med 0'], ['CP', 'Godtagbar bestämning av minst två lösningar'], ['CP', 'Godtagbar bestämning av samtliga lösningar']],
    h: R`$\sin 4x=\frac12$ har två lösningsserier. Perioden för $x$ blir $\frac{2\pi}{4}=\frac{\pi}{2}$.`,
    s: [R`$f'(x)=2-4\sin 4x=0$ ger $\sin 4x=\dfrac12$`, R`$4x=\dfrac{\pi}{6}+n\cdot2\pi$ eller $4x=\dfrac{5\pi}{6}+n\cdot2\pi$`, R`$x=\dfrac{\pi}{24}+n\cdot\dfrac{\pi}{2}$ eller $x=\dfrac{5\pi}{24}+n\cdot\dfrac{\pi}{2}$`, R`I intervallet: $\dfrac{\pi}{24},\ \dfrac{5\pi}{24},\ \dfrac{13\pi}{24},\ \dfrac{17\pi}{24}$`],
    a: R`$x=\dfrac{\pi}{24},\ \dfrac{5\pi}{24},\ \dfrac{13\pi}{24},\ \dfrac{17\pi}{24}$` }] },

{ n: 42, parts: [
  { k: 'extrema', q: R`Bestäm koordinaterna för eventuella lokala maximi- och minimipunkter på grafen till $f(x)=\dfrac{x^2-5x+12}{x+3}$. Bestäm också karaktär för respektive punkt.`,
    F: [{ t: 'num', v: '-9', l: R`Maximipunkt $x=$` }, { t: 'num', v: '-23', l: R`Maximipunkt $y=$` }, { t: 'num', v: '3', l: R`Minimipunkt $x=$` }, { t: 'num', v: '1', l: R`Minimipunkt $y=$` }],
    p: [['EP', 'Godtagbar ansats, deriverar huvudsakligen korrekt'], ['CP', 'Korrekt derivering'], ['CB', R`Med godtagbar fortsättning, bestämmer $x_1=-9$ och $x_2=3$`], ['CP', 'Bestämmer koordinaterna korrekt och verifierar dem']],
    h: R`Kvotregeln. Täljaren i derivatan blir en andragradsfunktion som du sätter lika med 0.`,
    s: [R`$f'(x)=\dfrac{(2x-5)(x+3)-(x^2-5x+12)}{(x+3)^2}=\dfrac{x^2+6x-27}{(x+3)^2}$`, R`$x^2+6x-27=0$ ger $x=-3\pm\sqrt{9+27}=-3\pm6$, alltså $x=-9$ eller $x=3$`,
      R`$f(-9)=\dfrac{81+45+12}{-6}=-23$ och $f(3)=\dfrac{9-15+12}{6}=1$`, R`Teckentabell för täljaren $(x+9)(x-3)$: $+$ före $-9$, $-$ mellan, $+$ efter 3. Max i $(-9,-23)$, min i $(3,1)$.`],
    a: R`Maximipunkt $(-9,\,-23)$ och minimipunkt $(3,\,1)$` }] },

{ n: 43, parts: [
  { k: 'extrema', q: R`Bestäm koordinaterna för eventuella lokala maximi- och minimipunkter på grafen till $f(x)=\dfrac{x^2+4x+7}{2x+6}$. Bestäm också karaktär för respektive punkt.`,
    F: [{ t: 'num', v: '-5', l: R`Maximipunkt $x=$` }, { t: 'num', v: '-3', l: R`Maximipunkt $y=$` }, { t: 'num', v: '-1', l: R`Minimipunkt $x=$` }, { t: 'num', v: '1', l: R`Minimipunkt $y=$` }],
    p: [['EP', 'Godtagbar ansats, deriverar huvudsakligen korrekt'], ['CP', 'Korrekt derivering'], ['CB', R`Med godtagbar fortsättning, bestämmer $x_1=-5$ och $x_2=-1$`], ['CP', 'Bestämmer koordinaterna korrekt och verifierar dem']],
    h: 'Kvotregeln. Sätt täljaren i derivatan lika med 0.',
    s: [R`$f'(x)=\dfrac{(2x+4)(2x+6)-2(x^2+4x+7)}{(2x+6)^2}=\dfrac{2x^2+12x+10}{(2x+6)^2}$`, R`$2(x^2+6x+5)=0$ ger $x=-5$ eller $x=-1$`,
      R`$f(-5)=\dfrac{25-20+7}{-4}=-3$ och $f(-1)=\dfrac{1-4+7}{4}=1$`, R`Täljaren $2(x+5)(x+1)$ byter tecken från $+$ till $-$ vid $-5$ (max) och från $-$ till $+$ vid $-1$ (min).`],
    a: R`Maximipunkt $(-5,\,-3)$ och minimipunkt $(-1,\,1)$` }] },

{ n: 44, parts: [
  { k: 'quot', q: R`Derivera funktionen $f(x)=\dfrac{\ln x}{x}$ och bestäm derivatans nollställe.`,
    F: [{ t: 'expr', v: '(1-ln(x))/x^2', d: [0.3, 4] }, { t: 'num', v: 'e', l: R`Nollställe $x=$` }],
    p: [['CP', 'Korrekt derivering av funktionen'], ['CP', 'Med godtagbar bestämning av derivatans nollställe']],
    h: R`Kvotregeln. Ett bråk är noll när täljaren är noll.`, s: [R`$f'(x)=\dfrac{\frac1x\cdot x-\ln x\cdot1}{x^2}=\dfrac{1-\ln x}{x^2}$`, R`$1-\ln x=0$ ger $\ln x=1$, alltså $x=e$`],
    a: R`$f'(x)=\dfrac{1-\ln x}{x^2}$, nollställe $x=e$` }] },

{ n: 45, parts: [
  { k: 'quot', q: R`Derivera $f(x)=\dfrac{5\ln x}{\ln 2x}$ och förenkla så långt möjligt.`, F: [{ t: 'expr', v: '5ln(2)/(x(ln(2x))^2)', d: [0.7, 4] }],
    p: [['CP', 'Godtagbar ansats, t.ex. deriverar korrekt med kvotregeln'], ['CP', 'Med i övrigt godtagbar lösning och korrekt förenklat uttryck']],
    h: R`$D\,\ln 2x=\frac1x$. Använd $\ln 2x-\ln x=\ln 2$ på slutet.`,
    s: [R`$f'(x)=\dfrac{\frac5x\ln 2x-5\ln x\cdot\frac1x}{(\ln 2x)^2}$`, R`$=\dfrac{5(\ln 2x-\ln x)}{x(\ln 2x)^2}=\dfrac{5\ln 2}{x(\ln 2x)^2}$`], a: R`$f'(x)=\dfrac{5\ln 2}{x(\ln 2x)^2}=\dfrac{\ln 32}{x(\ln 2x)^2}$` }] },

{ n: 46, i: 'Derivera följande funktioner. Endast svar krävs.', parts: [
  { L: 'a', k: 'trig', q: R`$f(x)=3\sin 3x$`, F: [{ t: 'expr', v: '9cos(3x)' }], p: [['EP', 'Korrekt deriverat']],
    h: 'Inre derivatan är 3.', s: [R`$f'(x)=9\cos 3x$`], a: R`$f'(x)=9\cos 3x$` },
  { L: 'b', k: 'prod', q: R`$g(x)=x\cdot\cos x$`, F: [{ t: 'expr', v: 'cos(x)-x sin(x)', l: R`$g'(x)=$` }], p: [['CP', 'Korrekt deriverat']],
    h: 'Produktregeln.', s: [R`$g'(x)=1\cdot\cos x+x\cdot(-\sin x)=\cos x-x\sin x$`], a: R`$g'(x)=\cos x-x\sin x$` },
  { L: 'c', k: 'exp', q: R`$h(x)=\dfrac12e^{-x^2}$`, F: [{ t: 'expr', v: '-x e^(-x^2)', l: R`$h'(x)=$` }], p: [['AP', 'Korrekt deriverat']],
    h: R`Inre derivatan av $-x^2$ är $-2x$.`, s: [R`$h'(x)=\dfrac12\cdot(-2x)\,e^{-x^2}=-xe^{-x^2}$`], a: R`$h'(x)=-xe^{-x^2}$` }] },

{ n: 47, parts: [
  { k: 'maxmin', q: R`Bestäm med hjälp av derivata det minsta värdet till funktionen $f(x)=\dfrac{2\sin 3x}{3}-x$ i intervallet $1\le x\le2$. Svara exakt.`, F: [{ t: 'num', v: '-sqrt(3)/3-5pi/9', exact: true, l: 'Minsta värde =' }],
    p: [['CP', R`Godtagbar ansats, t.ex. deriverar korrekt och sätter $f'(x)=0$`], ['CB', 'Godtagbar fortsättning, t.ex. bestämmer derivatans nollställen korrekt'], ['CPL', 'Korrekt svar med godtagbar lösning']],
    h: R`$f'(x)=2\cos 3x-1$. Bara en lösning ligger i intervallet. Jämför med ändpunkterna.`,
    s: [R`$f'(x)=2\cos 3x-1=0$ ger $\cos 3x=\dfrac12$`, R`$3x=\pm\dfrac{\pi}{3}+n\cdot2\pi$, alltså $x=\pm\dfrac{\pi}{9}+n\cdot\dfrac{2\pi}{3}$`, R`Bara $x=\dfrac{5\pi}{9}\approx1{,}75$ ligger i intervallet. $f''(x)=-6\sin 3x$ och $f''\!\left(\frac{5\pi}{9}\right)=3\sqrt3>0$, så det är en minimipunkt.`,
      R`$f\!\left(\frac{5\pi}{9}\right)=\dfrac23\sin\dfrac{5\pi}{3}-\dfrac{5\pi}{9}=-\dfrac{\sqrt3}{3}-\dfrac{5\pi}{9}\approx-2{,}32$`, R`Ändpunkterna: $f(1)\approx-0{,}91$ och $f(2)\approx-2{,}19$. Båda är större, så minsta värdet är $-\dfrac{\sqrt3}{3}-\dfrac{5\pi}{9}$.`],
    a: R`$-\dfrac{\sqrt3}{3}-\dfrac{5\pi}{9}$`, note: 'Lösningsförslaget kollar inte ändpunkterna. Gör det på provet.' }] },

{ n: 48, fig: 'f48', i: R`Figuren visar graferna till $y=g(x)$ och $y=f(x)$. Funktionen $h$ ges av $h(x)=f(g(x))$. Använd figuren.`, parts: [
  { L: 'a', k: 'chain', q: R`Bestäm $h(0)$.`, F: [{ t: 'num', v: '1', l: R`$h(0)=$` }], p: [['EPL', 'Godtagbar lösning']],
    h: R`Läs först av $g(0)$ och sätt in det i $f$.`, s: [R`$g(0)=2$`, R`$h(0)=f(g(0))=f(2)=1$`], a: R`$h(0)=1$` },
  { L: 'b', k: 'chain', q: R`Bestäm $h'(0)$.`, F: [{ t: 'num', v: '-1', l: R`$h'(0)=$` }],
    p: [['CP', R`Godtagbar ansats, t.ex. visar att $h'(0)=f'(g(0))\cdot g'(0)$`], ['CPL', 'Med i övrigt godtagbar lösning'], ['AP', 'Utgår från kedjeregeln och hämtar nödvändig information från figuren'], ['APL', 'Och löser problemet med korrekt svar']],
    h: R`Kedjeregeln: $h'(0)=f'(g(0))\cdot g'(0)$. Lutningarna läser du av med tangenter.`,
    s: [R`$h'(0)=f'(g(0))\cdot g'(0)=f'(2)\cdot g'(0)$`, R`Tangenten till $g$ i $x=0$ har lutningen $g'(0)\approx2$.`, R`Tangenten till $f$ i $x=2$ har lutningen $f'(2)\approx-0{,}5$.`, R`$h'(0)\approx-0{,}5\cdot2=-1$`], a: R`$h'(0)=-1$` }] },

{ n: 49, parts: [
  { k: 'zero', q: R`Bestäm med hjälp av derivata konstanten $a$ så att $f(x)=x^2\cdot e^{ax}$ får ett lokalt maximum då $x=2$.`, F: [{ t: 'num', v: '-1', l: R`$a=$` }],
    p: [['CP', R`Godtagbar ansats, t.ex. deriverar korrekt, $f'(x)=2xe^{ax}+ax^2e^{ax}$`], ['CP', R`Med korrekt bestämning av $a$`], ['AP', 'Med verifiering av maximum']],
    h: R`Sätt $f'(2)=0$. Visa sedan att det verkligen blir ett maximum.`,
    s: [R`$f'(x)=2xe^{ax}+ax^2e^{ax}=xe^{ax}(2+ax)$`, R`$f'(2)=2e^{2a}(2+2a)=0$ ger $a=-1$`, R`Med $a=-1$: $f'(x)=xe^{-x}(2-x)$. Den är positiv strax före 2 och negativ strax efter, så det är ett maximum.`], a: R`$a=-1$` }] },

{ n: 50, parts: [
  { k: 'chain', q: R`Funktionerna $f$ och $g$ är deriverbara. Man bildar $h(x)=(f(x))^2+(g(x))^2$. Det gäller att $f(0)=2$, $g(0)=1$, $f'(x)=g(x)$ och $g'(x)=-f(x)$. Bestäm $h'(x)$ och använd resultatet till att visa att $h(x)=5$ för alla $x$.`, F: [],
    p: [['CPL', R`Korrekt bestämning av $h'(x)$`], ['CPL', R`Och visat att $h'(x)=0$`], ['AR', R`Motiverat att $h(x)$ är konstant`], ['APL', R`Visat att $h(x)=5$`]],
    h: R`Kedjeregeln: $D\,(f(x))^2=2f(x)f'(x)$. Ersätt sedan $f'$ och $g'$.`,
    s: [R`$h'(x)=2f(x)f'(x)+2g(x)g'(x)$`, R`$=2f(x)g(x)+2g(x)(-f(x))=0$`, R`Derivatan är 0 för alla $x$, så $h$ är konstant.`, R`$h(0)=2^2+1^2=5$, alltså $h(x)=5$ för alla $x$.`],
    a: R`$h'(x)=0$, så $h$ är konstant och $h(x)=h(0)=5$` }] },

{ n: 51, fig: 'f51', parts: [
  { k: 'chain', q: R`Figurerna visar kurvorna $y=p(x)$ och $y=q(x)$ samt tangenterna till dem för $x=2$. Låt $r(x)=p(x)\cdot q(x)$ och bestäm $r'(2)$.`, F: [{ t: 'num', v: '-3', l: R`$r'(2)=$` }],
    p: [['AB', R`Godtagbar ansats, t.ex. $r'(2)=p(2)q'(2)+p'(2)q(2)$`], ['APL', 'Med i övrigt godtagbar lösning med godtagbart svar']],
    h: R`Produktregeln i punkten. Läs av $p(2)$, $q(2)$ och tangenternas lutningar.`,
    s: [R`$p(2)=3$ och tangenten genom $(0,-1)$ och $(2,3)$ ger $p'(2)=2$`, R`$q(2)=-1$ och tangenten genom $(-1,0)$ och $(2,-1)$ ger $q'(2)=-\frac13$`, R`$r'(2)=p'(2)q(2)+p(2)q'(2)=2\cdot(-1)+3\cdot\left(-\frac13\right)=-3$`], a: R`$r'(2)=-3$` }] },

{ n: 52, parts: [
  { k: 'chain', q: R`Ange en funktion $f$ som har derivatan $f'(x)=24x(x^2+1)^5$. Endast svar krävs.`, F: [{ t: 'anti', v: '24x(x^2+1)^5', l: R`$f(x)=$`, d: [-1.2, 1.2] }], p: [['APL', 'Korrekt svar']],
    h: R`Gissa $(x^2+1)^6$ och derivera. Justera sedan konstanten framför.`, s: [R`$D\,(x^2+1)^6=6(x^2+1)^5\cdot2x=12x(x^2+1)^5$`, R`Vi vill ha $24x(x^2+1)^5$, alltså dubbelt så mycket.`, R`$f(x)=2(x^2+1)^6$ (plus valfri konstant)`], a: R`T.ex. $f(x)=2(x^2+1)^6$` }] },

{ n: 53, parts: [
  { k: 'maxmin', q: R`Vilket är det minsta värde $6\sin x\cos x+1$ kan anta?`, F: [{ t: 'num', v: '-2', l: 'Minsta värde =' }], p: [['AB', 'Korrekt svar']],
    h: R`$\sin 2x=2\sin x\cos x$ (formelbladet).`, s: [R`$6\sin x\cos x=3\cdot2\sin x\cos x=3\sin 2x$`, R`$3\sin 2x+1$ är minst när $\sin 2x=-1$: $-3+1=-2$`], a: R`$-2$` }] },

{ n: 54, parts: [
  { k: 'maxmin', q: R`Vilket är det största värde $3-4\sin x\cos x$ kan anta?`, F: [{ t: 'num', v: '5', l: 'Största värde =' }], p: [['AB', 'Korrekt svar']],
    h: R`Skriv om med $\sin 2x$.`, s: [R`$4\sin x\cos x=2\sin 2x$`, R`$3-2\sin 2x$ är störst när $\sin 2x=-1$: $3+2=5$`], a: R`$5$` }] },

/* ===== Gamla nationella prov (NP 1–57), sammanställda av läraren inför provet. n = 54 + NP-numret. =====
   del: provdel. Del A och B utan digitala verktyg, Del C med. */
{ n: 55, np: 1, del: 'A', i: 'Derivera', parts: [
  { L: 'a', k: 'trig', q: R`$f(x)=\sin 2x$`, F: [{ t: 'expr', v: '2cos(2x)' }], p: [['EP', 'Korrekt svar']],
    h: 'Inre derivatan är 2.', s: [R`$f'(x)=\cos 2x\cdot 2=2\cos 2x$`], a: R`$f'(x)=2\cos 2x$` },
  { L: 'b', k: 'pow', q: R`$g(x)=(4x+1)^5$`, F: [{ t: 'expr', v: '20(4x+1)^4', l: R`$g'(x)=$`, d: [-1, 0.5] }], p: [['EP', 'Korrekt svar']],
    h: 'Inre derivatan är 4.', s: [R`$g'(x)=5(4x+1)^4\cdot 4=20(4x+1)^4$`], a: R`$g'(x)=20(4x+1)^4$` }] },

{ n: 56, np: 2, del: 'A', i: 'Derivera', parts: [
  { L: 'a', k: 'trig', dup: '55a', q: R`$f(x)=\sin 2x$`, F: [{ t: 'expr', v: '2cos(2x)' }], p: [['EP', 'Korrekt svar']],
    h: 'Inre derivatan är 2.', s: [R`$f'(x)=\cos 2x\cdot 2=2\cos 2x$`], a: R`$f'(x)=2\cos 2x$` },
  { L: 'b', k: 'prod', dup: '2b', q: R`$f(x)=x\cdot e^x$`, F: [{ t: 'expr', v: 'e^x+x e^x' }], p: [['EP', 'Korrekt svar']],
    h: 'Produktregeln.', s: [R`$f'(x)=1\cdot e^x+x\cdot e^x=e^x(1+x)$`], a: R`$f'(x)=e^x+xe^x=e^x(x+1)$` }] },

{ n: 57, np: 3, del: 'A', i: 'Derivera följande funktioner. Endast svar krävs.', parts: [
  { L: 'a', k: 'trig', dup: '2a', q: R`$f(x)=\cos 5x$`, F: [{ t: 'expr', v: '-5sin(5x)' }], p: [['EP', 'Korrekt svar']],
    h: 'Inre derivatan är 5.', s: [R`$f'(x)=-\sin 5x\cdot 5=-5\sin 5x$`], a: R`$f'(x)=-5\sin 5x$` },
  { L: 'b', k: 'prod', dup: '2b', q: R`$g(x)=x\cdot e^x$`, F: [{ t: 'expr', v: 'e^x+x e^x', l: R`$g'(x)=$` }], p: [['EP', 'Korrekt svar']],
    h: 'Produktregeln.', s: [R`$g'(x)=1\cdot e^x+x\cdot e^x=e^x(1+x)$`], a: R`$g'(x)=e^x+xe^x$` }] },

{ n: 58, np: 4, del: 'A', i: 'Derivera funktionerna. Endast svar krävs.', parts: [
  { L: 'a', k: 'trig', dup: '26b', q: R`$f(x)=\sin 4x+\cos x$`, F: [{ t: 'expr', v: '4cos(4x)-sin(x)' }], p: [['EP', 'Korrekt svar']],
    h: 'Derivera termerna var för sig.', s: [R`$f'(x)=4\cos 4x-\sin x$`], a: R`$f'(x)=4\cos 4x-\sin x$` },
  { L: 'b', k: 'prod', q: R`$f(x)=2x\cdot e^x$`, F: [{ t: 'expr', v: '2e^x+2x e^x' }], p: [['EP', 'Korrekt svar']],
    h: R`Produktregeln med $2x$ och $e^x$.`, s: [R`$f'(x)=2\cdot e^x+2x\cdot e^x$`, R`$=2e^x(1+x)$`], a: R`$f'(x)=2e^x+2xe^x=2e^x(x+1)$` }] },

{ n: 59, np: 5, del: 'A', i: R`För funktionen $f$ gäller att $f(x)=5\sin 4x+3$.`, parts: [
  { L: 'a', k: 'maxmin', dup: '16a', q: 'Bestäm det största värde som funktionen kan anta.', F: [{ t: 'num', v: '8', l: 'Största värde =' }], p: [['EB', 'Korrekt svar']],
    h: R`$\sin 4x$ kan som mest vara 1.`, s: [R`Största värdet av $\sin 4x$ är $1$.`, R`$5\cdot 1+3=8$`], a: R`$8$` },
  { L: 'b', k: 'trig', dup: '16b', q: R`Bestäm $f'(x)$.`, F: [{ t: 'expr', v: '20cos(4x)' }], p: [['EP', 'Korrekt svar']],
    h: 'Konstanten 3 försvinner.', s: [R`$f'(x)=5\cdot 4\cos 4x+0=20\cos 4x$`], a: R`$f'(x)=20\cos 4x$` }] },

{ n: 60, np: 6, del: 'A', i: 'Derivera följande. Endast svar krävs.', parts: [
  { L: 'a', k: 'trig', q: R`$f(x)=\sin 5x$`, F: [{ t: 'expr', v: '5cos(5x)' }], p: [['EP', 'Korrekt svar']],
    h: 'Inre derivatan är 5.', s: [R`$f'(x)=\cos 5x\cdot 5=5\cos 5x$`], a: R`$f'(x)=5\cos 5x$` },
  { L: 'b', k: 'pow', q: R`$g(x)=(5x+2)^{10}$`, F: [{ t: 'expr', v: '50(5x+2)^9', l: R`$g'(x)=$`, d: [-0.8, 0] }], p: [['EP', 'Korrekt svar']],
    h: 'Inre derivatan är 5.', s: [R`$g'(x)=10(5x+2)^9\cdot 5=50(5x+2)^9$`], a: R`$g'(x)=50(5x+2)^9$` },
  { L: 'c', k: 'prod', q: R`$h(x)=x^7\cdot e^x$`, F: [{ t: 'expr', v: '7x^6 e^x+x^7 e^x', l: R`$h'(x)=$`, d: [-1.5, 1.5] }], p: [['EP', 'Korrekt svar']],
    h: R`Produktregeln med $x^7$ och $e^x$.`, s: [R`$h'(x)=7x^6\cdot e^x+x^7\cdot e^x$`, R`$=x^6e^x(7+x)$`], a: R`$h'(x)=7x^6e^x+x^7e^x=x^6e^x(7+x)$` }] },

{ n: 61, np: 7, del: 'A', i: R`För funktionen $f$ gäller att $f(x)=\sin 2x$.`, parts: [
  { L: 'a', k: 'value', q: R`Bestäm $f\!\left(\dfrac{\pi}{6}\right)$. Endast svar krävs.`, F: [{ t: 'num', v: 'sqrt(3)/2', exact: true, l: R`$f\!\left(\frac{\pi}{6}\right)=$` }], p: [['EP', 'Korrekt svar']],
    h: R`Här ska du inte derivera. Sätt in $x=\frac{\pi}{6}$ i $f(x)$.`, s: [R`$f\!\left(\frac{\pi}{6}\right)=\sin\left(2\cdot\frac{\pi}{6}\right)=\sin\frac{\pi}{3}$`, R`$\sin\frac{\pi}{3}=\dfrac{\sqrt3}{2}$ (formelbladet)`], a: R`$f\!\left(\frac{\pi}{6}\right)=\dfrac{\sqrt3}{2}$` },
  { L: 'b', k: 'trig', dup: '55a', q: R`Bestäm $f'(x)$. Endast svar krävs.`, F: [{ t: 'expr', v: '2cos(2x)' }], p: [['EP', 'Korrekt svar']],
    h: 'Inre derivatan är 2.', s: [R`$f'(x)=\cos 2x\cdot 2=2\cos 2x$`], a: R`$f'(x)=2\cos 2x$` }] },

{ n: 62, np: 8, del: 'A', parts: [
  { k: 'trig', q: R`Derivera $f(x)=3\cos 5x$.`, F: [{ t: 'expr', v: '-15sin(5x)' }], p: [['EP', 'Korrekt svar']],
    h: R`Inre derivatan är 5. Glöm inte minustecknet.`, s: [R`$f'(x)=3\cdot(-\sin 5x)\cdot 5=-15\sin 5x$`], a: R`$f'(x)=-15\sin 5x$` }] },

{ n: 63, np: 9, del: 'A', i: 'Derivera följande funktioner. Endast svar krävs.', parts: [
  { L: 'a', k: 'trig', q: R`$f(x)=\cos 3x$`, F: [{ t: 'expr', v: '-3sin(3x)' }], p: [['EP', 'Korrekt svar']],
    h: 'Inre derivatan är 3.', s: [R`$f'(x)=-\sin 3x\cdot 3=-3\sin 3x$`], a: R`$f'(x)=-3\sin 3x$` },
  { L: 'b', k: 'prod', q: R`$f(x)=x^2\cdot\sin x$`, F: [{ t: 'expr', v: '2x sin(x)+x^2 cos(x)' }], p: [['EP', 'Korrekt svar']],
    h: R`Produktregeln med $x^2$ och $\sin x$.`, s: [R`$f'(x)=2x\cdot\sin x+x^2\cdot\cos x$`], a: R`$f'(x)=2x\sin x+x^2\cos x$` },
  { L: 'c', k: 'pow', q: R`$f(x)=(2e^x+3)^5$`, F: [{ t: 'expr', v: '10e^x(2e^x+3)^4' }], p: [['CP', 'Korrekt svar']],
    h: R`Kedjeregeln. Inre funktionen är $2e^x+3$ med derivatan $2e^x$.`, s: [R`Yttre derivatan: $5(2e^x+3)^4$. Inre derivatan: $2e^x$.`, R`$f'(x)=5(2e^x+3)^4\cdot 2e^x=10e^x(2e^x+3)^4$`], a: R`$f'(x)=10e^x(2e^x+3)^4$` }] },

{ n: 64, np: 10, del: 'A', i: 'Derivera följande funktioner. Endast svar krävs.', parts: [
  { L: 'a', k: 'prod', q: R`$f(x)=2x\cdot\sin x$`, F: [{ t: 'expr', v: '2sin(x)+2x cos(x)' }], p: [['EP', 'Korrekt svar']],
    h: R`Produktregeln med $2x$ och $\sin x$.`, s: [R`$f'(x)=2\cdot\sin x+2x\cdot\cos x$`], a: R`$f'(x)=2\sin x+2x\cos x$` },
  { L: 'b', k: 'quot', q: R`$g(x)=\dfrac{e^x}{x}$`, F: [{ t: 'expr', v: '(x e^x-e^x)/x^2', l: R`$g'(x)=$`, d: [0.3, 3] }], p: [['CP', 'Korrekt svar']],
    h: R`Kvotregeln med $e^x$ i täljaren och $x$ i nämnaren.`, s: [R`$g'(x)=\dfrac{e^x\cdot x-e^x\cdot 1}{x^2}$`, R`$=\dfrac{e^x(x-1)}{x^2}$`], a: R`$g'(x)=\dfrac{xe^x-e^x}{x^2}=\dfrac{e^x(x-1)}{x^2}$` }] },

{ n: 65, np: 11, del: 'A', parts: [
  { k: 'prod', q: R`Chen ska derivera funktionen $f$. Han ser att funktionen är en produkt. Chen deriverar funktionen och får det korrekta svaret $f'(x)=2x\cdot\sin x+x^2\cdot\cos x$. Bestäm funktionen $f$. Endast svar krävs.`,
    F: [{ t: 'anti', v: '2x sin(x)+x^2 cos(x)', l: R`$f(x)=$` }], p: [['CPL', 'Korrekt svar']],
    h: R`Produktregeln ger $f'g+fg'$. Vilka två faktorer har derivatorna $2x$ och $\cos x$?`,
    s: [R`Termen $2x\cdot\sin x$ ser ut som (derivatan av $x^2$) $\cdot\sin x$.`, R`Termen $x^2\cdot\cos x$ ser ut som $x^2\cdot$ (derivatan av $\sin x$).`, R`Alltså är $f(x)=x^2\sin x$ (plus valfri konstant).`],
    a: R`$f(x)=x^2\sin x$`, note: 'Ett svar med en konstant till, t.ex. x² · sin x + 3, räknas också som rätt.' }] },

{ n: 66, np: 12, del: 'A', parts: [
  { k: 'deflim', q: R`Bestäm $\displaystyle\lim_{h\to0}\dfrac{f(h)-f(0)}{h}$ då $f(x)=2x+\sin x$`, F: [{ t: 'num', v: '3', l: 'Gränsvärde =' }], p: [['AB', 'Korrekt svar']],
    h: R`Gränsvärdet är derivatans definition. Det är $f'(0)$.`,
    s: [R`$\displaystyle\lim_{h\to0}\dfrac{f(0+h)-f(0)}{h}=f'(0)$`, R`$f'(x)=2+\cos x$`, R`$f'(0)=2+\cos 0=2+1=3$`], a: R`$3$` }] },

{ n: 67, np: 13, del: 'A', parts: [
  { k: 'deflim', q: R`Bestäm $\displaystyle\lim_{h\to0}\dfrac{g(h)-g(0)}{h}$ om $g(x)=4x^2+\sin 3x$`, F: [{ t: 'num', v: '3', l: 'Gränsvärde =' }], p: [['AB', 'Korrekt svar']],
    h: R`Gränsvärdet är $g'(0)$ enligt derivatans definition.`,
    s: [R`$\displaystyle\lim_{h\to0}\dfrac{g(0+h)-g(0)}{h}=g'(0)$`, R`$g'(x)=8x+3\cos 3x$`, R`$g'(0)=0+3\cos 0=3$`], a: R`$3$` }] },

{ n: 68, np: 14, del: 'A', parts: [
  { k: 'maxmin', dup: '54', q: R`Vilket är det största värde $3-4\sin x\cos x$ kan anta?`, F: [{ t: 'num', v: '5', l: 'Största värde =' }], p: [['AB', 'Korrekt svar']],
    h: R`Skriv om med $\sin 2x=2\sin x\cos x$.`, s: [R`$4\sin x\cos x=2\cdot 2\sin x\cos x=2\sin 2x$`, R`$3-2\sin 2x$ är störst när $\sin 2x=-1$: $3+2=5$`], a: R`$5$` }] },

{ n: 69, np: 15, del: 'A', parts: [
  { k: 'chain', dup: '52', q: R`Ange en funktion $f$ som har derivatan $f'(x)=24x\left(x^2+1\right)^5$. Endast svar krävs.`, F: [{ t: 'anti', v: '24x(x^2+1)^5', l: R`$f(x)=$`, d: [-1.2, 1.2] }], p: [['APL', 'Korrekt svar']],
    h: R`Gissa $(x^2+1)^6$ och derivera. Justera sedan konstanten framför.`, s: [R`$D\,(x^2+1)^6=6(x^2+1)^5\cdot2x=12x(x^2+1)^5$`, R`Vi vill ha $24x(x^2+1)^5$, alltså dubbelt så mycket.`, R`$f(x)=2(x^2+1)^6$ (plus valfri konstant)`], a: R`T.ex. $f(x)=2(x^2+1)^6$` }] },

{ n: 70, np: 16, del: 'B', parts: [
  { k: 'ln', q: R`För funktionen $f(x)=a+b\ln x$, där $a$ och $b$ är konstanter, gäller att $f'(2)=1$ och $f(e)=-1$. Bestäm konstanterna $a$ och $b$.`,
    F: [{ t: 'num', v: '-3', l: R`$a=$` }, { t: 'num', v: '2', l: R`$b=$` }],
    p: [['EPL', 'Godtagbar ansats, t.ex. bestämmer en av konstanterna korrekt'], ['EPL', 'Med i övrigt godtagbar lösning med korrekt svar']],
    h: R`Använd $f'(2)=1$ först. Konstanten $a$ försvinner när du deriverar.`,
    s: [R`$f'(x)=\dfrac{b}{x}$`, R`$f'(2)=\dfrac{b}{2}=1$ ger $b=2$`, R`$f(e)=a+2\ln e=a+2=-1$ ger $a=-3$`], a: R`$a=-3$ och $b=2$` }] },

{ n: 71, np: 17, del: 'B', parts: [
  { k: 'value', q: R`En funktion ges av $f(x)=(2x-5)^6$. Beräkna $f'(3)$.`, F: [{ t: 'num', v: '12', l: R`$f'(3)=$` }],
    p: [['EP', R`Godtagbar ansats, bestämmer $f'(x)$ korrekt, $f'(x)=6\cdot2(2x-5)^5$`], ['EP', 'Med i övrigt godtagbar lösning med korrekt svar']],
    h: R`Kedjeregeln. Inre derivatan är 2.`, s: [R`$f'(x)=6(2x-5)^5\cdot2=12(2x-5)^5$`, R`$f'(3)=12\cdot1^5=12$`], a: R`$f'(3)=12$` }] },

{ n: 72, np: 18, del: 'B', parts: [
  { k: 'extrema', dup: '29', q: R`Funktionen $f(x)=\ln x-x$ är definierad för $x>0$ och har exakt en extrempunkt. Bestäm extrempunktens $x$-koordinat och undersök om det är en maximi- eller minimipunkt.`,
    F: [{ t: 'num', v: '1', l: R`$x=$` }, { t: 'choice', o: ['Maximipunkt', 'Minimipunkt', 'Terrasspunkt'], v: 0, l: 'Karaktär' }],
    p: [['EP', 'Godtagbar ansats, t.ex. bestämmer derivatans nollställe korrekt'], ['ER', 'Med i övrigt godtagbar lösning med korrekt svar'], ['CK', 'Lösningen går att följa, är välstrukturerad och använder matematiska symboler korrekt']],
    h: R`Lös $f'(x)=0$. Kolla tecknet på $f''$.`,
    s: [R`$f'(x)=\dfrac1x-1=0$ ger $x=1$.`, R`$f''(x)=-\dfrac{1}{x^2}$, så $f''(1)=-1<0$.`, R`Alltså en maximipunkt för $x=1$.`], a: R`$x=1$, maximipunkt` }] },

{ n: 73, np: 19, del: 'B', i: 'Derivera följande funktioner. Endast svar krävs.', parts: [
  { L: 'a', k: 'trig', dup: '63a', q: R`$f(x)=\cos 3x$`, F: [{ t: 'expr', v: '-3sin(3x)' }], p: [['EP', 'Korrekt svar']],
    h: R`Inre derivatan är 3. Glöm inte minustecknet.`, s: [R`$f'(x)=-\sin 3x\cdot3=-3\sin 3x$`], a: R`$f'(x)=-3\sin 3x$` },
  { L: 'b', k: 'pow', q: R`$g(x)=(3x+4)^5$`, F: [{ t: 'expr', v: '15(3x+4)^4', l: R`$g'(x)=$`, d: [-2, -0.7] }], p: [['EP', 'Korrekt svar']],
    h: 'Inre derivatan är 3.', s: [R`$g'(x)=5(3x+4)^4\cdot3=15(3x+4)^4$`], a: R`$g'(x)=15(3x+4)^4$` },
  { L: 'c', k: 'quot', dup: '64b', q: R`$h(x)=\dfrac{e^x}{x}$`, F: [{ t: 'expr', v: 'e^x(x-1)/x^2', l: R`$h'(x)=$`, d: [0.3, 3] }], p: [['CP', 'Korrekt svar']],
    h: R`Kvotregeln med $e^x$ i täljaren och $x$ i nämnaren.`, s: [R`$h'(x)=\dfrac{e^x\cdot x-e^x\cdot1}{x^2}$`, R`$=\dfrac{e^x(x-1)}{x^2}$`], a: R`$h'(x)=\dfrac{e^x(x-1)}{x^2}$` }] },

{ n: 74, np: 20, del: 'B', parts: [
  { k: 'apply', q: R`Intäkten vid försäljning av en vara ges av $I(p)=2000p\cdot e^{-0{,}05p}$ där $I$ är intäkten i kr/dag och $p$ är varans pris i kr. Avgör om det finns något pris $p$ som ger maximal intäkt och ange i så fall detta pris.`,
    F: [{ t: 'num', v: '20', l: R`$p=$` }],
    p: [['CP', R`Godtagbar ansats, t.ex. bestämmer derivatan korrekt, $I'(p)=2000(1-0{,}05p)e^{-0{,}05p}$`], ['CP', R`Med godtagbar fortsättning, t.ex. bestämmer derivatans nollställe, $p=20$`], ['CR', 'Med i övrigt godtagbar lösning, inklusive verifiering av maximum, med korrekt slutsats']],
    h: R`Produktregeln. Bryt ut $2000e^{-0{,}05p}$ och sätt $I'(p)=0$. Visa sedan att det är ett maximum.`,
    s: [R`$I'(p)=2000e^{-0{,}05p}+2000p\cdot(-0{,}05)e^{-0{,}05p}=2000(1-0{,}05p)e^{-0{,}05p}$`, R`$e^{-0{,}05p}>0$, så $I'(p)=0$ ger $1-0{,}05p=0$, alltså $p=20$`, R`Teckentabell: $I'(p)>0$ för $p<20$ och $I'(p)<0$ för $p>20$. Alltså ett maximum.`, R`Ja, priset $20$ kr ger maximal intäkt, $I(20)=40\,000e^{-1}\approx14\,700$ kr/dag.`],
    a: R`Ja, $p=20$ kr ger maximal intäkt.` }] },

{ n: 75, np: 21, del: 'B', parts: [
  { k: 'quot', q: R`Funktionen $f$ ges av $f(x)=\dfrac{ax+b}{x+1}$. Bestäm konstanterna $a$ och $b$ så att $f(1)=4$ och $f'(1)=3$.`,
    F: [{ t: 'num', v: '10', l: R`$a=$` }, { t: 'num', v: '-2', l: R`$b=$` }],
    p: [['CPL', R`Godtagbar ansats, anger ett samband mellan $a$ och $b$ samt deriverar $f$ korrekt`], ['CPL', 'Med i övrigt godtagbar lösning med korrekt svar'], ['CK', 'Lösningen går att följa, är välstrukturerad och använder matematiska symboler korrekt']],
    h: R`Kvotregeln ger en enkel täljare. Ställ upp två ekvationer i $a$ och $b$.`,
    s: [R`$f(1)=\dfrac{a+b}{2}=4$ ger $a+b=8$`, R`$f'(x)=\dfrac{a(x+1)-(ax+b)\cdot1}{(x+1)^2}=\dfrac{a-b}{(x+1)^2}$`, R`$f'(1)=\dfrac{a-b}{4}=3$ ger $a-b=12$`, R`Addera ekvationerna: $2a=20$, så $a=10$ och $b=-2$`], a: R`$a=10$ och $b=-2$` }] },

{ n: 76, np: 22, del: 'B', parts: [
  { k: 'tangent', q: R`Grafen till $f(x)=(2x-3)^5$ har en tangent i den punkt där $f(x)=1$. Bestäm tangentens ekvation.`, F: [{ t: 'expr', v: '10x-19', l: R`$y=$` }],
    p: [['CPL', R`Godtagbar ansats, bestämmer $x$-värdet korrekt, $x=2$, och bestämmer $f'(x)$ korrekt, $f'(x)=10(2x-3)^4$`], ['CPL', 'Med i övrigt godtagbar lösning med korrekt svar'], ['CK', 'Lösningen går att följa, är välstrukturerad och använder matematiska symboler korrekt']],
    h: R`Lös först $(2x-3)^5=1$ för att hitta punkten. Lutningen är $f'$ i den punkten.`,
    s: [R`$(2x-3)^5=1$ ger $2x-3=1$, alltså $x=2$. Punkten är $(2,\,1)$.`, R`$f'(x)=5(2x-3)^4\cdot2=10(2x-3)^4$`, R`$k=f'(2)=10\cdot1^4=10$`, R`$y-1=10(x-2)$ ger $y=10x-19$`], a: R`$y=10x-19$` }] },

{ n: 77, np: 23, del: 'B', parts: [
  { integ: 'prim', k: 'trig', q: R`Visa att $g(x)=\sin^4 x$ är en primitiv funktion till $f(x)=2\sin^2 x\cdot\sin 2x$.`,
    F: [{ t: 'expr', v: '4sin(x)^3cos(x)', l: R`$g'(x)=$` }],
    p: [['CR', R`Godtagbar ansats, t.ex. deriverar $g(x)$ korrekt`], ['CR', 'Med ett i övrigt godtagbart bevis']],
    h: R`$g$ är en primitiv funktion till $f$ om $g'(x)=f(x)$. Derivera $(\sin x)^4$ med kedjeregeln och använd $\sin 2x=2\sin x\cos x$.`,
    s: [R`$g(x)=(\sin x)^4$, så $g'(x)=4(\sin x)^3\cdot\cos x=4\sin^3x\cos x$`, R`$4\sin^3x\cos x=2\sin^2x\cdot2\sin x\cos x$`, R`$=2\sin^2x\cdot\sin 2x=f(x)$`, R`Eftersom $g'(x)=f(x)$ är $g$ en primitiv funktion till $f$.`],
    a: R`$g'(x)=4\sin^3x\cos x=2\sin^2x\sin 2x=f(x)$` }] },

{ n: 78, np: 24, del: 'B', parts: [
  { k: 'tangent', q: R`En linje tangerar grafen till $f(x)=\sqrt{2x-1}$ i den punkt där $x=5$. Bestäm linjens ekvation.`, F: [{ t: 'expr', v: 'x/3+4/3', l: R`$y=$` }],
    p: [['CP', R`Godtagbar ansats, bestämmer $f'(x)$ korrekt, $f'(x)=\frac{1}{\sqrt{2x-1}}$`], ['CP', 'Med i övrigt godtagbar lösning med korrekt svar'], ['CK', 'Lösningen går att följa, är välstrukturerad och använder matematiska symboler korrekt']],
    h: R`Skriv $\sqrt{2x-1}=(2x-1)^{1/2}$. Inre derivatan är 2.`,
    s: [R`$f(5)=\sqrt9=3$, så punkten är $(5,\,3)$`, R`$f'(x)=\frac12(2x-1)^{-1/2}\cdot2=\dfrac{1}{\sqrt{2x-1}}$`, R`$k=f'(5)=\dfrac13$`, R`$y-3=\dfrac13(x-5)$ ger $y=\dfrac{x}{3}+\dfrac43$`], a: R`$y=\dfrac{x}{3}+\dfrac43$` }] },

{ n: 79, np: 25, del: 'B', parts: [
  { k: 'value', q: R`Bestäm $f'(2)$ för $f(x)=\dfrac{1}{\sqrt{x^2-3}}$.`, F: [{ t: 'num', v: '-2', l: R`$f'(2)=$` }],
    p: [['CP', R`Godtagbar ansats, deriverar korrekt, t.ex. $f'(x)=-\frac12\cdot2x(x^2-3)^{-3/2}$`], ['CP', 'Med i övrigt godtagbar lösning med korrekt svar']],
    h: R`Skriv om till $(x^2-3)^{-1/2}$. Inre derivatan är $2x$.`,
    s: [R`$f(x)=(x^2-3)^{-1/2}$`, R`$f'(x)=-\frac12(x^2-3)^{-3/2}\cdot2x=-\dfrac{x}{(x^2-3)^{3/2}}$`, R`$f'(2)=-\dfrac{2}{1^{3/2}}=-2$`], a: R`$f'(2)=-2$` }] },

{ n: 80, np: 26, del: 'B', parts: [
  { k: 'extrema', q: R`Bestäm eventuella maximi- och minimipunkter för funktionen $f$ där $f(x)=-x\ln x,\ x>0$`,
    F: [{ t: 'num', v: '1/e', l: R`$x=$` }, { t: 'num', v: '1/e', l: R`$y=$` }, { t: 'choice', o: ['Maximipunkt', 'Minimipunkt', 'Terrasspunkt'], v: 0, l: 'Karaktär' }],
    p: [['CP', R`Godtagbar ansats, deriverar funktionen och sätter $f'(x)=0$`], ['AP', 'Med i övrigt godtagbar lösning med korrekt svar']],
    h: R`Produktregeln med $-x$ och $\ln x$. Lös $f'(x)=0$ och kolla tecknet på $f''$.`,
    s: [R`$f'(x)=-1\cdot\ln x-x\cdot\dfrac1x=-\ln x-1$`, R`$-\ln x-1=0$ ger $\ln x=-1$, alltså $x=e^{-1}=\dfrac1e$`, R`$f\!\left(\frac1e\right)=-\dfrac1e\cdot\ln e^{-1}=-\dfrac1e\cdot(-1)=\dfrac1e$`, R`$f''(x)=-\dfrac1x<0$ för alla $x>0$, så det är en maximipunkt. Andra extrempunkter finns inte.`],
    a: R`Maximipunkt i $\left(\dfrac1e,\ \dfrac1e\right)$. Minimipunkt saknas.` }] },

{ n: 81, np: 27, del: 'B', fig: 'np27', i: R`Figuren visar grafen till en funktion $f$ där $y=f(x)$. En ny funktion $g$ definieras av $g(t)=\displaystyle\int_0^t f(x)\,\mathrm{d}x$ i intervallet $0\le t\le 7\pi$.`, parts: [
  { L: 'a', integ: 'int', k: 'chain', q: R`Undersök för vilket värde på $t$ som funktionen $g$ har sitt minsta värde i intervallet $0\le t\le 7\pi$.`, F: [{ t: 'num', v: '6pi', l: R`$t=$` }],
    p: [['CR', R`Välgrundat resonemang om att arean under grafen ger ett negativt bidrag till integralen, med slutsatsen att integralen antar sitt minsta värde vid $t=6\pi$`]],
    h: R`Integralen minskar så länge $f(x)<0$, alltså så länge grafen ligger under $x$-axeln. Det betyder att $g'(t)=f(t)$.`,
    s: [R`$g'(t)=f(t)$. Där $f<0$ minskar $g$ och där $f>0$ växer $g$.`, R`$f>0$ för $0<t<2\pi$, $f<0$ för $2\pi<t<6\pi$ och $f>0$ för $6\pi<t\le7\pi$.`, R`$g$ växer, minskar och växer igen. Det lokala minimet ligger vid $t=6\pi$.`, R`Jämför med ändpunkten: $g(0)=0$. Arean under $x$-axeln mellan $2\pi$ och $6\pi$ är mycket större än arean ovanför mellan $0$ och $2\pi$, så $g(6\pi)<0$.`, R`Minsta värdet antas för $t=6\pi$.`],
    a: R`$t=6\pi$` },
  { L: 'b', integ: 'int', k: 'chain', q: R`Undersök antalet nollställen till funktionen $g$ i intervallet $\pi\le t\le 7\pi$.`, F: [{ t: 'num', v: '1', l: 'Antal nollställen =' }],
    p: [['AR', R`Välgrundat och nyanserat resonemang om att $g$:s värde går från positivt till negativt men inte når upp till något positivt värde igen, med slutsatsen att $g$ har ett och endast ett nollställe`]],
    h: R`Följ hur $g$ ändras: först kommer en liten area ovanför $x$-axeln, sedan en stor area under, sedan en area ovanför igen. Når $g$ tillbaka till 0?`,
    s: [R`$g(\pi)>0$ och $g$ växer fram till $t=2\pi$, så $g(2\pi)>0$.`, R`Mellan $2\pi$ och $6\pi$ minskar $g$ och blir negativ, eftersom arean under $x$-axeln är mycket större. Där finns ett nollställe.`, R`Mellan $6\pi$ och $7\pi$ växer $g$ igen, men arean ovanför $x$-axeln där (ungefär en triangel med bas $\pi$ och höjd 4, alltså cirka $6$) räcker inte för att lyfta $g$ från $g(6\pi)\approx-22$ upp till 0. $g$ blir alltså inte positiv igen.`, R`$g$ har ett och endast ett nollställe i intervallet.`],
    a: R`Ett och endast ett nollställe` }] },

{ n: 82, np: 28, del: 'B', i: R`Funktionen $f(x)=x\cos x-\sin x$ har derivatan $f'(x)=-x\sin x$.`, parts: [
  { L: 'a', k: 'prod', q: R`Visa att $f'(x)=-x\sin x$ om $f(x)=x\cos x-\sin x$.`, F: [],
    p: [['CP', R`Godtagbar lösning som leder till att $f'(x)=-x\sin x$`]],
    h: R`Produktregeln på $x\cos x$. Derivera $\sin x$ för sig.`,
    s: [R`$D\,(x\cos x)=1\cdot\cos x+x\cdot(-\sin x)=\cos x-x\sin x$`, R`$D\,\sin x=\cos x$`, R`$f'(x)=\cos x-x\sin x-\cos x=-x\sin x$`], a: R`$f'(x)=\cos x-x\sin x-\cos x=-x\sin x$` },
  { L: 'b', integ: 'int', k: 'prod', q: R`Bestäm $\displaystyle\int_0^{\frac{\pi}{2}} x\sin x\,\mathrm{d}x$.`, F: [{ t: 'num', v: '1', l: 'Integralen =' }],
    p: [['AB', 'Godtagbar ansats, t.ex. bestämmer korrekt primitiv funktion'], ['AP', 'Med i övrigt godtagbar lösning med korrekt svar']],
    h: R`Enligt a är $D\,(x\cos x-\sin x)=-x\sin x$. Byt tecken så får du en primitiv funktion till $x\sin x$.`,
    s: [R`$F(x)=-(x\cos x-\sin x)=\sin x-x\cos x$ har derivatan $x\sin x$.`, R`$\displaystyle\int_0^{\frac{\pi}{2}} x\sin x\,\mathrm{d}x=\Big[\sin x-x\cos x\Big]_0^{\frac{\pi}{2}}$`, R`$=\left(1-\dfrac{\pi}{2}\cdot0\right)-(0-0)=1$`], a: R`$1$` }] },

{ n: 83, np: 29, del: 'B', parts: [
  { k: 'extrema', q: R`En funktion ges av $f(x)=ax^2-6x+b\sin 3x$ där $a$ och $b$ är reella konstanter. Undersök vilka värden på $a$ och $b$ som är möjliga om funktionen har ett maximum då $x=0$.`,
    F: [{ t: 'num', v: '2', l: R`$b=$` }, { t: 'choice', o: [R`$a<0$`, R`$a\le 0$`, R`$a>0$`, R`Alla $a$`], v: 0, l: R`Villkor på $a$` }],
    p: [['CR', R`Godtagbar ansats, t.ex. bestämmer $b$ korrekt, $b=2$`], ['AR', R`Med godtagbar fortsättning som visar att funktionen har maximum för $x=0$ om $a<0$ och $b=2$`], ['AR', R`Med i övrigt godtagbar lösning som även utreder fallet $a=0$, med korrekt svar`], ['AK', 'Lösningen går att följa, är välstrukturerad och använder matematiska symboler korrekt']],
    h: R`En maximipunkt kräver $f'(0)=0$. Det ger $b$. Använd sedan $f''(0)$, och glöm inte fallet $a=0$.`,
    s: [R`$f'(x)=2ax-6+3b\cos 3x$`, R`$f'(0)=-6+3b=0$ ger $b=2$`, R`$f''(x)=2a-9b\sin 3x$, så $f''(0)=2a$`, R`$a<0$ ger $f''(0)<0$, alltså maximum. $a>0$ ger minimum.`,
      R`$a=0$: $f'(x)=-6+6\cos 3x\le 0$ för alla $x$. Funktionen är avtagande, så $x=0$ är en terrasspunkt och inget maximum.`],
    a: R`$a<0$ och $b=2$` }] },

{ n: 84, np: 30, del: 'B', parts: [
  { k: 'extrema', q: R`Visa att polynomet $p(x)=x^3+3x-18$ har exakt ett reellt nollställe.`, F: [],
    p: [['AR', R`Godtagbar ansats, visar att $p(x)$ har minst ett reellt nollställe eller att $p(x)$ har högst ett reellt nollställe`], ['AR', R`Med ett i övrigt godtagbart resonemang som visar att $p(x)$ har exakt ett reellt nollställe`], ['AK', 'Lösningen går att följa, är välstrukturerad och använder matematiska symboler korrekt']],
    h: R`Visa två saker: att $p$ byter tecken någonstans, och att $p$ är växande hela tiden.`,
    s: [R`$p(2)=8+6-18=-4<0$ och $p(3)=27+9-18=18>0$. Polynomet är kontinuerligt, så det har minst ett nollställe mellan 2 och 3.`,
      R`$p'(x)=3x^2+3\ge 3>0$ för alla $x$, så $p$ är strängt växande.`, R`En strängt växande funktion kan bara passera $y=0$ en gång. Alltså finns högst ett nollställe.`,
      'Minst ett och högst ett ger exakt ett reellt nollställe.'],
    a: R`$p$ byter tecken mellan $x=2$ och $x=3$, och $p'(x)=3x^2+3>0$. Alltså exakt ett reellt nollställe.` }] },

{ n: 85, np: 31, del: 'B', i: R`En funktion $f$ har derivatan $f'(x)=4x+6\cos\dfrac{x}{2}$.`, parts: [
  { L: 'a', k: 'extrema', q: R`Visa att funktionen $f$ inte kan ha någon maximipunkt.`, F: [],
    p: [['CP', R`Godtagbar ansats, t.ex. bestämmer andraderivatan korrekt, $f''(x)=4-3\sin\frac{x}{2}$`], ['AR', R`Med godtagbar motivering till att $f$ saknar maximipunkt`]],
    h: R`Bestäm $f''(x)$. Hur liten kan den bli?`,
    s: [R`$f''(x)=4-6\sin\dfrac{x}{2}\cdot\dfrac12=4-3\sin\dfrac{x}{2}$`, R`$\sin\dfrac{x}{2}\le 1$, så $f''(x)\ge 4-3=1>0$ för alla $x$.`,
      R`Alltså är $f'$ strängt växande. Om $f'$ har ett nollställe byter den tecken från $-$ till $+$ där, och det ger en minimipunkt.`, 'En maximipunkt kräver teckenbyte från + till −, och det kan aldrig hända.'],
    a: R`$f''(x)=4-3\sin\frac{x}{2}\ge 1>0$. Därför kan $f$ inte ha någon maximipunkt.` },
  { L: 'b', k: 'extrema', q: R`Undersök om $f$ har någon minimipunkt.`,
    F: [{ t: 'choice', o: [R`Ja, $f$ har en minimipunkt`, R`Nej, $f$ saknar minimipunkt`], v: 0, l: 'Slutsats' }],
    p: [['AR', R`Visar med ett godtagbart resonemang att $f'$ har ett nollställe och att extrempunkten är en minimipunkt`], ['AK', 'Lösningen går att följa, är välstrukturerad och använder matematiska symboler korrekt']],
    h: R`Hitta två $x$-värden där $f'$ har olika tecken. Använd sedan det du visade i a.`,
    s: [R`$f'(-\pi)=-4\pi+6\cos\left(-\dfrac{\pi}{2}\right)=-4\pi<0$`, R`$f'(0)=0+6\cos 0=6>0$`,
      R`$f'$ är kontinuerlig, så den har ett nollställe mellan $-\pi$ och $0$. Enligt a är $f'$ strängt växande, så det är det enda nollstället.`,
      R`$f'$ byter tecken från $-$ till $+$ där, så $f$ har en minimipunkt (ungefär vid $x\approx-1{,}2$).`],
    a: R`Ja. $f'$ har exakt ett nollställe (mellan $-\pi$ och $0$) där den byter tecken från $-$ till $+$, så $f$ har en minimipunkt.` }] },

{ n: 86, np: 32, del: 'B', parts: [
  { k: 'maxmin', q: R`Bestäm det minsta värde som funktionen $y=e^{\sin x\cos x}$ kan anta. Svara exakt.`, F: [{ t: 'num', v: 'e^(-1/2)', exact: true, l: 'Minsta värde =' }],
    p: [['APL', 'Godtagbar ansats, skriver om exponenten med formeln för dubbla vinkeln'], ['APL', 'Med i övrigt godtagbar lösning med korrekt svar']],
    h: R`$\sin x\cos x=\frac12\sin 2x$ (formelbladet). $e^t$ är växande, så $y$ är minst när exponenten är minst.`,
    s: [R`$\sin x\cos x=\dfrac12\sin 2x$`, R`$y=e^{\frac12\sin 2x}$`, R`$e^t$ är växande, så $y$ är minst när $\sin 2x=-1$.`, R`Minsta värdet är $e^{-1/2}=\dfrac{1}{\sqrt e}$`],
    a: R`$e^{-1/2}=\dfrac{1}{\sqrt e}$` }] },

{ n: 87, np: 33, del: 'B', parts: [
  { integ: 'prim', k: 'ln', q: R`Funktionen $f$ har en primitiv funktion $F(x)=3x\ln x$ och funktionen $g$ har en primitiv funktion $G(x)=x(\ln x)^2+3x$. Bestäm rötterna till ekvationen $f(x)=g(x)$.`,
    F: [{ t: 'list', v: ['1', 'e'], l: R`$x=$` }],
    p: [['AP', R`Godtagbar ansats, bestämmer $G'(x)=(\ln x)^2+\frac{2x\ln x}{x}+3$`], ['AP', 'Med i övrigt godtagbar lösning med korrekt svar']],
    h: R`$f=F'$ och $g=G'$. Derivera båda med produktregeln och sätt $t=\ln x$.`,
    s: [R`$f(x)=F'(x)=3\ln x+3x\cdot\dfrac1x=3\ln x+3$`, R`$g(x)=G'(x)=(\ln x)^2+x\cdot2\ln x\cdot\dfrac1x+3=(\ln x)^2+2\ln x+3$`,
      R`$3\ln x+3=(\ln x)^2+2\ln x+3$ ger $(\ln x)^2-\ln x=0$`, R`$\ln x(\ln x-1)=0$, alltså $\ln x=0$ eller $\ln x=1$`, R`$x=1$ eller $x=e$`],
    a: R`$x_1=1$ och $x_2=e$` }] },

{ n: 88, np: 34, del: 'B', parts: [
  { k: 'extrema', q: R`Låt $f(x)=e^{2x}-e^x+\dfrac14$. Visa att $f(x)\ge 0$ för alla $x$.`, F: [],
    p: [['AR', R`Godtagbar ansats, bestämmer derivatans nollställe eller skriver om funktionen som $f(x)=\left(e^x-\frac12\right)^2$`], ['AR', 'Med ett i övrigt godtagbart bevis']],
    h: R`Hitta funktionens minsta värde. Eller: känner du igen en kvadreringsregel?`,
    s: [R`$f'(x)=2e^{2x}-e^x=e^x(2e^x-1)$`, R`$e^x>0$, så $f'(x)=0$ ger $e^x=\dfrac12$, alltså $x=\ln\dfrac12$.`,
      R`$f''(x)=4e^{2x}-e^x$ och $f''\!\left(\ln\frac12\right)=4\cdot\dfrac14-\dfrac12=\dfrac12>0$, så det är en minimipunkt. Den är funktionens enda extrempunkt.`,
      R`$f\!\left(\ln\frac12\right)=\dfrac14-\dfrac12+\dfrac14=0$. Minsta värdet är 0, alltså $f(x)\ge 0$.`, R`Kortare: $f(x)=\left(e^x-\dfrac12\right)^2\ge 0$.`],
    a: R`$f$ har sitt minsta värde $0$ i $x=\ln\frac12$, eller $f(x)=\left(e^x-\frac12\right)^2\ge 0$.` }] },

{ n: 89, np: 35, del: 'B', parts: [
  { k: 'quot', q: R`Visa att funktionen $f(x)=\dfrac{\cos x}{\sin x+1}$ är avtagande i intervallet $-\dfrac{\pi}{2}<x<\dfrac{3\pi}{2}$.`,
    F: [{ t: 'expr', v: '-1/(sin(x)+1)', l: R`$f'(x)=$`, d: [-1, 4] }],
    p: [['AR', R`Godtagbart påbörjat resonemang, bestämmer $f'(x)$ och förenklar till $-\frac{1}{\sin x+1}$ eller $\frac{-1-\sin x}{(\sin x+1)^2}$`], ['AR', 'Med godtagbart fortsatt resonemang som visar att derivatan är negativ eller att derivatan är definierad i hela intervallet'], ['AR', 'Med i övrigt godtagbart bevis av att funktionen är avtagande']],
    h: R`Kvotregeln och $\sin^2x+\cos^2x=1$. Vilket tecken har $\sin x+1$ i intervallet?`,
    s: [R`$f'(x)=\dfrac{-\sin x(\sin x+1)-\cos x\cdot\cos x}{(\sin x+1)^2}=\dfrac{-\sin x-(\sin^2x+\cos^2x)}{(\sin x+1)^2}$`, R`$=\dfrac{-\sin x-1}{(\sin x+1)^2}=-\dfrac{1}{\sin x+1}$`,
      R`$\sin x=-1$ bara i $x=-\frac{\pi}{2}$ och $x=\frac{3\pi}{2}$, som inte ingår. I intervallet är alltså $\sin x+1>0$.`, R`Då är $f'(x)=-\dfrac{1}{\sin x+1}<0$ i hela intervallet, så $f$ är avtagande.`],
    a: R`$f'(x)=-\dfrac{1}{\sin x+1}<0$ i hela intervallet, så $f$ är avtagande.` }] },

{ n: 90, np: 36, del: 'B', fig: 'np36', i: R`Kurvan $y=\sin x$ tangeras i punkten $P$ av $y=\dfrac{x}{2}+\dfrac{3\sqrt3-\pi}{6},\ x\ge 0$. Se figur.`, parts: [
  { k: 'tangent', q: R`Bestäm koordinaterna för punkten $P$. Svara exakt.`,
    F: [{ t: 'num', v: 'pi/3', exact: true, l: R`$x=$` }, { t: 'num', v: 'sqrt(3)/2', exact: true, l: R`$y=$` }],
    p: [['APL', R`Godtagbar ansats, t.ex. visar insikt om att $y'=\cos x$ är lika med tangentens lutning och kommer fram till $\cos x=\frac12$`], ['APL', 'Med i övrigt godtagbar lösning med korrekt svar']],
    h: R`Tangentens lutning är $\frac12$. Var har $y=\sin x$ den lutningen?`,
    s: [R`$y'=\cos x$ ska vara lika med lutningen $\dfrac12$: $\cos x=\dfrac12$`, R`$x=\pm\dfrac{\pi}{3}+n\cdot2\pi$. Figuren visar att $P$ ligger före första toppen, så $x=\dfrac{\pi}{3}$.`,
      R`$y=\sin\dfrac{\pi}{3}=\dfrac{\sqrt3}{2}$`, R`Kontroll med linjen: $\dfrac{\pi}{6}+\dfrac{3\sqrt3-\pi}{6}=\dfrac{3\sqrt3}{6}=\dfrac{\sqrt3}{2}$. Det stämmer.`],
    a: R`$P=\left(\dfrac{\pi}{3},\ \dfrac{\sqrt3}{2}\right)$` }] },

{ n: 91, np: 37, del: 'B', parts: [
  { k: 'extrema', q: R`Funktionen $f(x)=2x^4-27x^2+54x$ har ett lokalt minimum för $x=-3$. Undersök om $f$ har något lokalt maximum.`,
    F: [{ t: 'list', v: ['-3', '3/2'], l: R`$f'(x)=0$ för $x=$` }, { t: 'choice', o: [R`Ja, ett lokalt maximum i $x=\frac32$`, R`Nej, $x=\frac32$ är en terrasspunkt`, R`Ja, ett lokalt maximum i $x=-3$`], v: 1, l: 'Slutsats' }],
    p: [['AR', R`Godtagbar ansats, t.ex. kommer fram till att $f'(x)$ innehåller faktorn $x+3$`], ['AR', R`Med godtagbar fortsättning, bestämmer derivatans andra nollställe, $x=\frac32$`], ['AR', 'Med i övrigt välgrundat och nyanserat resonemang som visar att lokalt maximum saknas']],
    h: R`$f'(-3)=0$, så $x+3$ är en faktor i $f'(x)$. Dela upp och gör en teckentabell.`,
    s: [R`$f'(x)=8x^3-54x+54$`, R`$f'(-3)=0$, så $(x+3)$ är en faktor. Polynomdivision ger $f'(x)=(x+3)(8x^2-24x+18)$.`,
      R`$8x^2-24x+18=2(4x^2-12x+9)=2(2x-3)^2$, så $f'(x)=2(x+3)(2x-3)^2$`, R`Nollställen: $x=-3$ och $x=\dfrac32$ (dubbelrot).`,
      R`$(2x-3)^2\ge 0$, så $f'$ har samma tecken som $x+3$: $-$ före $-3$ och $+$ efter, även på båda sidor om $\frac32$.`, R`$x=\frac32$ är alltså en terrasspunkt. $f$ har inget lokalt maximum.`],
    a: R`Nej. $f'(x)=2(x+3)(2x-3)^2$, och $x=\frac32$ är en terrasspunkt. Lokalt maximum saknas.` }] },

{ n: 92, np: 38, del: 'B', parts: [
  { k: 'maxmin', q: R`I ett koordinatsystem ritas en rektangel med ett hörn i origo, ett hörn på positiva $x$-axeln, ett hörn på positiva $y$-axeln och ett hörn på grafen till funktionen $f(x)=-2\ln x$. Bestäm den största möjliga area som en sådan rektangel kan ha.`,
    F: [{ t: 'num', v: '2/e', exact: true, l: 'Största area =' }],
    p: [['APL', R`Godtagbar ansats, ställer upp ett uttryck för arean och bestämmer derivatans nollställe, $x=\frac1e$`], ['APL', 'Med i övrigt godtagbar lösning, inklusive verifiering av maximum, med korrekt svar'], ['AK', 'Lösningen går att följa, är välstrukturerad och använder matematiska symboler korrekt']],
    h: R`Hörnet på grafen är $(x,\,-2\ln x)$. Arean är bredd gånger höjd. Höjden är positiv bara om $0<x<1$.`,
    s: [R`Hörnet på grafen är $(x,\,-2\ln x)$ med $0<x<1$, så $A(x)=x\cdot(-2\ln x)=-2x\ln x$.`, R`$A'(x)=-2\ln x-2x\cdot\dfrac1x=-2\ln x-2$`,
      R`$A'(x)=0$ ger $\ln x=-1$, alltså $x=\dfrac1e$`, R`$A''(x)=-\dfrac2x<0$, så det är ett maximum.`, R`$A\!\left(\frac1e\right)=-\dfrac2e\cdot\ln\dfrac1e=-\dfrac2e\cdot(-1)=\dfrac2e$`],
    a: R`$\dfrac2e$ areaenheter` }] },

{ n: 93, np: 39, del: 'C', parts: [
  { k: 'apply', q: R`Under ett dygn i juli mättes temperaturen i Haparanda. Enligt en förenklad modell kan temperaturen under detta dygn beskrivas med sambandet $y=15+5\sin 0{,}26x$ där $y$ °C är temperaturen och $x$ är antalet timmar efter klockan 08.00. Bestäm förändringshastigheten för temperaturen när klockan är 12.00.`,
    F: [{ t: 'num', v: '0.658', l: R`$y'(4)\approx$`, ph: 'Ett tal i °C/h, t.ex. 1,23' }],
    p: [['EM', R`Godtagbar ansats, t.ex. inser att $y'(4)$ ska bestämmas`], ['EM', 'Med i övrigt godtagbar lösning med godtagbart svar']],
    h: R`Klockan 12.00 är $x=4$. Bestäm $y'(4)$. Räknaren ska stå på radianer.`,
    s: [R`Klockan 12.00 är 4 timmar efter 08.00, så $x=4$.`, R`$y'(x)=5\cdot0{,}26\cos 0{,}26x=1{,}3\cos 0{,}26x$`, R`$y'(4)=1{,}3\cos 1{,}04\approx0{,}66$`],
    a: R`Ca $0{,}66$ °C/h` }] },

{ n: 94, np: 40, del: 'C', parts: [
  { k: 'value', q: R`Bestäm $f'\!\left(\dfrac{\pi}{5}\right)$ om $f(x)=2\cos 3x$. Svara med två decimaler. Endast svar krävs.`,
    F: [{ t: 'num', v: '-5.706', l: R`$f'\!\left(\frac{\pi}{5}\right)\approx$` }],
    p: [['EP', 'Godtagbart svar']],
    h: R`Derivera först. Räknaren ska stå på radianer.`,
    s: [R`$f'(x)=2\cdot(-\sin 3x)\cdot3=-6\sin 3x$`, R`$f'\!\left(\frac{\pi}{5}\right)=-6\sin\dfrac{3\pi}{5}\approx-5{,}71$`],
    a: R`$f'\!\left(\frac{\pi}{5}\right)\approx-5{,}71$` }] },

{ n: 95, np: 41, del: 'C', fig: 'np41', i: R`Figuren visar kurvan $y=x+2\cos x$ och linjen $y=3$ samt deras skärningspunkt $P$.`, parts: [
  { k: 'value', q: R`Bestäm lutningen på kurvan $y=x+2\cos x$ i punkten $P$. Svara med minst tre värdesiffror.`,
    F: [{ t: 'num', v: '2.658', l: 'Lutning ≈' }],
    p: [['EPL', R`Godtagbar ansats, bestämmer ett godtagbart värde på $P$:s $x$-koordinat, $x=4{,}12$`], ['EPL', 'Med i övrigt godtagbar lösning med godtagbart svar']],
    h: R`Lös $x+2\cos x=3$ grafiskt på räknaren. Sätt sedan in $x$ i derivatan.`,
    s: [R`Lös $x+2\cos x=3$ med räknaren. Figuren visar att $P$ ligger till höger om dalen: $x\approx4{,}12$.`, R`$y'=1-2\sin x$`, R`$y'(4{,}119)=1-2\sin 4{,}119\approx2{,}66$`],
    a: R`Lutningen är ca $2{,}66$` }] },

{ n: 96, np: 42, del: 'C', parts: [
  { k: 'value', q: R`Kurvan $y=x^2+\cos x$ har en tangent i den punkt där $x$-koordinaten är 2,5. Bestäm tangentens lutning. Svara med minst tre värdesiffror.`,
    F: [{ t: 'num', v: '4.4015', l: 'Lutning ≈' }],
    p: [['EB', R`Godtagbar ansats, t.ex. anger att $y'(2{,}5)$ ska bestämmas`], ['EP', 'Med i övrigt godtagbar lösning med godtagbart svar']],
    h: R`Tangentens lutning är derivatans värde i punkten. Räknaren ska stå på radianer.`,
    s: [R`$y'=2x-\sin x$`, R`$y'(2{,}5)=5-\sin 2{,}5\approx5-0{,}598=4{,}40$`],
    a: R`Lutningen är ca $4{,}40$` }] },

{ n: 97, np: 43, del: 'C', i: R`Vid ett laboratorieexperiment som pågår under sju dygn mäts temperaturen i ett preparat regelbundet. Man har funnit att sambandet mellan tid och temperatur kan beskrivas genom $y(x)=122+20\sin\dfrac{\pi(x+15)}{7}$, där $y(x)$ är temperaturen i °C och $x$ är tiden i dygn från experimentets början.`, parts: [
  { L: 'a', k: 'apply', q: 'Vilken temperatur har preparatet när experimentet påbörjas?',
    F: [{ t: 'num', v: '130.68', l: R`$y(0)\approx$`, ph: 'Ett tal i °C, t.ex. 120,5' }],
    p: [['EM', 'Godtagbar lösning']],
    h: R`Experimentet börjar när $x=0$. Räknaren ska stå på radianer.`,
    s: [R`$y(0)=122+20\sin\dfrac{15\pi}{7}$`, R`$\approx122+20\cdot0{,}434\approx130{,}7$`],
    a: R`Ca $130{,}7$ °C` },
  { L: 'b', k: 'apply', q: 'Med vilken hastighet ändras temperaturen vid den tidpunkt då experimentet pågått i 5,0 dygn?',
    F: [{ t: 'num', v: '-8.087', l: R`$y'(5)\approx$`, ph: 'Ett tal i °C/dygn' }],
    p: [['EM', R`Godtagbar ansats, t.ex. inser att det sökta värdet är $y'(5)$`], ['CPL', 'Med i övrigt godtagbar lösning och korrekt svar']],
    h: R`Derivera. Inre derivatan av $\dfrac{\pi(x+15)}{7}$ är $\dfrac{\pi}{7}$.`,
    s: [R`$y'(x)=20\cdot\dfrac{\pi}{7}\cos\dfrac{\pi(x+15)}{7}$`, R`$y'(5)=\dfrac{20\pi}{7}\cos\dfrac{20\pi}{7}\approx8{,}976\cdot(-0{,}901)\approx-8{,}09$`, R`Minustecknet betyder att temperaturen sjunker.`],
    a: R`Ca $-8{,}09$ °C/dygn (temperaturen sjunker)` }] },

{ n: 98, np: 44, del: 'C', i: R`Tidvatten är ett fenomen som uppstår på grund av månens dragningskraft på havsvattnet. Under ett dygn uppstår det både ebb (lågvatten) och flod (högvatten). De största skillnaderna mellan ebb och flod på jorden finns vid Newfoundland på Kanadas ostkust. Enligt en förenklad modell kan vattennivån under ett visst dygn vid Newfoundland beskrivas med funktionen $y=8{,}0+8{,}0\cos 0{,}52x$ där $y$ är vattnets höjd i meter jämfört med lägsta vattennivån och $x$ är antalet timmar efter klockan 03.00.`, parts: [
  { L: 'a', k: 'maxmin', q: R`Bestäm höjdskillnaden mellan högsta och lägsta vattennivån enligt modellen ovan. Endast svar krävs.`, F: [{ t: 'num', v: '16', l: 'Höjdskillnad (m) =' }], p: [['EM', 'Korrekt svar']],
    h: R`$\cos 0{,}52x$ varierar mellan $-1$ och $1$.`,
    s: [R`Högsta nivån: $8{,}0+8{,}0\cdot1=16$ m.`, R`Lägsta nivån: $8{,}0+8{,}0\cdot(-1)=0$ m.`, R`Skillnaden är $16-0=16$ m.`], a: R`$16$ m` },
  { L: 'b', k: 'apply', q: R`Utgå från modellen ovan och bestäm med vilken hastighet vattnets höjd ändras då klockan är 13.00`, F: [{ t: 'num', v: '-4.16sin(5.2)', tol: 0.02, l: 'Hastighet (m/h) =' }],
    p: [['EM', R`Godtagbar ansats, visar insikt om att det sökta värdet motsvaras av $y'(10)$`], ['CM', 'Med i övrigt godtagbar lösning med godtagbart svar']],
    h: R`Klockan 13.00 är 10 timmar efter 03.00. Räkna ut $y'(10)$ i radianer.`,
    s: [R`$x=13-3=10$`, R`$y'(x)=8{,}0\cdot(-\sin 0{,}52x)\cdot0{,}52=-4{,}16\sin 0{,}52x$`, R`$y'(10)=-4{,}16\sin 5{,}2\approx3{,}7$`, R`Vattnet stiger med ungefär $3{,}7$ m/h.`], a: R`$3{,}7$ m/h` }] },

{ n: 99, np: 45, del: 'C', fig: 'np45', parts: [
  { k: 'apply', q: R`Ett företag ska bygga en stuga i en backe i Alperna och vill veta backens lutning. Enligt en förenklad modell kan backens form beskrivas med sambandet $h(x)=4{,}1-\dfrac{5+3e^x}{6+e^x}$ där $h(x)$ är höjden i km över havet och $x$ är sträckan i km i horisontell riktning. Företaget ska bygga stugan på den del av backen som ligger på höjden 1,4 km över havet. Bestäm vilken lutning backen har där stugan ska byggas. Svara med minst två värdesiffror.`,
    F: [{ t: 'num', v: '-13*(112/3)/(6+112/3)^2', l: 'Lutning =' }],
    p: [['CM', R`Godtagbar ansats, t.ex. löser ekvationen $h(x)=1{,}4$`], ['CM', 'Med i övrigt godtagbar lösning med godtagbart svar']],
    h: R`Lös först $h(x)=1{,}4$. Lutningen är $h'$ i den punkten.`,
    s: [R`$h(x)=1{,}4$ ger $\dfrac{5+3e^x}{6+e^x}=2{,}7$, alltså $5+3e^x=16{,}2+2{,}7e^x$`, R`$0{,}3e^x=11{,}2$ ger $e^x=\dfrac{112}{3}$ och $x\approx3{,}62$`, R`Kvotregeln: $h'(x)=-\dfrac{3e^x(6+e^x)-(5+3e^x)e^x}{(6+e^x)^2}=-\dfrac{13e^x}{(6+e^x)^2}$`, R`$h'(3{,}62)\approx-0{,}26$. Backen lutar alltså nedåt med ungefär $0{,}26$ (26 %).`],
    a: R`$-0{,}26$`, note: R`Även svaret $0{,}26$ (eller 26 %) godtas på provet.` }] },

{ n: 100, np: 46, del: 'C', fig: 'np46', i: R`Anna har fått i uppgift att lösa följande problem: En behållare har formen av en rät cirkulär kon, se figur. Vatten rinner in i behållaren med hastigheten 15 liter/min. Med vilken hastighet ökar vattennivåns höjd då den är 3,0 dm? Anna kommer fram till sambandet $V=0{,}64h^3$, där $V$ är volymen i liter och $h$ är vattennivåns höjd i dm. Sedan vet hon inte hur hon ska fortsätta.`, parts: [
  { L: 'a', k: 'apply', q: 'Hjälp Anna att fullfölja lösningen.', F: [{ t: 'num', v: '150/(1.92*9)', l: 'Hastighet (cm/min) =' }],
    p: [['CPL', R`Godtagbar ansats, t.ex. använder kedjeregeln och ställer upp $\frac{dV}{dt}=\frac{dV}{dh}\cdot\frac{dh}{dt}$`], ['CPL', 'Med i övrigt godtagbar lösning med godtagbart svar']],
    h: R`Kedjeregeln: $\dfrac{dV}{dt}=\dfrac{dV}{dh}\cdot\dfrac{dh}{dt}$. En liter är en kubikdecimeter.`,
    s: [R`$\dfrac{dV}{dh}=1{,}92h^2$, så vid $h=3{,}0$ är $\dfrac{dV}{dh}=1{,}92\cdot9=17{,}28$`, R`$\dfrac{dV}{dt}=15$ liter/min $=15$ dm³/min`, R`$\dfrac{dh}{dt}=\dfrac{15}{17{,}28}\approx0{,}868$ dm/min $\approx8{,}7$ cm/min`], a: R`$8{,}7$ cm/min` },
  { L: 'b', k: 'apply', q: R`Visa hur Anna kan ha gjort för att komma fram till sambandet $V=0{,}64h^3$.`, F: [],
    p: [['CR', R`Godtagbar ansats, t.ex. ställer upp sambandet $r=h\cdot\tan 38^\circ$`], ['CR', R`Med ett i övrigt utförligt resonemang som visar att $V=0{,}64h^3$`], ['CK', 'Lösningen går att följa, är välstrukturerad och använder matematiska symboler korrekt']],
    h: R`Vinkeln $38^\circ$ ligger mellan konens axel och sidan. Uttryck vattenytans radie $r$ med $h$.`,
    s: [R`I den rätvinkliga triangeln med vinkeln $38^\circ$ är $\tan 38^\circ=\dfrac{r}{h}$, så $r=h\tan 38^\circ$.`, R`Konens volym: $V=\dfrac{\pi r^2h}{3}=\dfrac{\pi(h\tan 38^\circ)^2h}{3}=\dfrac{\pi\tan^2 38^\circ}{3}\,h^3$`, R`$\dfrac{\pi\tan^2 38^\circ}{3}\approx0{,}64$, alltså $V\approx0{,}64h^3$ (liter, med $h$ i dm).`],
    a: R`$V=\dfrac{\pi\tan^2 38^\circ}{3}h^3\approx0{,}64h^3$` }] },

{ n: 101, np: 47, del: 'C', parts: [
  { integ: 'int', k: 'apply', q: R`Vid odling av en viss bakterie på en odlingsplatta kan tillväxthastigheten av antalet bakterier beskrivas med sambandet $\dfrac{dN}{dt}=\dfrac{1000}{1+0{,}3t}$ där $N$ är antalet bakterier och $t$ är tiden i timmar från odlingens början. Bestäm ökningen av antalet bakterier under de första 8 timmarna.`,
    F: [{ t: 'num', v: '1000/0.3*ln(3.4)', tol: 0.02, l: 'Ökning =' }],
    p: [['CM', R`Godtagbar ansats, tecknar ett godtagbart uttryck för ökningen, t.ex. $\int_0^8\frac{1000}{1+0{,}3t}\,dt$`], ['CM', 'Med i övrigt godtagbar lösning med godtagbart svar']],
    h: R`Ökningen är integralen av tillväxthastigheten från $t=0$ till $t=8$.`,
    s: [R`Ökningen är $\displaystyle\int_0^8\dfrac{1000}{1+0{,}3t}\,dt$`, R`En primitiv funktion är $\dfrac{1000}{0{,}3}\ln(1+0{,}3t)$ (kontrollera genom att derivera).`, R`$\dfrac{1000}{0{,}3}\big(\ln 3{,}4-\ln 1\big)\approx4079$`, R`Antalet bakterier ökar med ungefär 4100.`], a: R`Ungefär $4100$ bakterier` }] },

{ n: 102, np: 48, del: 'C', parts: [
  { k: 'apply', q: R`En behållare fylls med vatten. Vattnets volym ges av $V=\dfrac{\pi h^3}{4}$ där $V$ är vattenvolymen i dm³ och $h$ är vattenytans höjd i dm. Vattnet rinner in i behållaren med hastigheten 36 liter/minut. Bestäm med vilken hastighet vattenytans höjd ökar i behållaren då höjden är 2,5 dm.`,
    F: [{ t: 'num', v: '36/(3pi*2.5^2/4)', tol: 0.02, l: 'Hastighet (dm/min) =' }],
    p: [['CPL', R`Godtagbar ansats, t.ex. använder kedjeregeln och sätter in $\frac{dV}{dt}=36$ eller $\frac{dV}{dh}=\frac{3\pi h^2}{4}$`], ['CPL', 'Med i övrigt godtagbar lösning med godtagbart svar'], ['CK', 'Lösningen går att följa, är välstrukturerad och använder matematiska symboler korrekt']],
    h: R`$\dfrac{dV}{dt}=\dfrac{dV}{dh}\cdot\dfrac{dh}{dt}$ och 36 liter = 36 dm³.`,
    s: [R`$\dfrac{dV}{dh}=\dfrac{3\pi h^2}{4}$, vid $h=2{,}5$: $\dfrac{3\pi\cdot6{,}25}{4}\approx14{,}73$`, R`$\dfrac{dV}{dt}=36$ dm³/min`, R`$\dfrac{dh}{dt}=\dfrac{36}{14{,}73}\approx2{,}4$ dm/min`], a: R`$2{,}4$ dm/min` }] },

{ n: 103, np: 49, del: 'C', parts: [
  { k: 'apply', q: R`En ring av svampar i gräsmattan kallas för en häxring. Enligt gammal folktro var det häxor som dansade så att en ring uppstod. Egentligen bildas häxringar från en enstaka svampkoloni. Häxringars area ökar med tiden. I en viss cirkelformad häxring ökar radien med 20 cm/år. Bestäm hur snabbt häxringens area ökar när radien är 75 cm.`,
    F: [{ t: 'num', v: '0.3pi', l: 'Areaökning (m²/år) =' }],
    p: [['CM', R`Godtagbar ansats, t.ex. ställer upp $\frac{dA}{dt}=\frac{dA}{dr}\cdot\frac{dr}{dt}$ och inser att $\frac{dr}{dt}=20$ eller att $\frac{dA}{dr}=2\pi r$`], ['CM', 'Med i övrigt godtagbar lösning med godtagbart svar'], ['CK', 'Lösningen går att följa, är välstrukturerad och använder matematiska symboler korrekt']],
    h: R`$A=\pi r^2$. Använd kedjeregeln $\dfrac{dA}{dt}=\dfrac{dA}{dr}\cdot\dfrac{dr}{dt}$.`,
    s: [R`$A=\pi r^2$ ger $\dfrac{dA}{dr}=2\pi r$`, R`$\dfrac{dA}{dt}=2\pi r\cdot\dfrac{dr}{dt}=2\pi\cdot75\cdot20\approx9425$ cm²/år`, R`$9425$ cm² $\approx0{,}94$ m², alltså $0{,}94$ m²/år`], a: R`$0{,}94$ m²/år` }] },

{ n: 104, np: 50, del: 'C', fig: 'np50', i: R`En kula hänger i en fjäder som är fäst i ett tak. Kulan dras ned till läge $P$ och släpps. Den rör sig då lodrätt mellan vändlägena $P$ och $Q$. Se figur. Enligt en enkel modell kan kulans avstånd från taket beskrivas med funktionen $f(t)=A\cos kt+B$, där $d$ meter är kulans avstånd från taket $t$ sekunder efter att kulan släppts. Tiden för 10 svängningar mäts till 20 sekunder. En svängning är då kulan rör sig från $P$ till $Q$ och tillbaka till $P$.`, parts: [
  { L: 'a', k: 'apply', q: R`Bestäm konstanterna $A$, $B$ och $k$.`, F: [{ t: 'num', v: '0.15', l: R`$A=$` }, { t: 'num', v: '0.4', l: R`$B=$` }, { t: 'num', v: 'pi', l: R`$k=$` }],
    p: [['CB', 'Godtagbar ansats, bestämmer minst en av konstanterna korrekt'], ['CB', 'Med i övrigt godtagbar lösning med korrekt svar']],
    h: R`$B$ är mittläget och $A$ halva avståndet mellan vändlägena. En svängning tar 2 s.`,
    s: [R`Mittläget: $B=\dfrac{0{,}25+0{,}55}{2}=0{,}40$`, R`Amplituden: $A=\dfrac{0{,}55-0{,}25}{2}=0{,}15$. Positiv, eftersom $f(0)=0{,}55$ (kulan startar i $P$, längst ned).`, R`Perioden är $\dfrac{20}{10}=2$ s, så $k=\dfrac{2\pi}{2}=\pi$`],
    a: R`$A=0{,}15$, $B=0{,}40$ och $k=\pi$` },
  { L: 'b', k: 'apply', q: R`Bestäm kulans fart då den befinner sig mittemellan $P$ och $Q$.`, F: [{ t: 'num', v: '0.15pi', l: 'Fart (m/s) =' }],
    p: [['AM', 'Godtagbar lösning med godtagbart svar']],
    h: R`Farten är $|f'(t)|$. Mittemellan är $\cos \pi t=0$, alltså $\sin\pi t=\pm1$.`,
    s: [R`$f(t)=0{,}15\cos\pi t+0{,}40$ ger $f'(t)=-0{,}15\pi\sin\pi t$`, R`Mittemellan $P$ och $Q$ är $f(t)=0{,}40$, alltså $\cos\pi t=0$ och $\sin\pi t=\pm1$.`, R`Farten är $|f'(t)|=0{,}15\pi\approx0{,}47$ m/s`], a: R`$0{,}47$ m/s`, note: R`Även svaret $-0{,}47$ m/s godtas på provet.` }] },

{ n: 105, np: 51, del: 'C', parts: [
  { k: 'apply', q: R`Festfixarfirman Skoj & Ploj blåser upp ballonger med ett tryckluftsaggregat. Ballongerna kan anses vara klotformade och varje ballong ska blåsas upp till volymen 5,5 liter. Ballongens radie ökar med 3,5 cm/s vid det tillfälle då dess radie är 6,0 cm. Aggregatet ger jämn luftpåfyllning så att volymen ökar med konstant hastighet. Bestäm hur lång tid det tar att blåsa upp en ballong som från början är tom.`,
    F: [{ t: 'num', v: '5500/(4pi*36*3.5)', tol: 0.02, l: 'Tid (s) =' }],
    p: [['CM', R`Godtagbar ansats, ställer upp kedjeregeln och identifierar $\frac{dV}{dr}$, t.ex. $\frac{dV}{dt}=\frac{dV}{dr}\cdot3{,}5$`], ['CM', R`Med godtagbar fortsättning, beräknar $\frac{dV}{dt}\approx1583$ cm³/s`], ['AM', 'Med i övrigt godtagbar lösning med godtagbart svar'], ['AK', 'Lösningen är lätt att följa, välstrukturerad och använder matematiska symboler korrekt']],
    h: R`Volymen ökar lika fort hela tiden. Räkna ut $\dfrac{dV}{dt}$ när $r=6{,}0$ cm.`,
    s: [R`$V=\dfrac{4\pi r^3}{3}$ ger $\dfrac{dV}{dr}=4\pi r^2$`, R`$\dfrac{dV}{dt}=4\pi\cdot6^2\cdot3{,}5\approx1583$ cm³/s, och det gäller hela tiden.`, R`$5{,}5$ liter $=5500$ cm³`, R`Tiden: $\dfrac{5500}{1583}\approx3{,}5$ s`], a: R`$3{,}5$ s` }] },

{ n: 106, np: 52, del: 'C', fig: 'f51', parts: [
  { k: 'chain', dup: '51', q: R`Figurerna visar kurvorna $y=p(x)$ och $y=q(x)$ samt tangenterna till dessa för $x=2$. Låt $r(x)=p(x)\cdot q(x)$ och bestäm $r'(2)$.`, F: [{ t: 'num', v: '-3', l: R`$r'(2)=$` }],
    p: [['AB', R`Godtagbar ansats, t.ex. anger att $r'(2)=p(2)q'(2)+p'(2)q(2)$`], ['APL', 'Med i övrigt godtagbar lösning med godtagbart svar']],
    h: R`Produktregeln i punkten. Läs av $p(2)$, $q(2)$ och tangenternas lutningar.`,
    s: [R`$p(2)=3$ och tangenten genom $(0,-1)$ och $(2,3)$ ger $p'(2)=2$`, R`$q(2)=-1$ och tangenten genom $(-1,0)$ och $(2,-1)$ ger $q'(2)=-\frac13$`, R`$r'(2)=p'(2)q(2)+p(2)q'(2)=2\cdot(-1)+3\cdot\left(-\frac13\right)=-3$`], a: R`$r'(2)=-3$` }] },

{ n: 107, np: 53, del: 'C', parts: [
  { k: 'chain', dup: '50', q: R`Funktionerna $f$ och $g$ är deriverbara. Man bildar en ny funktion $h(x)=(f(x))^2+(g(x))^2$. För funktionerna $f$ och $g$ gäller $f(0)=2$, $g(0)=1$, $f'(x)=g(x)$ och $g'(x)=-f(x)$. Bestäm $h'(x)$ och använd resultatet till att visa att $h(x)=5$ för alla $x$.`, F: [],
    p: [['CPL', R`Korrekt bestämning av $h'(x)$`], ['CPL', R`Och visat att $h'(x)=0$`], ['APL', R`Visat att $h(x)=5$`], ['AR', R`Motiverat att $h(x)$ är konstant`]],
    h: R`Kedjeregeln: $D\,(f(x))^2=2f(x)f'(x)$. Ersätt sedan $f'$ och $g'$.`,
    s: [R`$h'(x)=2f(x)f'(x)+2g(x)g'(x)$`, R`$=2f(x)g(x)+2g(x)(-f(x))=0$`, R`Derivatan är 0 för alla $x$, så $h$ är konstant.`, R`$h(0)=2^2+1^2=5$, alltså $h(x)=5$ för alla $x$.`],
    a: R`$h'(x)=0$, så $h$ är konstant och $h(x)=h(0)=5$` }] },

{ n: 108, np: 54, del: 'C', i: R`Efter en måltid stiger normalt blodsockerhalten till en början, för att sedan sjunka. Johan har fått sin blodsockerhalt undersökt under en tvåtimmarsperiod efter att han har ätit frukost. Enligt en förenklad modell kan blodsockerhalten under denna period beskrivas med sambandet $y=0{,}032x^2e^{-0{,}070x}+0{,}4$ där $y$ är blodsockerhalten i millimolar och $x$ är tiden i minuter efter frukostens slut.`, parts: [
  { L: 'a', k: 'apply', q: 'Bestäm med vilken hastighet som Johans blodsockerhalt ändras 60 minuter efter frukostens slut.', F: [{ t: 'num', v: '0.032e^(-4.2)(120-0.07*3600)', l: 'Hastighet (millimolar/min) =' }],
    p: [['CM', R`Godtagbar ansats, t.ex. anger att $y'(60)$ ska bestämmas`], ['CM', 'Med i övrigt godtagbar lösning med godtagbart svar']],
    h: R`Produktregeln på $0{,}032x^2\cdot e^{-0{,}070x}$. Sätt sedan in $x=60$.`,
    s: [R`$y'(x)=0{,}032\left(2x\,e^{-0{,}070x}+x^2\cdot(-0{,}070)e^{-0{,}070x}\right)=0{,}032e^{-0{,}070x}(2x-0{,}070x^2)$`, R`$y'(60)=0{,}032e^{-4{,}2}(120-252)\approx-0{,}063$`, R`Blodsockerhalten minskar med ungefär $0{,}063$ millimolar per minut.`], a: R`$-0{,}063$ millimolar/minut` },
  { L: 'b', k: 'apply', q: 'Bestäm när Johans blodsockerhalt ökar som snabbast.', F: [{ t: 'num', v: '(2-sqrt(2))/0.07', l: 'Tid (min) =' }],
    p: [['AM', R`Godtagbar ansats, t.ex. anger att ett maximum av $y'(x)$ ska bestämmas`], ['AM', 'Med i övrigt godtagbar lösning med godtagbart svar']],
    h: R`Sök största värdet av $y'(x)$. Lös $y''(x)=0$, eller använd grafen till $y'$ på räknaren.`,
    s: [R`Vi söker maximum för $y'(x)=0{,}032e^{-0{,}070x}(2x-0{,}070x^2)$.`, R`$y''(x)=0{,}032e^{-0{,}070x}\big((2-0{,}14x)-0{,}070(2x-0{,}070x^2)\big)=0{,}032e^{-0{,}070x}(0{,}0049x^2-0{,}28x+2)$`, R`$0{,}0049x^2-0{,}28x+2=0$ ger $x=\dfrac{2\pm\sqrt2}{0{,}070}$, alltså $x\approx8{,}4$ eller $x\approx48{,}8$`, R`$y'$ är positiv och har sitt största värde vid $x\approx8{,}4$ (vid $48{,}8$ har $y'$ ett minimum). Blodsockret ökar snabbast efter ungefär 8,4 minuter.`],
    a: R`Efter ungefär $8{,}4$ minuter` }] },

{ n: 109, np: 55, del: 'C', fig: 'np55', i: R`Cecilia och Laila har fått i uppgift att lösa följande problem: En sfärisk behållare har radien 5,0 dm. Vatten fylls på uppifrån med hastigheten 3,0 liter/min. Med vilken hastighet ökar vattendjupet $h$ då det är 2,5 dm? De inser att de måste bestämma vattenvolymen som funktion av höjden. Cecilia genomför den bestämningen genom att ställa upp en rotationsvolym och kommer fram till $V(h)=\dfrac{\pi}{3}\left(15h^2-h^3\right)$ där $V$ är vattenvolymen i dm³ och $h$ är vattendjupet i dm. Sedan använder Laila detta volymuttryck för att beräkna den efterfrågade hastigheten. Hon får svaret 0,051 dm/min.`, parts: [
  { L: 'a', k: 'apply', q: R`Använd sambandet $V(h)=\dfrac{\pi}{3}\left(15h^2-h^3\right)$ och genomför Lailas beräkning.`, F: [{ t: 'num', v: '3/(18.75pi)', l: 'Hastighet (dm/min) =' }],
    p: [['CPL', R`Godtagbar ansats, t.ex. tecknar kedjeregeln och bestämmer $\frac{dV}{dh}$ eller inser att $\frac{dV}{dt}=3$`], ['CPL', 'Med i övrigt godtagbar lösning som ger svaret 0,051 dm/min']],
    h: R`$\dfrac{dV}{dt}=\dfrac{dV}{dh}\cdot\dfrac{dh}{dt}$ med $\dfrac{dV}{dt}=3$.`,
    s: [R`$V(h)=\dfrac{\pi}{3}(15h^2-h^3)$ ger $\dfrac{dV}{dh}=\dfrac{\pi}{3}(30h-3h^2)=\pi(10h-h^2)$`, R`Vid $h=2{,}5$: $\dfrac{dV}{dh}=\pi(25-6{,}25)=18{,}75\pi\approx58{,}9$`, R`$\dfrac{dh}{dt}=\dfrac{3}{18{,}75\pi}\approx0{,}051$ dm/min`], a: R`$0{,}051$ dm/min` },
  { L: 'b', integ: 'int', k: 'apply', q: R`Genomför Cecilias bestämning av formeln $V(h)=\dfrac{\pi}{3}\left(15h^2-h^3\right)$`, F: [],
    p: [['APL', R`Godtagbar ansats, t.ex. ställer upp ett korrekt integraluttryck för vattenvolymen, t.ex. $\int_{5-h}^{5}\pi\left(5^2-x^2\right)dx$`], ['APL', R`Med i övrigt godtagbar lösning som leder till $V(h)=\frac{\pi}{3}\left(15h^2-h^3\right)$`]],
    h: R`Se klotet som cirkeln $x^2+y^2=25$ roterad. En skiva på avståndet $x$ från medelpunkten har radien $\sqrt{25-x^2}$.`,
    s: [R`Vattnet fyller den del av klotet som ligger mellan avstånden $5-h$ och $5$ från medelpunkten. En skiva där har arean $\pi(25-x^2)$.`, R`$V(h)=\displaystyle\int_{5-h}^{5}\pi(25-x^2)\,dx=\pi\left[25x-\dfrac{x^3}{3}\right]_{5-h}^{5}$`, R`Övre gränsen: $125-\dfrac{125}{3}=\dfrac{250}{3}$. Undre gränsen: $25(5-h)-\dfrac{(5-h)^3}{3}=\dfrac{250}{3}-5h^2+\dfrac{h^3}{3}$`, R`$V(h)=\pi\left(5h^2-\dfrac{h^3}{3}\right)=\dfrac{\pi}{3}\left(15h^2-h^3\right)$`],
    a: R`$V(h)=\displaystyle\int_{5-h}^{5}\pi(25-x^2)\,dx=\dfrac{\pi}{3}\left(15h^2-h^3\right)$` }] },

{ n: 110, np: 56, del: 'C', fig: 'np56', parts: [
  { k: 'apply', q: R`En laserpekare är placerad på en roterande skiva. Där laserstrålen från laserpekaren träffar en vägg syns en röd ljuspunkt. Avståndet mellan väggen och den roterande skivans mittpunkt är $L$ meter. Vid tiden $t=0$ lyser laserstrålen vinkelrätt mot väggen, se figur 1. Skivan med laserpekaren roterar så att den röda ljuspunkten rör sig åt höger på väggen. Vid tiden $t$ sekunder har skivan roterat vinkeln $v$ radianer och ljuspunkten rört sig sträckan $x$ meter längs väggen. Se figur 2. Skivan roterar med konstant vinkelhastighet $C$ radianer/s så att $v=C\cdot t$. Ljuspunkten rör sig längs väggen med hastigheten $\dfrac{dx}{dt}$. Bestäm ett uttryck för hastigheten $\dfrac{dx}{dt}$.`,
    F: [{ t: 'expr', v: 'c*l/(cos(c*t))^2', vars: ['t', 'c', 'l'], d: [-0.5, 0.5], l: R`$\dfrac{dx}{dt}=$` }],
    p: [['AM', R`Godtagbar ansats, t.ex. tecknar uttrycket $x=L\tan Ct$`], ['AM', 'Med i övrigt godtagbar lösning med korrekt svar']],
    h: R`I den rätvinkliga triangeln i figur 2 är $\tan v=\dfrac{x}{L}$.`,
    s: [R`$\tan v=\dfrac{x}{L}$, så $x=L\tan v=L\tan Ct$`, R`$D\,\tan u=\dfrac{1}{\cos^2u}$ (se uppgift 20c). Inre derivatan av $Ct$ är $C$.`, R`$\dfrac{dx}{dt}=L\cdot\dfrac{1}{\cos^2 Ct}\cdot C=\dfrac{CL}{\cos^2 Ct}$`],
    a: R`$\dfrac{dx}{dt}=\dfrac{CL}{\cos^2 Ct}$`, note: R`Även svaret $\dfrac{CL}{\cos^2 v}$ godtas på provet. Skriv svaret med $t$ här.` }] },

{ n: 111, np: 57, del: 'C', fig: 'np57', parts: [
  { k: 'chain', q: R`Figuren visar grafen till funktionen $f$. En ny funktion $g$ definieras av $g(x)=(f(x))^2$. Bestäm $g'(1)$.`, F: [{ t: 'num', v: '11.5', tol: 0.22, l: R`$g'(1)\approx$` }],
    p: [['AB', R`Godtagbar ansats, bestämmer $g'(x)$ korrekt, $g'(x)=2\cdot f(x)\cdot f'(x)$`]],
    h: R`Kedjeregeln: $g'(x)=2f(x)\cdot f'(x)$. Läs av $f(1)$ och lutningen i $x=1$ med en tangent.`,
    s: [R`$g'(x)=2f(x)\cdot f'(x)$, så $g'(1)=2f(1)\cdot f'(1)$`, R`Ur grafen: $f(1)=3$.`, R`En tangent i $x=1$ har lutningen ungefär 2, alltså $f'(1)\approx2$.`, R`$g'(1)\approx2\cdot3\cdot2=12$. Svar mellan 9 och 14 godtas.`],
    a: R`$g'(1)\approx12$ (mellan 9 och 14)` }] },

/* ---- Extrahäftet: "Övningar tillämpningar derivata" (15 uppgifter, Del B, digitala verktyg tillåtna).
   Lagras som n 112–126 med ext 1–15 och visas som "Extra 1–15". Poängen följer häftets bedömningsanvisningar.
   Extra 1 är samma som NP 39 och Extra 5 samma som NP 45. ---- */
{ n: 112, ext: 1, del: 'C', parts: [
  { k: 'apply', dup: '93', q: R`Under ett dygn i juli mättes temperaturen i Haparanda. Enligt en förenklad modell kan temperaturen under detta dygn beskrivas med sambandet $y=15+5\sin 0{,}26x$ där $y$ °C är temperaturen och $x$ är antalet timmar efter klockan 08.00. Bestäm förändringshastigheten för temperaturen när klockan är 12.00.`,
    F: [{ t: 'num', v: '0.658', l: R`$y'(4)\approx$`, ph: 'Ett tal i °C/h, t.ex. 1,23' }],
    p: [['EM', R`Godtagbar ansats, t.ex. inser att $y'(4)$ ska bestämmas`], ['EM', 'Med i övrigt godtagbar lösning med godtagbart svar']],
    h: R`Klockan 12.00 är $x=4$. Bestäm $y'(4)$. Räknaren ska stå på radianer.`,
    s: [R`Klockan 12.00 är 4 timmar efter 08.00, så $x=4$.`, R`$y'(x)=5\cdot0{,}26\cos 0{,}26x=1{,}3\cos 0{,}26x$`, R`$y'(4)=1{,}3\cos 1{,}04\approx0{,}66$`],
    a: R`Ca $0{,}66$ °C/h` }] },

{ n: 113, ext: 2, del: 'C', parts: [
  { k: 'apply', q: R`En ballongförsäljare fyller sina ballonger med heliumgas. Gasen pumpas in med hastigheten 1 dm³ gas per sekund. Med vilken hastighet växer radien i en klotformad ballong, då radien är 1,5 dm?`,
    F: [{ t: 'num', v: '1/(9*pi)', tol: 0.002, l: R`$\dfrac{dr}{dt}\approx$`, ph: 'Ett tal i dm/s' }],
    p: [['EM', 'Betecknar kedjeregeln korrekt'], ['EPL', R`Deriverar $V(r)$ och ersätter värden i kedjeregeln`], ['CPL', 'Med övrig godtagbar lösning och svar']],
    h: R`Klotets volym är $V=\dfrac{4\pi r^3}{3}$. Kedjeregeln: $\dfrac{dV}{dt}=\dfrac{dV}{dr}\cdot\dfrac{dr}{dt}$, och $\dfrac{dV}{dt}=1$.`,
    s: [R`$V=\dfrac{4\pi r^3}{3}$ ger $\dfrac{dV}{dr}=4\pi r^2$`, R`Kedjeregeln: $\dfrac{dV}{dt}=\dfrac{dV}{dr}\cdot\dfrac{dr}{dt}$, alltså $1=4\pi\cdot1{,}5^2\cdot\dfrac{dr}{dt}$`, R`$\dfrac{dr}{dt}=\dfrac{1}{9\pi}\approx0{,}035$ dm/s`],
    a: R`Ca $0{,}035$ dm/s` }] },

{ n: 114, ext: 3, del: 'C', parts: [
  { k: 'apply', q: R`En kub har sidan $s$ cm. Kubens sidlängd ökar med 0,12 cm/s. Hur snabbt ökar kubens volym när kubens sida är 15 cm?`,
    F: [{ t: 'num', v: '81', l: R`$\dfrac{dV}{dt}=$`, ph: 'Ett tal i cm³/s' }],
    p: [['CPL', R`Godtagbar ansats, t.ex. tecknar $\frac{dV}{dt}=\frac{dV}{ds}\cdot\frac{ds}{dt}$ och bestämmer $\frac{dV}{ds}=3s^2$`], ['CP', 'Med i övrigt godtagbar lösning och korrekt svar'], ['CK', 'Lösningen går att följa, är någorlunda fullständig och välstrukturerad, och symbolerna används med viss anpassning till syfte och situation']],
    h: R`$V=s^3$. Kedjeregeln: $\dfrac{dV}{dt}=\dfrac{dV}{ds}\cdot\dfrac{ds}{dt}$.`,
    s: [R`$V=s^3$ ger $\dfrac{dV}{ds}=3s^2$`, R`$\dfrac{dV}{dt}=\dfrac{dV}{ds}\cdot\dfrac{ds}{dt}=3s^2\cdot0{,}12=0{,}36s^2$`, R`$s=15$: $\dfrac{dV}{dt}=0{,}36\cdot225=81$ cm³/s`],
    a: R`$81$ cm³/s` }] },

{ n: 115, ext: 4, del: 'C', fig: 'x4', parts: [
  { k: 'apply', q: R`En konformad vattenuppsamlare som fångar vatten står uppställd med spetsen nedåt. Den fylls med 30 kubikdecimeter per minut. Konens basradie är 2 meter. Höjden är 10 meter. Hur snabbt ökar vattennivån när den har fyllts upp till 3 meter? Svara exakt.`,
    F: [{ t: 'num', v: '5/(6*pi)', exact: true, l: R`$\dfrac{dh}{dt}=$`, ph: 'Exakt, i dm/min, t.ex. 2/(3π)' }],
    p: [['EPL', 'Godtagbar ansats, t.ex. ställer upp en ekvation med kedjeregeln där den sökta förändringshastigheten finns med'], ['CB', 'Godtagbar fortsättning, t.ex. utnyttjar konens likformighet för att bestämma hur radien beror av höjden'], ['APL', 'Med i övrigt godtagbar lösning och korrekt svar']],
    h: R`Räkna i dm: radien 20 dm, höjden 100 dm. Likformighet ger vattenytans radie $r=0{,}2h$. Teckna $V(h)$ och använd kedjeregeln.`,
    s: [R`Allt i dm: konen har radien 20 dm och höjden 100 dm. Likformighet: $\dfrac{r}{h}=\dfrac{20}{100}$, så $r=0{,}2h$.`, R`$V=\dfrac{\pi r^2h}{3}=\dfrac{\pi(0{,}2h)^2h}{3}=\dfrac{0{,}04\pi h^3}{3}$, så $\dfrac{dV}{dh}=0{,}04\pi h^2$`, R`$h=3$ m $=30$ dm: $\dfrac{dV}{dh}=0{,}04\pi\cdot900=36\pi$`, R`$\dfrac{dV}{dt}=\dfrac{dV}{dh}\cdot\dfrac{dh}{dt}$ ger $30=36\pi\cdot\dfrac{dh}{dt}$, alltså $\dfrac{dh}{dt}=\dfrac{30}{36\pi}=\dfrac{5}{6\pi}$ dm/min`],
    a: R`$\dfrac{5}{6\pi}$ dm/min`, note: R`Samma hastighet i meter är $\dfrac{1}{12\pi}$ m/min. Skriv svaret i dm/min här.` }] },

{ n: 116, ext: 5, del: 'C', fig: 'np45', parts: [
  { k: 'apply', dup: '99', q: R`Ett företag ska bygga en stuga i en backe i Alperna och vill veta backens lutning. Enligt en förenklad modell kan backens form beskrivas med sambandet $h(x)=4{,}1-\dfrac{5+3e^x}{6+e^x}$ där $h(x)$ är höjden i km över havet och $x$ är sträckan i km i horisontell riktning. Företaget ska bygga stugan på den del av backen som ligger på höjden 1,4 km över havet. Bestäm vilken lutning backen har där stugan ska byggas. Svara med minst två värdesiffror.`,
    F: [{ t: 'num', v: '-13*(112/3)/(6+112/3)^2', l: 'Lutning =' }],
    p: [['CM', R`Godtagbar ansats, t.ex. löser ekvationen $h(x)=1{,}4$`], ['CM', 'Med i övrigt godtagbar lösning med godtagbart svar']],
    h: R`Lös först $h(x)=1{,}4$. Lutningen är $h'$ i den punkten.`,
    s: [R`$h(x)=1{,}4$ ger $\dfrac{5+3e^x}{6+e^x}=2{,}7$, alltså $5+3e^x=16{,}2+2{,}7e^x$`, R`$0{,}3e^x=11{,}2$ ger $e^x=\dfrac{112}{3}$ och $x\approx3{,}62$`, R`Kvotregeln: $h'(x)=-\dfrac{3e^x(6+e^x)-(5+3e^x)e^x}{(6+e^x)^2}=-\dfrac{13e^x}{(6+e^x)^2}$`, R`$h'(3{,}62)\approx-0{,}26$. Backen lutar alltså nedåt med ungefär $0{,}26$ (26 %).`],
    a: R`$-0{,}26$`, note: R`Även svaret $0{,}26$ (eller 26 %) godtas på provet.` }] },

{ n: 117, ext: 6, del: 'C', parts: [
  { k: 'apply', q: R`Ett kubiskt isblock smälter så att kubens sida, $s$, minskar med 2,50 mm/h. Vilken volym har kuben i det ögonblick volymen minskar med 3,60 cm³/h?`,
    F: [{ t: 'num', v: '4.8^1.5', l: R`$V\approx$`, ph: 'Ett tal i cm³' }],
    p: [['CPL', R`Godtagbar ansats, t.ex. tecknar $\frac{dV}{dt}=\frac{dV}{ds}\cdot\frac{ds}{dt}$ och konstaterar att $\frac{dV}{dt}=-3{,}60$ cm³/h och $\frac{ds}{dt}=-0{,}250$ cm/h`], ['CP', R`Med godtagbar fortsättning, kommer fram till $s=\sqrt{4{,}8}$`], ['CM', R`Med i övrigt godtagbar lösning, där $\frac{dV}{dt}$ och $\frac{ds}{dt}$ är negativa, och korrekt svar`]],
    h: R`Räkna i cm: $\dfrac{ds}{dt}=-0{,}250$ cm/h. Båda hastigheterna är negativa eftersom kuben krymper. Lös ut $s$ ur kedjeregeln.`,
    s: [R`$V=s^3$ ger $\dfrac{dV}{ds}=3s^2$. I cm: $\dfrac{ds}{dt}=-0{,}250$ och $\dfrac{dV}{dt}=-3{,}60$`, R`$-3{,}60=3s^2\cdot(-0{,}250)$ ger $s^2=4{,}8$ och $s=\sqrt{4{,}8}\approx2{,}19$ cm`, R`$V=s^3=4{,}8^{1{,}5}\approx10{,}5$ cm³`],
    a: R`Ca $10{,}5$ cm³` }] },

{ n: 118, ext: 7, del: 'C', parts: [
  { k: 'apply', q: R`En sfärisk snöboll smälter så att radien minskar med 2,0 mm/h. Med vilken hastighet ändras snöbollens volym då dess radie är 3,0 cm?`,
    F: [{ t: 'num', v: '-7.2*pi', tol: 0.02, l: R`$\dfrac{dV}{dt}\approx$`, ph: 'Ett tal i cm³/h' }],
    p: [['CPL', 'Godtagbar ansats, tecknar kedjeregeln i lämpliga variabler samt korrekt uttryck eller värde på en av derivatorna'], ['CPL', 'Med godtagbar lösning och korrekt svar'], ['CK', 'Lösningen går att följa, är någorlunda fullständig och välstrukturerad, och symbolerna används med viss anpassning till syfte och situation']],
    h: R`$V=\dfrac{4\pi r^3}{3}$ och $\dfrac{dr}{dt}=-0{,}20$ cm/h, negativ eftersom radien minskar.`,
    s: [R`$\dfrac{dV}{dr}=4\pi r^2$, som vid $r=3{,}0$ är $36\pi$`, R`I cm: $\dfrac{dr}{dt}=-0{,}20$ cm/h`, R`$\dfrac{dV}{dt}=\dfrac{dV}{dr}\cdot\dfrac{dr}{dt}=36\pi\cdot(-0{,}20)=-7{,}2\pi\approx-23$ cm³/h`],
    a: R`Ca $-23$ cm³/h`, note: 'Svaret är negativt eftersom volymen minskar.' }] },

{ n: 119, ext: 8, del: 'C', parts: [
  { k: 'apply', q: R`Ett vattenrör i en källare läcker vatten med 5 cm³/s. Antag att vattenpölen som bildas på golvet är cirkulär med den konstanta höjden 0,2 cm. Avdunstningen är försumbar. Hur snabbt ökar pölens radie då radien är 40 cm?`,
    F: [{ t: 'num', v: '5/(16*pi)', tol: 0.003, l: R`$\dfrac{dr}{dt}\approx$`, ph: 'Ett tal i cm/s' }],
    p: [['CM', R`Redovisad godtagbar ansats, t.ex. tecknat $\frac{dV}{dt}=\frac{dV}{dr}\cdot\frac{dr}{dt}$ eller motsvarande numerisk lösning`], ['CP', 'Med i övrigt redovisad godtagbar lösning']],
    h: R`Pölen är en låg cylinder: $V=\pi r^2\cdot0{,}2$.`,
    s: [R`$V=0{,}2\pi r^2$ ger $\dfrac{dV}{dr}=0{,}4\pi r$, som vid $r=40$ är $16\pi$`, R`$5=16\pi\cdot\dfrac{dr}{dt}$ ger $\dfrac{dr}{dt}=\dfrac{5}{16\pi}\approx0{,}1$ cm/s`],
    a: R`Ca $0{,}1$ cm/s` }] },

{ n: 120, ext: 9, del: 'C', parts: [
  { k: 'apply', q: R`Efter ett utsläpp från en båts bränsletank finns en oljefläck på en sjö. Oljefläckens radie ökar med 5,0 cm/s. Hur snabbt ökar oljefläckens area när radien är 1,00 m? Avrunda till närmaste heltal. Endast svar krävs.`,
    F: [{ t: 'num', v: '1000*pi', l: R`$\dfrac{dA}{dt}\approx$`, ph: 'Ett heltal i cm²/s' }],
    p: [['CPL', 'Korrekt svar']],
    h: R`$A=\pi r^2$. Räkna i cm: $r=100$ cm.`,
    s: [R`$\dfrac{dA}{dr}=2\pi r$, och $r=1{,}00$ m $=100$ cm`, R`$\dfrac{dA}{dt}=2\pi\cdot100\cdot5{,}0=1000\pi\approx3142$ cm²/s`],
    a: R`Ca $3142$ cm²/s` }] },

{ n: 121, ext: 10, del: 'C', fig: 'x10', parts: [
  { k: 'maxmin', q: R`I ett rätblock vet vi att två av sidoytorna har areorna 10,0 cm² respektive 20,0 cm², se figuren. Undersök med hjälp av derivata vilka värden som summan av kantlängderna kan anta.`,
    F: [{ t: 'num', v: '8*sqrt(30)', l: 'Minsta summa =', ph: 'Ett tal i cm, gärna exakt' },
      { t: 'choice', l: 'Summan av kantlängderna kan vara', o: ['Alla värden större än eller lika med den minsta summan', 'Alla värden mindre än eller lika med en största summa', 'Bara den minsta summan'], v: 0 }],
    p: [['EM', 'Godtagbar ansats, t.ex. ställer upp ett uttryck för summan av kanternas längd med tre variabler'], ['CPL', 'Med godtagbar fortsättning, t.ex. uttrycker summan av kantlängderna med en variabel'], ['CPL', 'Med godtagbar fortsättning, t.ex. bestämmer extrempunkten för uttrycket'], ['APL', 'Med godtagbar fortsättning, t.ex. verifierar minimum'], ['AR', 'Med godtagbar fortsättning och korrekt slutsats där värdemängden för uttrycket bestäms']],
    h: R`De två ytorna har en kant $x$ gemensam. De andra kanterna blir $\dfrac{20}{x}$ och $\dfrac{10}{x}$. Ett rätblock har 4 kanter av varje längd.`,
    s: [R`Kalla den gemensamma kanten $x$. Då är de andra kanterna $\dfrac{20}{x}$ och $\dfrac{10}{x}$.`, R`Summan av alla 12 kanter: $L(x)=4\left(x+\dfrac{20}{x}+\dfrac{10}{x}\right)=4x+\dfrac{120}{x}$, $x>0$`, R`$L'(x)=4-\dfrac{120}{x^2}=0$ ger $x^2=30$, $x=\sqrt{30}$`, R`$L''(x)=\dfrac{240}{x^3}>0$, alltså ett minimum: $L(\sqrt{30})=4\sqrt{30}+\dfrac{120}{\sqrt{30}}=8\sqrt{30}\approx43{,}8$ cm`, R`När $x\to0$ eller $x\to\infty$ växer $L$ obegränsat. Summan kan alltså anta alla värden $L\ge8\sqrt{30}\approx43{,}8$ cm.`],
    a: R`Alla värden $\ge 8\sqrt{30}\approx43{,}8$ cm` }] },

{ n: 122, ext: 11, del: 'C', parts: [
  { k: 'apply', q: R`En sfärisk ballong fylls på med 1,1 dm³ gas i sekunden. Med vilken hastighet växer radien i det ögonblick radien är 1,5 dm?`,
    F: [{ t: 'num', v: '1.1/(9*pi)', tol: 0.002, l: R`$\dfrac{dr}{dt}\approx$`, ph: 'Ett tal i dm/s' }],
    p: [['CM', 'Godtagbar ansats, t.ex. tecknar en godtagbar ekvation utifrån kedjeregeln'], ['CPL', R`Med godtagbar fortsättning, t.ex. tecknar ett uttryck för derivatan $\frac{dV}{dr}$ korrekt`], ['APL', 'Med i övrigt godtagbar lösning och korrekt svar']],
    h: R`$V=\dfrac{4\pi r^3}{3}$ och $\dfrac{dV}{dt}=1{,}1$. Lös ut $\dfrac{dr}{dt}$ ur kedjeregeln.`,
    s: [R`$\dfrac{dV}{dr}=4\pi r^2$, som vid $r=1{,}5$ är $9\pi$`, R`$1{,}1=9\pi\cdot\dfrac{dr}{dt}$ ger $\dfrac{dr}{dt}=\dfrac{1{,}1}{9\pi}\approx0{,}039$ dm/s`],
    a: R`Ca $0{,}039$ dm/s` }] },

{ n: 123, ext: 12, del: 'C', parts: [
  { k: 'apply', q: R`En kon med spetsen nedåt fylls med vatten med 2,0 cm³/s. Konens höjd räknas från spetsen och uppåt, och relationen mellan höjd och radie är $r=\dfrac{h}{3}$. Hur fort förändras vattenytans radie när höjden är 6,0 cm?`,
    F: [{ t: 'num', v: '1/(6*pi)', tol: 0.002, l: R`$\dfrac{dr}{dt}\approx$`, ph: 'Ett tal i cm/s' }],
    p: [['CPL', R`Godtagbar ansats, t.ex. bestämmer $\frac{dV}{dr}$ korrekt till $12\pi$ eller tecknar $\frac{dr}{dt}=\frac{dV/dt}{dV/dr}$`], ['APL', 'Med i övrigt godtagbar lösning och korrekt svar']],
    h: R`Det är radien som efterfrågas. Skriv volymen med bara $r$: $h=3r$.`,
    s: [R`$h=3r$ ger $V=\dfrac{\pi r^2h}{3}=\dfrac{\pi r^2\cdot3r}{3}=\pi r^3$`, R`$\dfrac{dV}{dr}=3\pi r^2$. Vid $h=6{,}0$ är $r=2{,}0$, så $\dfrac{dV}{dr}=12\pi$`, R`$\dfrac{dr}{dt}=\dfrac{2{,}0}{12\pi}=\dfrac{1}{6\pi}\approx0{,}053$ cm/s`],
    a: R`$\dfrac{2{,}0}{12\pi}\approx0{,}053$ cm/s` }] },

{ n: 124, ext: 13, del: 'C', parts: [
  { k: 'apply', q: R`I ett glas med konisk form, spetsen nedåt, är basytans diameter lika med höjden. Glaset fylls på med apelsinjuice med hastigheten 3,0 cm³/s. Hur snabbt stiger vätskenivån då vätskedjupet är 6 cm?`,
    F: [{ t: 'num', v: '1/(3*pi)', tol: 0.005, l: R`$\dfrac{dh}{dt}\approx$`, ph: 'Ett tal i cm/s' }],
    p: [['AR', R`Godtagbar ansats, t.ex. med hjälp av kedjeregeln att $\frac{dV}{dt}=\frac{dV}{dh}\cdot\frac{dh}{dt}$ eller motsvarande, och visar att det är $\frac{dh}{dt}$ som ska beräknas`], ['CPL', R`Med godtagbar fortsättning, t.ex. tecknar volymen beroende av höjden, $V=\frac{\pi h^3}{12}$ eller motsvarande`], ['AP', 'Med i övrigt godtagbar lösning och korrekt svar']],
    h: R`Diametern är lika med höjden även för vätskan, så vätskeytans radie är $r=\dfrac{h}{2}$.`,
    s: [R`$r=\dfrac{h}{2}$ ger $V=\dfrac{\pi r^2h}{3}=\dfrac{\pi h^3}{12}$`, R`$\dfrac{dV}{dh}=\dfrac{\pi h^2}{4}$, som vid $h=6$ är $9\pi$`, R`$\dfrac{dV}{dt}=\dfrac{dV}{dh}\cdot\dfrac{dh}{dt}$ ger $3{,}0=9\pi\cdot\dfrac{dh}{dt}$, alltså $\dfrac{dh}{dt}=\dfrac{1}{3\pi}\approx0{,}106$ cm/s`],
    a: R`$\dfrac{1}{3\pi}\approx0{,}106$ cm/s` }] },

{ n: 125, ext: 14, del: 'C', fig: 'x14', parts: [
  { k: 'apply', q: R`Ett timglas har formen av två koner placerade med spetsarna mot varandra. Från den övre konen till den undre rinner sand med hastigheten 1 cm³/s. Figuren visar den undre konen där sanden samlas. Konens höjd är 10 cm och bottenytans radie är 3 cm. Vi antar att sandytan i konen lägger sig helt platt. Hur snabbt ökar sandytans höjd över botten på konen då sandytans höjd är 4 cm över botten?`,
    F: [{ t: 'num', v: '1/(3.24*pi)', tol: 0.002, l: R`$\dfrac{dh}{dt}\approx$`, ph: 'Ett tal i cm/s' }],
    p: [['AM', 'Godtagbar ansats, t.ex. tecknar ett uttryck för volymen sand som finns i konen'], ['APL', R`Godtagbar fortsättning, t.ex. tecknar ekvationen $\frac{dV}{dt}=\frac{dV}{dh}\cdot\frac{dh}{dt}$ med korrekt uttryck för $\frac{dV}{dh}$ och $\frac{dV}{dt}$`], ['APL', 'Med godtagbar fortsättning och korrekt svar']],
    h: R`Sanden är hela konen minus den tomma toppkonen. Toppkonen har höjden $10-h$ och radien $0{,}3(10-h)$.`,
    s: [R`Den tomma toppkonen har höjden $10-h$ och, enligt likformighet, radien $\dfrac{3}{10}(10-h)$.`, R`$V(h)=\dfrac{\pi\cdot3^2\cdot10}{3}-\dfrac{\pi\,(0{,}3(10-h))^2(10-h)}{3}=30\pi-0{,}03\pi(10-h)^3$`, R`$\dfrac{dV}{dh}=0{,}09\pi(10-h)^2$, som vid $h=4$ är $0{,}09\pi\cdot36=3{,}24\pi$`, R`$1=3{,}24\pi\cdot\dfrac{dh}{dt}$ ger $\dfrac{dh}{dt}=\dfrac{1}{3{,}24\pi}\approx0{,}0982$ cm/s`],
    a: R`Ca $0{,}0982$ cm/s`, note: R`Snabbare tanke: $\dfrac{dV}{dh}$ är arean av sandytan, $\pi\cdot1{,}8^2=3{,}24\pi$.` }] },

{ n: 126, ext: 15, del: 'C', fig: 'x15', i: R`En pyramid med kvadratisk bas och volymen $V$ skrivs in i en kub med sidlängden $s$ så att dess spets ligger på kubens övre sida. Pyramiden kan roteras så att sträckan $a$ bildas mellan kubens hörn och pyramidens bottenhörn, se figuren.`, parts: [
  { k: 'extrema', q: R`Lös ekvationen $\dfrac{dV}{da}=0$ och tolka resultatet med hjälp av andraderivata.`,
    F: [{ t: 'expr', v: 's/2', vars: ['s'], d: [1, 5], l: R`$a=$`, ph: 'Uttryck i s, t.ex. s/3' },
      { t: 'choice', l: R`För det $a$-värdet är volymen`, o: ['minst', 'störst', 'varken störst eller minst'], v: 0 }],
    p: [['AM', R`Godtagbar ansats, bestämmer ett uttryck för pyramidens volym uttryckt i $s$ och $a$`], ['APL', R`Med godtagbar fortsättning, deriverar uttrycket och finner $a=\frac{s}{2}$`], ['AR', 'Tar fram andraderivatan och konstaterar att den är positiv, vilket medför att lösningen ger ett minimum för volymen']],
    h: R`Basens sida är hypotenusan i en rätvinklig triangel med kateterna $a$ och $s-a$. Pyramidens höjd är $s$.`,
    s: [R`Basens sida $b$ ges av Pythagoras sats: $b^2=a^2+(s-a)^2$`, R`$V(a)=\dfrac{b^2\cdot s}{3}=\dfrac{s}{3}\left(a^2+(s-a)^2\right)$`, R`$\dfrac{dV}{da}=\dfrac{s}{3}\big(2a-2(s-a)\big)=\dfrac{s}{3}(4a-2s)=0$ ger $a=\dfrac{s}{2}$`, R`$\dfrac{d^2V}{da^2}=\dfrac{4s}{3}>0$, alltså ett minimum. Den minsta volymen, $\dfrac{s^3}{6}$, fås när $a$ är hälften så lång som kubens sida.`],
    a: R`$a=\dfrac{s}{2}$. Andraderivatan $\dfrac{4s}{3}>0$ ger ett minimum för volymen.` }] }
];

/* Uppgifter som räcker för en första koll av läget. */
const QUICK = [1, 3, 7, 18, 4, 17];
