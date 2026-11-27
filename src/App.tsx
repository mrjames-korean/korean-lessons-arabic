import React, { useEffect, useState } from 'react';
import { Callout, Caption, Closing, FileButton, FileCard, Group, Header, Paragraph, Row, Rows } from './ui';
import { cons, dbl, vows, cvows, words, exams as exs, type Letter } from './data';
const R2 = [{"k": "ㅇ", "ar": "نغ (ng)"}, {"k": "ㄹ", "ar": "ل (l) وليس ر"}, {"k": "ㅅ ㅈ ㅊ ㅎ", "ar": "كلها ت (t)"}];
const W2 = [{"k": "강", "rom": "gang", "ar": "نهر"}, {"k": "물", "rom": "mul", "ar": "مياه"}, {"k": "옷", "rom": "ot", "ar": "ملابس"}, {"k": "낮", "rom": "nat", "ar": "نهار"}, {"k": "꽃", "rom": "kkot", "ar": "وردة"}];
const Q5: { q: string; options: string[]; answer: number; note: string }[] = [{"q": "ترتيب الجملة الكورية هو:", "options": ["فاعل + مفعول + فعل", "فاعل + فعل + مفعول", "فعل + فاعل + مفعول", "مفعول + فاعل + فعل"], "answer": 0, "note": "الفعل دايمًا في آخر الجملة: فاعل + مفعول + فعل."}, {"q": "ما علامة المفعول بعد كلمة تنتهي بحرف متحرك (مثل 사과)؟", "options": ["을", "를", "은", "가"], "answer": 1, "note": "بعد المتحرك نستخدم 를، وبعد الساكن نستخدم 을 (مثل 물을)."}, {"q": "ما معنى 이에요 / 예요؟", "options": ["يأكل", "يشتري", "يكون (أنا / هو ...)", "لا"], "answer": 2, "note": "이에요 / 예요 معناها يكون، مثل: 저는 학생이에요 = أنا طالب."}, {"q": "أي جملة معناها: أنا باكل تفاحة؟", "options": ["저는 사과를 먹어요", "먹어요 저는 사과를", "사과를 먹어요 저는", "먹어요 사과를 저는"], "answer": 0, "note": "저는 (أنا) + 사과를 (تفاحة) + 먹어요 (باكل). الفعل في الآخر."}];
const exams = [[0,1,2,4,5,6,9].map((i) => exs[0][i]), [7, 8].map((i) => exs[0][i]).concat([4, 5, 6].map((i) => exs[1][i])), [0, 1, 2, 3].map((i) => exs[1][i]), exs[2], Q5];
const S5 = [{"k": "저는 학생이에요", "rom": "jeoneun haksaeng-ieyo", "ar": "أنا طالب"}, {"k": "저는 물을 마셔요", "rom": "jeoneun mureul masyeoyo", "ar": "أنا بشرب مياه"}, {"k": "저는 사과를 먹어요", "rom": "jeoneun sagwareul meogeoyo", "ar": "أنا باكل تفاحة"}, {"k": "저는 의사예요", "rom": "jeoneun uisayeyo", "ar": "أنا دكتور"}];
const R5 = [{"k": "은 / 는", "ar": "الموضوع (أنا، هو). 는 بعد المتحرك، 은 بعد الساكن"}, {"k": "이 / 가", "ar": "الفاعل. 가 بعد المتحرك، 이 بعد الساكن"}, {"k": "을 / 를", "ar": "المفعول (اللي بيحصل عليه الفعل). 를 بعد المتحرك، 을 بعد الساكن"}, {"k": "이에요 / 예요", "ar": "يكون (أنا طالب). 예요 بعد المتحرك، 이에요 بعد الساكن"}];
const SENT = [{ k: '안녕하세요', rom: 'annyeonghaseyo', ar: 'مرحبًا' }, { k: '나는 학생이에요', rom: 'naneun haksaeng-ieyo', ar: 'أنا طالب' }, { k: '이것은 책이에요', rom: 'igeoseun chaek-ieyo', ar: 'هذا كتاب' }, { k: '이것은 물이에요', rom: 'igeoseun mul-ieyo', ar: 'هذا ماء' }];

