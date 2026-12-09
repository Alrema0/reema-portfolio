import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Droplets, Github, ExternalLink } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import {
  WATER_YEARS,
  WATER_REGIONS,
  WATER_SECTOR,
  WATER_BACKTEST_SUMMARY,
} from '../data/saudiWaterData';
import backtestImg from '../water-backtest-2022.png';

const REPO_URL = 'https://github.com/Alrema0/saudi-water-consumption-analysis';

const METHOD_AR: Record<string, string> = {
  'Last value (2018)': 'آخر قيمة (2018)',
  'Linear trend (OLS)': 'اتجاه خطي (OLS)',
  'Robust trend (Theil-Sen)': 'اتجاه مقاوم للقيم الشاذة (Theil-Sen)',
  'Average of 2016-2018': 'متوسط 2016-2018',
};

const SectionTitle: React.FC<{ num: string; title: string }> = ({ num, title }) => (
  <div className="flex items-center gap-3 mb-4">
    <span className="w-7 h-7 rounded-xl bg-blue-50 border border-blue-100 text-blue-700 font-black text-xs flex items-center justify-center font-mono shrink-0">
      {num}
    </span>
    <h2 className="text-lg sm:text-xl font-black text-slate-950 tracking-tight">{title}</h2>
  </div>
);

/* ---------- Line chart: one region vs Kingdom, 2009-2018 + 2022 ---------- */
const RegionChart: React.FC<{ regionId: string; isAr: boolean }> = ({ regionId, isAr }) => {
  const region = WATER_REGIONS.find((r) => r.id === regionId)!;
  const kingdom = WATER_REGIONS.find((r) => r.id === 'Kingdom')!;

  const W = 640, H = 300, padL = 44, padR = 16, padT = 16, padB = 32;
  const xYears = [...WATER_YEARS, 2022];
  const xMin = 2009, xMax = 2022, yMin = 0, yMax = 400;
  const x = (yr: number) => padL + ((yr - xMin) / (xMax - xMin)) * (W - padL - padR);
  const y = (v: number) => padT + (1 - (v - yMin) / (yMax - yMin)) * (H - padT - padB);
  const path = (s: number[]) => s.map((v, i) => `${i ? 'L' : 'M'}${x(WATER_YEARS[i])},${y(v)}`).join(' ');

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={`${region.id} per-capita water use`}>
      {[0, 100, 200, 300, 400].map((v) => (
        <g key={v}>
          <line x1={padL} x2={W - padR} y1={y(v)} y2={y(v)} stroke="#e2e8f0" />
          <text x={padL - 8} y={y(v) + 4} textAnchor="end" className="fill-slate-400" fontSize="11">{v}</text>
        </g>
      ))}
      {xYears.filter((yr) => yr % 2 === 0 || yr === 2009).map((yr) => (
        <text key={yr} x={x(yr)} y={H - 10} textAnchor="middle" className="fill-slate-400" fontSize="11">{yr}</text>
      ))}
      {/* gap marker 2018 -> 2022 */}
      <line x1={x(2018)} x2={x(2022)} y1={H - padB} y2={H - padB} stroke="#cbd5e1" strokeDasharray="2 4" />
      <path d={path(kingdom.series)} fill="none" stroke="#94a3b8" strokeWidth={1.5} strokeDasharray="5 4" />
      <path d={path(region.series)} fill="none" stroke="#1d4ed8" strokeWidth={2.5} />
      {region.series.map((v, i) => {
        const yr = WATER_YEARS[i];
        const anomaly = region.anomalyYears.includes(yr);
        return (
          <g key={yr}>
            <circle cx={x(yr)} cy={y(v)} r={3.5} fill="#1d4ed8" />
            {anomaly && <circle cx={x(yr)} cy={y(v)} r={9} fill="none" stroke="#dc2626" strokeWidth={2} />}
            <title>{`${yr}: ${v}`}</title>
          </g>
        );
      })}
      {region.lpcd2022 !== null && (
        <g>
          <line x1={x(2018)} x2={x(2022)} y1={y(region.series[9])} y2={y(region.lpcd2022)} stroke="#f59e0b" strokeWidth={1.5} strokeDasharray="3 3" />
          <circle cx={x(2022)} cy={y(region.lpcd2022)} r={6} fill="#f59e0b" />
          <text x={x(2022) - 10} y={y(region.lpcd2022) - 10} textAnchor="end" fontSize="12" fontWeight="700" className="fill-slate-800">
            {region.lpcd2022}
          </text>
        </g>
      )}
      <text x={x(2018) + 6} y={y(region.series[9]) - 10} fontSize="12" fontWeight="700" className="fill-blue-700">
        {region.series[9]}
      </text>
      <text x={padL + 4} y={padT + 10} fontSize="11" className="fill-slate-500">
        {isAr ? 'لتر / شخص / يوم' : 'litres / person / day'}
      </text>
    </svg>
  );
};

