/* Derivera mera – uppgiftsdata.
   Uppgifterna kommer från klassens övningsprov för kapitel 2 (Matematik 5000).
   Lösningarna är skrivna på nytt och rättade där lösningsförslaget hade fel (28c, 33, 27, 47).

   Fält (F):
     expr   uttryck i x (eller fler variabler, vars), rättas numeriskt
     num    ett tal, exakt uttryck tillåtet (pi, e, sqrt)
     list   flera tal i valfri ordning
     choice flerval, v = rätt index
     anti   en funktion vars derivata ska vara v
   Poäng (p): ['EP', 'text'] = nivå E, förmåga P. */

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
    miss: 'Sätter in fel x-värde i den yttre funktionen.' }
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
    h: R`Skriv om med $\sin 2x$.`, s: [R`$4\sin x\cos x=2\sin 2x$`, R`$3-2\sin 2x$ är störst när $\sin 2x=-1$: $3+2=5$`], a: R`$5$` }] }
];

/* Uppgifter som räcker för en första koll av läget. */
const QUICK = [1, 3, 7, 18, 4, 17];