function speak(text: string, setMsg: (m: string) => void) {
    setMsg('');
    const ss = (window as any).speechSynthesis;
    if (!ss || typeof (window as any).SpeechSynthesisUtterance === 'undefined') { setMsg('الصوت غير متاح في هذا المتصفح. جرّب متصفح كروم.'); return; }
    try {
        ss.cancel();
        const u = new (window as any).SpeechSynthesisUtterance(text);
        u.lang = 'ko-KR'; u.rate = 0.8;
        const voices = ss.getVoices();
        const v = voices.find((x: any) => /^ko/i.test(x.lang));
        if (v) u.voice = v;
        u.onerror = (e: any) => { if (e && /interrupted|canceled|not-allowed/.test(e.error)) return; setMsg('تعذر تشغيل الصوت. ثبّت صوت اللغة الكورية من إعدادات تحويل النص إلى كلام بالتليفون.'); }
        ss.speak(u);
        if (voices.length && !v) setMsg('لا يوجد صوت كوري على جهازك. ثبّته من إعدادات تحويل النص إلى كلام (Google) ثم جرّب تاني.');
    } catch { setMsg('تعذر تشغيل الصوت على هذا الجهاز.'); }
}

type View = 'home' | 'lesson' | 'exam';
// إعدادات جدول النتائج (نموذج جوجل). املأها مرة واحدة هنا. لو FORM_ID فاضي، النتيجة بتظهر للطالب بس ومش بتتبعت.
// Optional: send exam results to your own Google Form. Set these in a .env file (see README).
// If VITE_SCORE_FORM_ID is empty, results are shown on the student's device only.
const env = (import.meta as any).env || {};
const SCORE_FORM = { FORM_ID: env.VITE_SCORE_FORM_ID || '', NAME: env.VITE_SCORE_FORM_NAME || '', PHONE: env.VITE_SCORE_FORM_PHONE || '', LESSON: env.VITE_SCORE_FORM_LESSON || '', SCORE: env.VITE_SCORE_FORM_SCORE || '' };
const CAN_SEND = !!(SCORE_FORM.FORM_ID && SCORE_FORM.NAME && SCORE_FORM.PHONE && SCORE_FORM.LESSON && SCORE_FORM.SCORE);
type Info = { name: string; phone: string };
const phoneOk = (p: string) => /^\+?[0-9]{8,15}$/.test(p.replace(/[\s-]/g, ''));
const ORDW = ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس'];
const v10 = vows.slice(0, 10);
const v2 = vows.slice(10);
const TITLES = ['الحروف الكورية', 'الحروف المتحركة', 'الحروف الساكنة المزدوجة', 'الكلمات الأساسية', 'بناء الجملة بسهولة'];
const DETAILS = [
    `الـ${cons.length + v10.length} حرفًا مرتبة، ${cons.length} حرفًا ساكنًا (صوامت) و${v10.length} حروف متحركة، وجمل بسيطة، وبعده امتحان من ${exams[0].length} أسئلة`,
    `${v10.length} حروف متحركة أساسية و${v2.length + cvows.length} حرفًا متحركًا مركبًا، وبعده امتحان من ${exams[1].length} أسئلة`,
    `${dbl.length} حروف مزدوجة، وبعده امتحان من ${exams[2].length} أسئلة`,
    `${words.length} كلمة أساسية بالنطق والمعنى، وبعده امتحان من ${exams[3].length} أسئلة`,
    `بناء جملة كورية بسهولة: ترتيب الكلمات والحروف الصغيرة (은/는، 이/가، 을/를، 이에요/예요)، وبعده امتحان من ${exams[4].length} أسئلة`,
];