const SaudiWaterProject: React.FC = () => {
  const { isAr } = useLanguage();
  const [regionId, setRegionId] = useState('Riyadh');
  const [cut, setCut] = useState(10);

  const regions = WATER_REGIONS.filter((r) => r.id !== 'Kingdom');
  const regionName = (id: string) => (isAr ? WATER_REGIONS.find((r) => r.id === id)?.ar ?? id : id);
  const selected = WATER_REGIONS.find((r) => r.id === regionId)!;
  const kingdom2018 = WATER_REGIONS.find((r) => r.id === 'Kingdom')!.series[9];

  const savings = useMemo(() => {
    const rows = regions
      .map((r) => ({ id: r.id, saving: ((r.volume2022 ?? 0) * cut) / 100 }))
      .sort((a, b) => b.saving - a.saving);
    const total = rows.reduce((s, r) => s + r.saving, 0);
    const top2 = rows.filter((r) => r.id === 'Riyadh' || r.id === 'Eastern Region').reduce((s, r) => s + r.saving, 0);
    return { rows, total, top2Share: total ? (100 * top2) / total : 0 };
  }, [cut]);
  const maxSaving = savings.rows[0]?.saving || 1;

  const sectorShare2018 = (() => {
    const i = WATER_SECTOR.years.indexOf(2018);
    const tot = WATER_SECTOR.Agricultural[i] + WATER_SECTOR.Municipal[i] + WATER_SECTOR.Industrial[i];
    return {
      agri: (100 * WATER_SECTOR.Agricultural[i]) / tot,
      muni: (100 * WATER_SECTOR.Municipal[i]) / tot,
      ind: (100 * WATER_SECTOR.Industrial[i]) / tot,
    };
  })();

  return (
    <div className="pt-28 pb-20 max-w-4xl mx-auto px-4 sm:px-6">
      <div className="mb-6">
        <Link
          to="/projects"
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-blue-700 transition-colors bg-white px-4 py-2.5 rounded-xl border border-slate-200 shadow-xs"
        >
          {isAr ? <ArrowRight size={15} /> : <ArrowLeft size={15} />}
          <span>{isAr ? 'العودة إلى المشاريع' : 'Back to Projects'}</span>
        </Link>
      </div>

      {/* Header */}
      <header className="bg-slate-900 text-white rounded-3xl p-6 sm:p-10 border border-slate-800 shadow-xl relative overflow-hidden mb-8">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10">
          <div className="flex flex-wrap items-center gap-2.5 mb-4">
            <span className="px-3.5 py-1 bg-blue-600 text-white text-xs font-bold rounded-full tracking-wide">
              {isAr ? 'تحليل بيانات' : 'Data Analysis'}
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-950/90 border border-blue-500/30 rounded-full text-blue-300 text-xs font-bold">
              <Droplets size={13} className="text-blue-400" />
              <span>{isAr ? '13 منطقة · 2009–2022' : '13 Regions · 2009–2022'}</span>
            </span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white leading-tight mb-5">
            {isAr
              ? 'استهلاك الفرد من المياه في مناطق المملكة'
              : 'Water Use Per Person Across Saudi Regions'}
          </h1>
          <a
            href={REPO_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 mb-5 px-4 py-2 bg-white text-slate-900 rounded-xl text-xs font-bold hover:bg-blue-50 transition-colors"
          >
            <Github size={15} />
            <span>{isAr ? 'عرض الكود على GitHub' : 'View Code on GitHub'}</span>
            <ExternalLink size={13} />
          </a>
          <div className="flex flex-wrap gap-2 pt-4 border-t border-slate-800/80">
            {['SQL', 'SQLite', 'Python', 'Pandas', 'SciPy', 'Matplotlib'].map((tag) => (
              <span key={tag} className="px-3 py-1 bg-slate-800/90 border border-slate-700/80 text-slate-200 text-xs font-bold rounded-xl">
                {tag}
              </span>
            ))}
          </div>
        </div>
      </header>

      <div className="space-y-6">
        {/* 1. Overview */}
        <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
          <SectionTitle num="01" title={isAr ? 'نظرة عامة' : 'Overview'} />
          <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
            {isAr
              ? 'المملكة من أكثر دول العالم جفافاً، وهذا المشروع يحاول الإجابة عن ثلاثة أسئلة: كم لتراً يستهلك الفرد يومياً في كل منطقة؟ وكيف تغير ذلك عبر السنوات؟ وهل كان من الممكن توقعه؟ استخدمت بيانات الهيئة العامة للإحصاء ووزارة البيئة والمياه والزراعة من 2009 إلى 2022، ونقلتها إلى قاعدة بيانات SQLite، وأجريت معظم التحليل باستعلامات SQL، ثم استخدمت Python للتنبؤ والرسوم البيانية.'
              : 'Saudi Arabia is one of the driest countries in the world, so I wanted to look at the public numbers myself: how many litres does one person use per day in each region, how did that change over the years, and could it have been predicted? I took GASTAT and Ministry of Environment, Water & Agriculture data from 2009 to 2022, put it in a SQLite database, did most of the analysis in SQL, and used Python for the forecasting and charts.'}
          </p>
          <p className="text-sm sm:text-base text-slate-700 leading-relaxed mt-4">
            {isAr
              ? 'أبرز ما ظهر: الرياض والشرقية كانتا فوق المعدل الوطني طوال الفترة، ولأنهما تضمان قرابة نصف السكان فإن نصف أي توفير محتمل تقريباً سيأتي منهما. وظهرت في البيانات الرسمية ثلاث قيم غير منطقية تمت معالجتها قبل التنبؤ. أما التنبؤ نفسه فكانت النتيجة مفاجئة، إذ لم تكن الطرق الأعقد أدق من أبسط طريقة.'
              : 'The main points: Riyadh and the Eastern Region stayed above the national average the whole time, and since they hold close to half the population, roughly half of any saving would come from them. The official data had three values that didn\'t make sense, which I fixed before forecasting. The forecasting result surprised me: the more complex methods were no better than the simplest one.'}
          </p>
        </section>

        {/* 2. Explore by region */}
        <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
          <SectionTitle num="02" title={isAr ? 'الاستهلاك حسب المنطقة' : 'Use by Region'} />
          <div className="flex flex-wrap gap-1.5 mb-5">
            {regions.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setRegionId(r.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                  regionId === r.id
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-blue-300 hover:text-blue-700'
                }`}
              >
                {regionName(r.id)}
              </button>
            ))}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-3" dir="ltr">
            <RegionChart regionId={regionId} isAr={isAr} />
          </div>

          <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-slate-500 mt-3">
            <span className="inline-flex items-center gap-1.5"><span className="w-4 h-0.5 bg-blue-700 inline-block" />{regionName(regionId)}</span>
            <span className="inline-flex items-center gap-1.5"><span className="w-4 border-t-2 border-dashed border-slate-400 inline-block" />{isAr ? 'المملكة' : 'Kingdom'}</span>
            <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />2022</span>
            <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded-full border-2 border-red-600 inline-block" />{isAr ? 'قيمة غير منطقية' : 'unlikely value'}</span>
          </div>

          <p className="text-sm text-slate-600 mt-4">
            {isAr
              ? `${regionName(regionId)}: ${selected.series[9]} لتراً للفرد يومياً في 2018، ${selected.series[9] > kingdom2018 ? 'أعلى' : 'أقل'} من المعدل الوطني (${kingdom2018}) بنحو ${Math.abs(Math.round((100 * (selected.series[9] - kingdom2018)) / kingdom2018))}%.`
              : `${regionName(regionId)}: ${selected.series[9]} litres per person per day in 2018, about ${Math.abs(Math.round((100 * (selected.series[9] - kingdom2018)) / kingdom2018))}% ${selected.series[9] > kingdom2018 ? 'above' : 'below'} the national average (${kingdom2018}).`}
          </p>
        </section>

        {/* 3. Savings scenario */}
        <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
          <SectionTitle num="03" title={isAr ? 'أين يكون أثر التوفير أكبر؟' : 'Where Would Savings Matter Most?'} />
          <p className="text-sm sm:text-base text-slate-700 leading-relaxed mb-5">
            {isAr
              ? 'يوضح المؤشر كمية المياه التي يمكن توفيرها سنوياً إذا انخفض استهلاك الفرد بالنسبة نفسها في جميع المناطق. طريقة الحساب: لتر للفرد × عدد السكان × 365.'
              : 'The slider shows how much water would be saved in a year if use per person dropped by the same percentage in every region. Calculation: litres per person × population × 365.'}
          </p>

          <div className="flex items-center gap-4 mb-5">
            <input
              type="range"
              min={1}
              max={30}
              value={cut}
              onChange={(e) => setCut(Number(e.target.value))}
              className="flex-1 accent-blue-600"
              aria-label="Reduction percentage"
            />
            <span className="w-14 text-center font-mono font-black text-blue-700 text-lg">{cut}%</span>
          </div>

          <p className="text-sm text-slate-700 mb-4">
            {isAr
              ? `بتخفيض ${cut}% يكون التوفير نحو ${Math.round(savings.total / 10) * 10} مليون م³ في السنة، منها قرابة ${Math.round(savings.top2Share)}% من الرياض والشرقية.`
              : `A ${cut}% cut saves around ${Math.round(savings.total / 10) * 10} million m³ a year, and about ${Math.round(savings.top2Share)}% of that comes from Riyadh and the Eastern Region.`}
          </p>

          <div className="space-y-1.5">
            {savings.rows.map((r) => (
              <div key={r.id} className="flex items-center gap-3 text-xs">
                <span className="w-28 shrink-0 font-semibold text-slate-700 truncate">{regionName(r.id)}</span>
                <div className="flex-1 h-4 bg-slate-100 rounded">
                  <div
                    className={`h-4 rounded ${r.id === 'Riyadh' || r.id === 'Eastern Region' ? 'bg-blue-600' : 'bg-slate-400'}`}
                    style={{ width: `${(100 * r.saving) / maxSaving}%` }}
                  />
                </div>
                <span className="w-14 text-end font-mono text-slate-600">{Math.round(r.saving)}</span>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-slate-400 mt-3">
            {isAr
              ? `للمقارنة: استهلكت الزراعة نحو ${sectorShare2018.agri.toFixed(0)}% من المياه العذبة في 2018، بينما لم يتجاوز الاستهلاك البلدي ${sectorShare2018.muni.toFixed(0)}%.`
              : `Worth knowing: agriculture used about ${sectorShare2018.agri.toFixed(0)}% of all fresh water in 2018. Municipal use was only around ${sectorShare2018.muni.toFixed(0)}%.`}
          </p>
        </section>

        {/* 4. Forecast backtest */}
        <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
          <SectionTitle num="04" title={isAr ? 'هل كان من الممكن توقع أرقام 2022؟' : 'Could 2022 Have Been Predicted?'} />
          <p className="text-sm sm:text-base text-slate-700 leading-relaxed mb-5">
            {isAr
              ? 'تتوفر عشر قيم سنوية فقط لكل منطقة، وهذا لا يكفي لنموذج معقد. لذلك كان السؤال أبسط: لو أُجري التوقع في 2018 بطرق بسيطة، فأي طريقة كانت ستقترب أكثر من الأرقام الفعلية لعام 2022؟'
              : 'I only have 10 yearly values per region, which isn\'t enough for anything complicated. So I asked a simpler question: if I had made a forecast in 2018 with a few basic methods, which one would have landed closest to the real 2022 numbers?'}
          </p>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 mb-5">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                  <th className="py-3 px-4 text-start font-bold">{isAr ? 'الطريقة' : 'Method'}</th>
                  <th className="py-3 px-4 text-end font-bold">{isAr ? 'متوسط الخطأ' : 'Average error'}</th>
                  <th className="py-3 px-4 text-end font-bold">{isAr ? 'مناطق خطؤها أقل من 10%' : 'Regions under 10% error'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {WATER_BACKTEST_SUMMARY.map((m) => (
                  <tr key={m.method}>
                    <td className="py-2.5 px-4 text-slate-800">{isAr ? METHOD_AR[m.method] ?? m.method : m.method}</td>
                    <td className="py-2.5 px-4 text-end text-slate-700">{isAr ? `حوالي ${Math.round(m.pop_weighted_MAPE_pct)}%` : `about ${Math.round(m.pop_weighted_MAPE_pct)}%`}</td>
                    <td className="py-2.5 px-4 text-end text-slate-700">{m.regions_within_10pct} {isAr ? 'من 13' : 'of 13'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <figure className="mb-5">
            <div className="rounded-2xl overflow-hidden border border-slate-200 bg-white p-2 max-w-md mx-auto" dir="ltr">
              <img src={backtestImg} alt="Forecast vs actual 2022 by region" className="w-full h-auto" loading="lazy" />
            </div>
            <figcaption className="text-xs text-slate-500 mt-2 text-center">
              {isAr
                ? 'التوقع مقابل الرقم الفعلي لعام 2022 لكل منطقة. حجم الدائرة يمثل عدد السكان.'
                : 'Forecast vs actual 2022 value for each region. Circle size shows population.'}
            </figcaption>
          </figure>

          <div>
            <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
              {isAr
                ? 'كان المتوقع أن تتفوق طرق الاتجاه، لكن النتيجة جاءت عكس ذلك، فآخر قيمة معروفة كانت بنفس الدقة أو أفضل. توقع المناطق الكبيرة كان دقيقاً (الخطأ في الرياض وفي الشرقية أقل من 5%)، بينما تذبذبت المناطق الصغيرة كثيراً (الخطأ في الجوف والباحة تجاوز 40%). لذلك يكفي توقع بسيط على مستوى المملكة، أما المناطق الصغيرة فالأنسب أن يكون التخطيط لها بنطاق تقديري بدلاً من رقم واحد.'
                : 'I expected the trend methods to win. They didn\'t: the last known value did just as well. The big regions were easy (Riyadh and the Eastern Region were both under 5% off), but the small ones jumped around a lot (Al-Jouf and Al-Bahah were more than 40% off). So for the country as a whole a simple forecast works, but for small regions I\'d plan with a range instead of one number.'}
            </p>
          </div>
        </section>

        {/* 5. Method & data quality */}
        <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
          <SectionTitle num="05" title={isAr ? 'طريقة العمل' : 'How It Was Done'} />
          <ol className="list-decimal ps-5 space-y-2.5 text-sm sm:text-base text-slate-700 leading-relaxed marker:font-bold marker:text-blue-700">
            {(isAr
              ? [
                  'نقلت جداول الهيئة العامة للإحصاء والوزارة إلى ملفات CSV، ثم إلى قاعدة بيانات SQLite.',
                  'كتبت استعلامات SQL باستخدام LAG و LEAD و SUM OVER لحساب النمو، والفرق عن المعدل الوطني، ومدى تذبذب كل منطقة من سنة لأخرى.',
                  'ظهرت قيم غير منطقية، مثل القصيم التي انخفضت إلى 124 في 2017 ثم عادت إلى 326 في 2018. لذلك وضعت قاعدة ترصد أي قيمة تبتعد بأكثر من 35% عن السنتين المحيطتين بها، ورصدت ثلاث قيم: القصيم 2017، والجوف 2017، وجازان 2015.',
                  'جربت أربع طرق للتنبؤ: آخر قيمة، ومتوسط آخر ثلاث سنوات، والاتجاه الخطي، واتجاه Theil-Sen، وقارنت نتيجة كل طريقة بأرقام 2022.',
                  'للتحقق من صحة الأرقام، حسبت إجمالي استهلاك 2022 فكان قرابة 3.5 مليار م³، وهو مطابق تقريباً لرقم الوزارة.',
                ]
              : [
                  'Moved the GASTAT and ministry tables into CSV files and loaded them into SQLite.',
                  'Wrote SQL queries (using LAG, LEAD and SUM OVER) for growth, the gap to the national average, and how much each region moves from year to year.',
                  'Some values looked off. Al-Qassim drops to 124 in 2017 and is back at 326 in 2018. So I wrote a rule that flags any value more than 35% away from the years around it. It caught three: Al-Qassim 2017, Al-Jouf 2017 and Jazan 2015.',
                  'Tried 4 ways to forecast: last value, average of the last 3 years, a linear trend and a Theil-Sen trend, then compared each one with 2022.',
                  'To check my numbers, I added up total use for 2022 and got about 3.5 billion m³, which is almost exactly the ministry\'s figure.',
                ]
            ).map((t, i) => (
              <li key={i} className="ps-1">{t}</li>
            ))}
          </ol>
        </section>

        {/* 6. Notes on the data */}
        <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
          <SectionTitle num="06" title={isAr ? 'ملاحظات على البيانات' : 'Notes on the Data'} />
          <div className="space-y-3 text-sm sm:text-base text-slate-700 leading-relaxed">
            <p>
              {isAr
                ? 'بيانات الأعوام من 2019 إلى 2021 غير متوفرة في هذا المشروع، ولذلك ينتقل اختبار التنبؤ من 2018 إلى 2022 مباشرة. كما أن الأرقام تقيس المياه الموزعة عبر الشبكة العامة فقط، وفي بعض المناطق تعتمد أسر كثيرة على الصهاريج أو الآبار، فقد يكون انخفاض الأرقام في المناطق الجنوبية مرتبطاً بمدى تغطية الشبكة أكثر من ارتباطه بقلة الاستهلاك.'
                : 'Data for 2019 to 2021 is not part of this project, so the forecast test goes straight from 2018 to 2022. The figures also only measure water delivered through the public network. In some regions many homes rely on water tanks or wells, so the lower numbers in the south may have more to do with network coverage than with people using less water.'}
            </p>
            <p>
              {isAr
                ? 'لم تتم مقارنة الرقم الوطني لعام 2022، لأن مصدر بيانات 2022 يذكر رقماً وطنياً مختلفاً لعام 2010 (272 لتراً مقابل 231). أما أرقام المناطق فمتطابقة بين المصدرين.'
                : 'The national figure for 2022 was left out of the comparison, because the 2022 source gives a different national value for 2010 (272 litres against 231). The regional figures match between the two sources.'}
            </p>
          </div>
          <p className="text-xs text-slate-500 mt-5 leading-relaxed">
            {isAr ? 'مصادر البيانات: ' : 'Data sources: '}
            <a className="underline hover:text-blue-700" href="https://www.stats.gov.sa/sites/default/files/per_capita_water_consumption_in_saudi_regions_during_the_period_2009-2018.pdf" target="_blank" rel="noreferrer">
              {isAr ? 'الهيئة العامة للإحصاء، استهلاك الفرد من المياه في المناطق 2009-2018' : 'GASTAT, Per Capita Water Consumption in Saudi Regions 2009-2018'}
            </a>
            {isAr ? '، ' : ', '}
            <a className="underline hover:text-blue-700" href="https://www.stats.gov.sa/sites/default/files/The%20Quantity%20and%20The%20Percentage%20Of%20Fresh%20Water%202018%20EN.pdf" target="_blank" rel="noreferrer">
              {isAr ? 'الهيئة العامة للإحصاء، استهلاك المياه العذبة حسب القطاع' : 'GASTAT, Fresh Water Consumption by Sector'}
            </a>
            {isAr ? '، ' : ', '}
            <a className="underline hover:text-blue-700" href="https://www.mdpi.com/2073-4441/17/8/1156" target="_blank" rel="noreferrer">
              {isAr ? 'أرقام 2022 من الكتاب الإحصائي لوزارة البيئة والمياه والزراعة' : '2022 figures from the MEWA Statistical Yearbook'}
            </a>
            .
          </p>
        </section>
      </div>

      <div className="mt-10 flex flex-wrap items-center gap-3">
        <a
          href={REPO_URL}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 px-5 py-3 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-blue-700 transition-colors"
        >
          <Github size={15} />
          <span>{isAr ? 'الكود والبيانات على GitHub' : 'Code & Data on GitHub'}</span>
        </a>
        <Link
          to="/projects"
          className="inline-flex items-center gap-2 px-5 py-3 bg-white border border-slate-200 text-slate-700 rounded-xl text-xs font-bold hover:border-blue-300"
        >
          {isAr ? 'كل المشاريع' : 'All Projects'}
        </Link>
      </div>
    </div>
  );
};

export default SaudiWaterProject;