const shortA = (l: Letter) => (l.g === 'ㅇ' ? 'صامت / نغ' : l.ar.split(/\s*\(/)[0]);
const EXO: Record<string, { ex: string; exrom: string; exar: string }> = { 'ㄷ': { ex: '달', exrom: 'dal', exar: 'قمر' }, 'ㅊ': { ex: '차', exrom: 'cha', exar: 'شاي' }, 'ㅏ': { ex: '아기', exrom: 'agi', exar: 'رضيع' }, 'ㅌ': { ex: '토마토', exrom: 'tomato', exar: 'طماطم' }, 'ㅂ': { ex: '밥', exrom: 'bap', exar: 'أرز / أكل' }, 'ㅓ': { ex: '거미', exrom: 'geomi', exar: 'عنكبوت' } };
function ExGrid({ list, say }: { list: Letter[]; say: (t: string) => void }) {
    return <div className="ls-exg">{list.map((l) => { const e = EXO[l.g] || l; return <div className="ls-exc" key={l.g} dir="ltr">
        <span className="ls-exl">{l.g}</span>
        <span className="ls-exw"><b>{e.ex}</b> <i>{e.exrom}</i><em dir="rtl">{e.exar}</em></span>
        <button type="button" className="ls-snd ls-sm" onClick={() => say(e.ex)} aria-label="اسمع الكلمة">🔊</button>
    </div>; })}</div>;
}

function LetterCard({ l, say }: { l: Letter; say: (t: string) => void }) {
    return <div className="ls-card">
        <div className="ls-top">
            <div className="ls-hg" dir="ltr">{l.g}</div>
            <div className="ls-info"><div className="ls-ar">{l.ar}</div><div className="ls-rm" dir="ltr">{l.rom}</div></div>
            <button type="button" className="ls-snd" onClick={() => say(l.say)} aria-label="اسمع الحرف">🔊</button>
        </div>
        <div className="ls-ex">
            <span className="ls-exh" dir="ltr">{l.ex}</span><span className="ls-exr" dir="ltr">{l.exrom}</span><span className="ls-exa">= {l.exar}</span>
            <button type="button" className="ls-snd ls-sm" onClick={() => say(l.ex)} aria-label="اسمع الكلمة">🔊</button>
        </div>
    </div>;
}

function Tiles({ list, start, say }: { list: Letter[]; start: number; say: (t: string) => void }) {
    return <div className="ls-tiles">{list.map((l, i) => <div className="ls-tile" key={l.g}>
        <div className="ls-th" dir="ltr">{l.g}</div>
        <div className="ls-ta">{l.g === 'ㅇ' ? 'صامت / نغ' : l.ar.split(/\s*\(/)[0]}</div>
        <button type="button" className="ls-snd ls-sm" onClick={() => say(l.say)} aria-label="اسمع">🔊</button>
    </div>)}</div>;
}

function Cards({ list, say }: { list: Letter[]; say: (t: string) => void }) {
    return <div className="ls-cards">{list.map((l) => <LetterCard key={l.g} l={l} say={say} />)}</div>;
}

function Lesson({ n, onExam, onHome, onNext }: { n: number; onExam: () => void; onHome: () => void; onNext: () => void }) {
    const [amsg, setAmsg] = useState('');
    const say = (t: string) => speak(t, setAmsg);
    const bar = <div className="ls-amsg" role="status" aria-live="polite">{amsg || 'اضغط على زرار 🔊 جنب أي حرف أو كلمة علشان تسمع نطقها. النطق بالعربي تقريبي.'}</div>;
    const end = <div className="ls-actions">
        <FileButton variant="primary" onClick={onExam}>ابدأ امتحان الدرس</FileButton>
        <FileButton variant="secondary" onClick={onHome}>قائمة الدروس</FileButton>
    </div>;
    if (n === 1) return <>{bar}
        <Group label="الدرس الأول" heading={`الحروف الكورية (${cons.length + v10.length} حرفًا)`}>
            <Paragraph>{cons.length + v10.length} حرفًا. اضغط 🔊 تحت أي حرف.</Paragraph>
            <Tiles list={[...cons, ...v10]} start={1} say={say} />
        </Group>
        <Group label="التقسيم" heading={`${cons.length} حرفًا ساكنًا (صوامت) و${v10.length} حروف متحركة`}>
            <Caption>الحروف الساكنة (الصوامت) ({cons.length})</Caption>
            <div className="ls-cgrid ls-c7">{cons.map((l, i) => <div className="ls-cell" dir="ltr" key={l.g}><span>{l.g}</span><button type="button" className="ls-snd ls-sm" onClick={() => say(l.say)} aria-label="اسمع">🔊</button><small>{shortA(l)}</small></div>)}</div>
            <Caption>الحروف المتحركة ({v10.length})</Caption>
            <div className="ls-cgrid ls-c5">{v10.map((l, i) => <div className="ls-cell" dir="ltr" key={l.g}><span>{l.g}</span><button type="button" className="ls-snd ls-sm" onClick={() => say(l.say)} aria-label="اسمع">🔊</button><small>{shortA(l)}</small></div>)}</div>
        </Group>
        <Group label="كلمات سهلة" heading="كلمة بسيطة لكل حرف">
            <Caption>الحروف الساكنة</Caption>
            <ExGrid list={cons} say={say} />
            <Caption>الحروف المتحركة</Caption>
            <ExGrid list={v10} say={say} />
        </Group>
        <Group label="جمل بسيطة جدًا" heading="أول جمل بالكورية">
            {SENT.map((w) => <div className="ls-wrow" key={w.k}>
                <button type="button" className="ls-snd ls-sm" onClick={() => say(w.k)} aria-label="اسمع">🔊</button>
                <div className="ls-wt"><div className="ls-wk" dir="ltr">{w.k}</div><div className="ls-wr" dir="ltr">{w.rom}</div></div>
                <div className="ls-wa">{w.ar}</div>
            </div>)}
        </Group>
        {end}</>;
    if (n === 2) return <>{bar}
        <Group label="الدرس الثاني" heading="الحروف المتحركة">
            <Paragraph>الحروف المتحركة الأساسية 10، وبعدها الحروف المركبة وهي بتتكون من دمج حرفين متحركين (مثل ㅗ + ㅏ = ㅘ).</Paragraph>
            <Caption>الحروف المتحركة الأساسية</Caption>
            <Tiles list={v10} start={1} say={say} />
            <Caption>الحروف المتحركة المركبة</Caption>
            <Tiles list={[...v2, ...cvows]} start={v10.length + 1} say={say} />
        </Group>
        <Group label="أمثلة" heading="المتحركة الأساسية مع كلمة"><Paragraph>الحرف ㅇ في أول المقطع صامت، فبنكتب قبله الحرف المتحرك (مثل 아 و 오).</Paragraph><Cards list={v10} say={say} /></Group>
        <Group label="أمثلة" heading="المتحركة المركبة مع كلمة"><Cards list={[...v2, ...cvows]} say={say} /></Group>
        <Group label="الحروف الساكنة في آخر الكلمة" heading="الحروف الساكنة في آخر الكلمة (받침)">
            <Paragraph>لما يجي الحرف الساكن في آخر المقطع بيتنطق بشكل مختلف:</Paragraph>
            {R2.map((r) => <div className="ls-wrow" key={r.k}><div className="ls-wt" style={{ flex: 'none', whiteSpace: 'nowrap' }}><div className="ls-wk" dir="ltr">{r.k}</div></div><div className="ls-wa">{r.ar}</div></div>)}
            {W2.map((w) => <div className="ls-wrow" key={w.k}>
                <button type="button" className="ls-snd ls-sm" onClick={() => say(w.k)} aria-label="اسمع">🔊</button>
                <div className="ls-wt"><div className="ls-wk" dir="ltr">{w.k}</div><div className="ls-wr" dir="ltr">{w.rom}</div></div>
                <div className="ls-wa">{w.ar}</div>
            </div>)}
        </Group>
        {end}</>;
    if (n === 3) return <>{bar}
        <Group label="الدرس الثالث" heading="الحروف الساكنة المزدوجة">
            <Paragraph>المزدوجة: نسخة أقوى وأشد من الحرف العادي، وبتغيّر معنى الكلمة (مثل 사다 = يشتري، 싸다 = رخيص).</Paragraph>
            <Tiles list={dbl} start={1} say={say} />
        </Group>
        <Group label="أمثلة" heading="المزدوجة مع كلمة"><Cards list={dbl} say={say} /></Group>
        {end}</>;
    if (n === 5) return <>{bar}
        <Group label="الدرس الخامس" heading="بناء الجملة بسهولة">
            <Paragraph>شرح بسيط: الجملة الكورية بتتبني بـ 3 خطوات: فاعل + مفعول + فعل. الفعل دايمًا في الآخر.</Paragraph>
            <div className="ls-wrow"><div className="ls-wt"><div className="ls-wk" dir="ltr">나는 + 물을 + 마셔요</div></div><div className="ls-wa">أنا + مياه + بشرب</div></div>
        </Group>
        <Group label="الحروف الصغيرة" heading="الحروف الصغيرة بعد الكلمة">
            {R5.map((r) => <div className="ls-wrow" key={r.k}><div className="ls-wt" style={{ flex: 'none', whiteSpace: 'nowrap' }}><div className="ls-wk" dir="ltr">{r.k}</div></div><div className="ls-wa">{r.ar}</div></div>)}
        </Group>
        <Group label="جمل للتجربة" heading="اسمع وجرّب">
            {S5.map((w) => <div className="ls-wrow" key={w.k}>
                <button type="button" className="ls-snd ls-sm" onClick={() => say(w.k)} aria-label="اسمع">🔊</button>
                <div className="ls-wt"><div className="ls-wk" dir="ltr">{w.k}</div><div className="ls-wr" dir="ltr">{w.rom}</div></div>
                <div className="ls-wa">{w.ar}</div>
            </div>)}
        </Group>
        {end}</>;
    return <>{bar}
        <Group label="الدرس الرابع" heading={`الكلمات الأساسية (${words.length} كلمة)`}>
            {words.map((w) => <div className="ls-wrow" key={w.k}>
                <button type="button" className="ls-snd ls-sm" onClick={() => say(w.k)} aria-label="اسمع">🔊</button>
                <div className="ls-wt"><div className="ls-wk" dir="ltr">{w.k}</div><div className="ls-wr" dir="ltr">{w.rom}</div></div>
                <div className="ls-wa">{w.ar}</div>
            </div>)}
        </Group>
        {end}</>;
}

function Gate({ n, info, onStart }: { n: number; info: Info; onStart: (i: Info) => void }) {
    const [name, setName] = useState(info.name);
    const [phone, setPhone] = useState(info.phone);
    const ok = name.trim().length >= 2 && phoneOk(phone);
    return <Group label={`امتحان الدرس ${ORDW[n - 1]}: ${TITLES[n - 1]}`} heading="قبل ما تبدأ">
        <Paragraph>لو عايز مستر جيمس يعرف نتيجتك اكتب اسمك ورقم تليفونك، أو اضغط تخطي وابدأ الامتحان على طول. الامتحان {exams[n - 1].length} أسئلة.</Paragraph>
        <div className="ls-send">
            <label className="ls-lbl" htmlFor="stname">الاسم بالكامل</label>
            <input id="stname" className="ls-in" value={name} onChange={(e) => setName(e.target.value)} placeholder="الاسم" autoComplete="name" />
            <label className="ls-lbl" htmlFor="stphone">رقم التليفون</label>
            <input id="stphone" className="ls-in" dir="ltr" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="01012345678" autoComplete="tel" />
            {!ok && (name || phone) && <div className="ls-err">اكتب الاسم (حرفين على الأقل) ورقم تليفون صحيح (أرقام فقط).</div>}
        </div>
        <div className="ls-actions">
            <FileButton variant="primary" onClick={() => ok && onStart({ name: name.trim(), phone: phone.replace(/[\s-]/g, '') })}>ابدأ الامتحان</FileButton>
            <FileButton variant="secondary" onClick={() => onStart({ name: '', phone: '' })}>تخطي</FileButton>
        </div>
    </Group>;
}

function postScore(params: URLSearchParams): Promise<boolean> {
  const url="https://docs.google.com/forms/d/e/"+SCORE_FORM.FORM_ID + "/formResponse";
  return new Promise<boolean>((res) => {
    let done=false; const fin = (v: boolean) =>{if(!done){done=true;res(v)}};
    const viaImg = () => {try{const i=new Image();i.onload=i.onerror=()=>fin(true);i.src=url+"?"+params.toString()+"&submit=Submit";setTimeout(()=>fin(true),5000)}catch (e){fin(false)}};
    const viaBeacon = () => {try{if(navigator.sendBeacon&&navigator.sendBeacon(url,params))return fin(true)}catch (e){}viaImg()};
    try{fetch(url,{method:"POST",mode:"no-cors",body:params}).then(()=>fin(true)).catch(viaBeacon)}catch (e){viaBeacon()}
    setTimeout(()=>{if(!done)viaBeacon()},8000);
  });
}

function Exam({ n, info, setInfo, onBack, onHome, onNext }: { n: number; info: Info; setInfo: (i: Info) => void; onBack: () => void; onHome: () => void; onNext: () => void }) {
    const exam = exams[n - 1];
    const [started, setStarted] = useState(!CAN_SEND);
    const [sent, setSent] = useState<'idle' | 'sending' | 'ok' | 'err'>('idle');
    const [i, setI] = useState(0);
    const [picked, setPicked] = useState<number | null>(null);
    const [answers, setAnswers] = useState<number[]>([]);
    const done = i >= exam.length;
    useEffect(() => {
        if (!done || !CAN_SEND || !info.name || sent !== 'idle') return;
        setSent('sending');
        const sc = answers.filter((a, k) => a === exam[k].answer).length;
        const body = new URLSearchParams({
            [SCORE_FORM.NAME]: info.name, [SCORE_FORM.PHONE]: info.phone,
            [SCORE_FORM.LESSON]: `الدرس ${ORDW[n - 1]}: ${TITLES[n - 1]}`, [SCORE_FORM.SCORE]: `${sc} من ${exam.length}`,
        });
        postScore(body).then((ok) => setSent(ok ? 'ok' : 'err'));
    }, [done, sent]);
    if (!started) return <Gate n={n} info={info} onStart={(v) => { setInfo(v); setStarted(true); }} />;
    if (done) {
        const score = answers.filter((a, k) => a === exam[k].answer).length;
        const wrong = exam.map((q, k) => ({ q, k })).filter(({ q, k }) => answers[k] !== q.answer);
        const pct = Math.round((score / exam.length) * 100);
        return <Group label={`نتيجة امتحان الدرس ${ORDW[n - 1]}: ${TITLES[n - 1]}`} heading={`${score} من ${exam.length} (${pct}%)`}>
            {CAN_SEND && info.name && <Callout title={sent === 'ok' ? 'اتبعتت نتيجتك لمستر جيمس' : sent === 'err' ? 'تعذر إرسال النتيجة' : 'جاري إرسال النتيجة...'} tone="note">{sent === 'err' ? 'تأكد من الإنترنت وجرّب تاني.' : `${info.name} - ${info.phone}`}</Callout>}
            {CAN_SEND && info.name && sent === 'err' && <div className="ls-actions"><FileButton variant="secondary" onClick={() => setSent('idle')}>إعادة الإرسال</FileButton></div>}
            <Paragraph>{pct >= 80 ? 'ممتاز! أداء رائع.' : pct >= 50 ? 'كويس. راجع الأسئلة الغلط وحاول تاني.' : 'محتاج تراجع الدرس وتحاول تاني.'}</Paragraph>
            {wrong.length > 0 && <Rows>{wrong.map(({ q, k }) => <Row key={k} number={k + 1} name={q.q} detail={`الإجابة الصحيحة: ${q.options[q.answer]}. ${q.note}`} />)}</Rows>}
            <div className="ls-actions">
                <FileButton variant="primary" onClick={() => { setI(0); setPicked(null); setAnswers([]); setSent('idle'); setStarted(!CAN_SEND); }}>إعادة الامتحان</FileButton>
                {n < 5 && <FileButton variant="primary" onClick={onNext}>الدرس التالي</FileButton>}
                <FileButton variant="secondary" onClick={onBack}>الرجوع للدرس</FileButton>
                <FileButton variant="secondary" onClick={onHome}>قائمة الدروس</FileButton>
            </div>
        </Group>;
    }
    const q = exam[i];
    const next = () => { setAnswers([...answers, picked as number]); setPicked(null); setI(i + 1); };
    return <Group label={`امتحان الدرس ${ORDW[n - 1]}: ${TITLES[n - 1]} (سؤال ${i + 1} من ${exam.length})`} heading={q.q}>
        <div className="ls-bar" aria-hidden="true"><div style={{ width: `${(i / exam.length) * 100}%` }} /></div>
        <div className="ls-options">
            {q.options.map((o, k) => {
                const cls = picked === null ? '' : k === q.answer ? ' is-right' : k === picked ? ' is-wrong' : '';
                return <button key={k} type="button" disabled={picked !== null} className={'ls-opt' + cls} onClick={() => setPicked(k)}><span dir="auto">{o}</span></button>;
            })}
        </div>
        {picked !== null && <>
            <Callout title={picked === q.answer ? 'إجابة صحيحة' : 'إجابة غلط'} tone="note">{q.note}</Callout>
            <FileButton variant="primary" onClick={next}>{i === exam.length - 1 ? 'شوف النتيجة' : 'السؤال التالي'}</FileButton>
        </>}
    </Group>;
}

const ORD = ORDW;

export function App() {
    const [view, setView] = useState<View>('home');
    const [n, setN] = useState(1);
    const [info, setInfo] = useState<Info>({ name: '', phone: '' });
    const open = (k: number, v: View) => { setN(k); setView(v); window.scrollTo(0, 0); };
    return <FileCard lang="ar" dir="rtl">
        <Header title="تعلم اللغة الكورية" fact="مستر جيمس" intro="خمسة دروس قصيرة: الحروف، الحروف المتحركة، الحروف المزدوجة، الكلمات، وبناء الجملة. وكل درس له امتحان قصير." />
        <nav className="ls-nav" aria-label="التنقل">
            <button type="button" aria-current={view === 'home' ? 'page' : undefined} onClick={() => open(n, 'home')}>الدروس</button>
            {view !== 'home' && <button type="button" aria-current={view === 'lesson' ? 'page' : undefined} onClick={() => open(n, 'lesson')}>الدرس {ORDW[n - 1]}</button>}
            {view === 'exam' && <button type="button" aria-current="page">امتحان الدرس {ORDW[n - 1]}</button>}
        </nav>
        {view === 'home' && <Group label="قائمة الدروس" heading>
            {TITLES.map((t, k) => <div className="ls-lcard" key={k}>
                <Rows><Row number={k + 1} name={`الدرس ${ORD[k]}: ${t}`} detail={DETAILS[k]} /></Rows>
                <div className="ls-actions"><FileButton variant="primary" onClick={() => open(k + 1, 'lesson')}>ابدأ الدرس</FileButton></div>
            </div>)}
        </Group>}
        {view === 'lesson' && <Lesson key={n} n={n} onExam={() => open(n, 'exam')} onHome={() => open(n, 'home')} onNext={() => open(n + 1, 'lesson')} />}
        {view === 'exam' && <Exam key={n} n={n} info={info} setInfo={setInfo} onBack={() => open(n, 'lesson')} onHome={() => open(n, 'home')} onNext={() => open(n + 1, 'lesson')} />}
        <Closing>نتيجتك بتظهر على جهازك بس.</Closing>
    </FileCard>;
}
