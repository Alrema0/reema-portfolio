import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Droplets, Github, ExternalLink } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import {
  WATER_YEARS,
  WATER_REGIONS,
  WATER_SECTOR,
  WATER_BACKTEST_SUMMARY,
  WATER_BACKTEST_BY_REGION,
} from '../data/saudiWaterData';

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

  const findings = isAr
    ? [
        { kpi: '2 من 13', text: 'الرياض والشرقية كانتا فوق المعدل الوطني كل سنة من 2009 لين 2018.' },
        { kpi: '50%', text: 'من التوفير يجي من الرياض والشرقية، لأن استهلاكهم عالي وفيهم تقريباً 43% من السكان.' },
        { kpi: '10.5%', text: 'نسبة الخطأ في توقع 2022 باستخدام آخر قيمة معروفة، وما قدرت الطرق الأعقد تتفوق عليها.' },
        { kpi: '3', text: 'قيم في البيانات الرسمية شكلها غلط، طلعتها باستعلام SQL وعدلتها قبل التنبؤ.' },
      ]
    : [
        { kpi: '2 of 13', text: 'Riyadh and the Eastern Region were above the national average every year from 2009 to 2018.' },
        { kpi: '50%', text: 'of the savings would come from Riyadh and the Eastern Region, since they use a lot and have about 43% of the population.' },
        { kpi: '10.5%', text: 'error when predicting 2022 with the last known value. The more complex methods didn\'t do better.' },
        { kpi: '3', text: 'values in the official data that look wrong. I found them with a SQL query and fixed them before forecasting.' },
      ];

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
              ? 'كم يستهلك الفرد من المياه في كل منطقة؟'
              : 'How Much Water Does One Person Use in Each Saudi Region?'}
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
              ? 'المملكة من أكثر دول العالم جفافاً، فحبيت أشوف الأرقام العامة بنفسي: كم لتر يستهلك الشخص يومياً في كل منطقة، وكيف تغير هذا مع السنين، وهل كان ممكن نتوقعه؟ أخذت بيانات الهيئة العامة للإحصاء ووزارة البيئة والمياه والزراعة من 2009 لين 2022، وحطيتها في قاعدة بيانات SQLite، وسويت أغلب التحليل بـ SQL، واستخدمت Python للتنبؤ والرسوم.'
              : 'Saudi Arabia is one of the driest countries in the world, so I wanted to look at the public numbers myself: how many litres does one person use per day in each region, how did that change over the years, and could it have been predicted? I took GASTAT and Ministry of Environment, Water & Agriculture data from 2009 to 2022, put it in a SQLite database, did most of the analysis in SQL, and used Python for the forecasting and charts.'}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6">
            {findings.map((f) => (
              <div key={f.kpi} className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="text-2xl font-black text-blue-700 tracking-tight">{f.kpi}</div>
                <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">{f.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 2. Explore by region */}
        <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
          <SectionTitle num="02" title={isAr ? 'اختاري منطقة' : 'Pick a Region'} />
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
            <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded-full border-2 border-red-600 inline-block" />{isAr ? 'قيمة شكلها غلط' : 'value that looks wrong'}</span>
          </div>

          <div className="grid grid-cols-3 gap-3 mt-5">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-center">
              <div className="text-lg font-black text-slate-900">{selected.series[9]}</div>
              <div className="text-[11px] text-slate-500">{isAr ? 'لتر يومياً في 2018' : 'litres a day in 2018'}</div>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-center">
              <div className={`text-lg font-black ${selected.series[9] > kingdom2018 ? 'text-blue-700' : 'text-slate-900'}`}>
                {selected.series[9] > kingdom2018 ? '+' : ''}
                {Math.round((100 * (selected.series[9] - kingdom2018)) / kingdom2018)}%
              </div>
              <div className="text-[11px] text-slate-500">{isAr ? 'مقارنة بالمعدل الوطني' : 'vs national average'}</div>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-center">
              <div className="text-lg font-black text-slate-900">{selected.popShare}%</div>
              <div className="text-[11px] text-slate-500">{isAr ? 'من السكان (2022)' : 'of population (2022)'}</div>
            </div>
          </div>
        </section>

        {/* 3. Savings scenario */}
        <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
          <SectionTitle num="03" title={isAr ? 'لو قل الاستهلاك، وين بيفرق أكثر؟' : 'If Everyone Used Less, Where Would It Count?'} />
          <p className="text-sm sm:text-base text-slate-700 leading-relaxed mb-5">
            {isAr
              ? 'حرك المؤشر عشان تقلل استهلاك الفرد بنفس النسبة في كل المناطق، وشوف كم مليون م³ بتنوفر في السنة. الحساب: لتر للفرد × عدد السكان × 365.'
              : 'Move the slider to reduce use per person by the same percentage everywhere, and see how much water that saves in a year. The math: litres per person × population × 365.'}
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

          <div className="grid grid-cols-2 gap-3 mb-5">
            <div className="p-4 rounded-2xl bg-blue-600 text-white">
              <div className="text-2xl font-black tracking-tight">{Math.round(savings.total).toLocaleString('en-US')}</div>
              <div className="text-xs text-blue-100">{isAr ? 'مليون م³ تنوفر في السنة' : 'million m³ saved a year'}</div>
            </div>
            <div className="p-4 rounded-2xl bg-slate-900 text-white">
              <div className="text-2xl font-black tracking-tight">{savings.top2Share.toFixed(0)}%</div>
              <div className="text-xs text-slate-300">{isAr ? 'منها من الرياض والشرقية' : 'of that from Riyadh and Eastern'}</div>
            </div>
          </div>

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
                <span className="w-14 text-end font-mono text-slate-600">{r.saving.toFixed(1)}</span>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-slate-400 mt-3">
            {isAr
              ? `للعلم: الزراعة استهلكت تقريباً ${sectorShare2018.agri.toFixed(0)}% من المياه العذبة في 2018، والاستهلاك البلدي حوالي ${sectorShare2018.muni.toFixed(0)}% بس.`
              : `Worth knowing: agriculture used about ${sectorShare2018.agri.toFixed(0)}% of all fresh water in 2018. Municipal use was only around ${sectorShare2018.muni.toFixed(0)}%.`}
          </p>
        </section>

        {/* 4. Forecast backtest */}
        <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
          <SectionTitle num="04" title={isAr ? 'هل كان ممكن نتوقع 2022؟' : 'Could 2022 Have Been Predicted?'} />
          <p className="text-sm sm:text-base text-slate-700 leading-relaxed mb-5">
            {isAr
              ? 'عندي 10 قيم بس لكل منطقة، وهذا قليل على أي نموذج معقد. فسألت سؤال أبسط: لو توقعت في 2018 بطرق بسيطة، أي وحدة كانت بتطلع أقرب لأرقام 2022 الحقيقية؟'
              : 'I only have 10 yearly values per region, which isn\'t enough for anything complicated. So I asked a simpler question: if I had made a forecast in 2018 with a few basic methods, which one would have landed closest to the real 2022 numbers?'}
          </p>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 mb-5">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                  <th className="py-3 px-4 text-start font-black">{isAr ? 'الطريقة' : 'Method'}</th>
                  <th className="py-3 px-4 text-end font-black">{isAr ? 'متوسط الخطأ (لتر)' : 'MAE (litres)'}</th>
                  <th className="py-3 px-4 text-end font-black">{isAr ? 'الخطأ الموزون بالسكان' : 'Pop.-weighted error'}</th>
                  <th className="py-3 px-4 text-end font-black">{isAr ? 'ضمن ±10%' : 'Within ±10%'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {WATER_BACKTEST_SUMMARY.map((m, idx) => (
                  <tr key={m.method} className={idx === 0 ? 'bg-blue-50/60' : ''}>
                    <td className="py-2.5 px-4 font-semibold text-slate-800">{isAr ? METHOD_AR[m.method] ?? m.method : m.method}</td>
                    <td className="py-2.5 px-4 text-end font-mono text-slate-700">{m.MAE_lpcd}</td>
                    <td className={`py-2.5 px-4 text-end font-mono font-bold ${idx === 0 ? 'text-blue-700' : 'text-slate-700'}`}>{m.pop_weighted_MAPE_pct}%</td>
                    <td className="py-2.5 px-4 text-end font-mono text-slate-700">{m.regions_within_10pct} / 13</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5">
            {[...WATER_BACKTEST_BY_REGION].sort((a, b) => a.abs_pct_error - b.abs_pct_error).map((r) => (
              <div key={r.region_en} className="flex items-center justify-between text-xs py-1 border-b border-slate-100">
                <span className="font-semibold text-slate-700">{regionName(r.region_en)}</span>
                <span className="font-mono text-slate-500">
                  {r.forecast_2022} → {r.actual_2022}{' '}
                  <span className={r.abs_pct_error <= 10 ? 'text-emerald-600 font-bold' : 'text-red-600 font-bold'}>
                    ({r.abs_pct_error}%)
                  </span>
                </span>
              </div>
            ))}
          </div>

          <div className="p-5 bg-slate-50 border-s-4 border-blue-600 rounded-e-2xl mt-6">
            <p className="text-sm font-semibold text-slate-800 leading-relaxed">
              {isAr
                ? 'توقعت إن طرق الاتجاه بتكون أفضل، بس طلع العكس: آخر قيمة معروفة كانت جيدة مثلها أو أحسن. المناطق الكبيرة كان توقعها سهل (الرياض أخطأ بـ1.4% بس، والشرقية بـ4.5%)، أما الصغيرة فتتذبذب كثير (الجوف 43%، الباحة 42%). يعني على مستوى المملكة يكفي توقع بسيط، أما المناطق الصغيرة فالأفضل نخطط لها بنطاق مو برقم واحد.'
                : 'I expected the trend methods to win. They didn\'t: the last known value did just as well. The big regions were easy (Riyadh was only 1.4% off, the Eastern Region 4.5%), but the small ones jumped around a lot (Al-Jouf 43%, Al-Bahah 42%). So for the country as a whole a simple forecast works, but for small regions I\'d plan with a range instead of one number.'}
            </p>
          </div>
        </section>

        {/* 5. Method & data quality */}
        <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
          <SectionTitle num="05" title={isAr ? 'كيف اشتغلت عليه' : 'How I Did It'} />
          <ol className="list-decimal ps-5 space-y-2.5 text-sm sm:text-base text-slate-700 leading-relaxed marker:font-bold marker:text-blue-700">
            {(isAr
              ? [
                  'نقلت جداول الهيئة العامة للإحصاء والوزارة لملفات CSV، وحطيتها في قاعدة SQLite.',
                  'كتبت استعلامات SQL (استخدمت فيها LAG و LEAD و SUM OVER) عشان أحسب النمو، والفرق عن المعدل الوطني، وكم تتذبذب كل منطقة من سنة لسنة.',
                  'لاحظت قيم غريبة، مثل القصيم اللي نزلت لـ124 في 2017 ورجعت 326 في 2018. فكتبت قاعدة تطلع أي قيمة تبعد أكثر من 35% عن السنة اللي قبلها واللي بعدها. طلعت 3 قيم: القصيم 2017، الجوف 2017، وجازان 2015.',
                  'جربت 4 طرق للتنبؤ: آخر قيمة، متوسط آخر 3 سنوات، اتجاه خطي، واتجاه Theil-Sen. وقارنت كل وحدة بأرقام 2022.',
                  'عشان أتأكد إن الأرقام صحيحة، حسبت إجمالي استهلاك 2022 وطلع تقريباً 3,513 مليون م³، ورقم الوزارة 3,511.',
                ]
              : [
                  'Moved the GASTAT and ministry tables into CSV files and loaded them into SQLite.',
                  'Wrote SQL queries (using LAG, LEAD and SUM OVER) for growth, the gap to the national average, and how much each region moves from year to year.',
                  'Some values looked off. Al-Qassim drops to 124 in 2017 and is back at 326 in 2018. So I wrote a rule that flags any value more than 35% away from the years around it. It caught three: Al-Qassim 2017, Al-Jouf 2017 and Jazan 2015.',
                  'Tried 4 ways to forecast: last value, average of the last 3 years, a linear trend and a Theil-Sen trend, then compared each one with 2022.',
                  'To check my numbers, I added up total use for 2022 and got about 3,513 million m³. The ministry\'s figure is 3,511.',
                ]
            ).map((t, i) => (
              <li key={i} className="ps-1">{t}</li>
            ))}
          </ol>
        </section>

        {/* 6. Limitations */}
        <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
          <SectionTitle num="06" title={isAr ? 'أشياء لازم تنتبه لها' : 'Things to Keep in Mind'} />
          <ul className="space-y-2 text-sm text-slate-600 leading-relaxed">
            {(isAr
              ? [
                  'ما عندي بيانات 2019 إلى 2021، فالاختبار ينتقل من 2018 لـ2022 مباشرة.',
                  'الأرقام تغطي مياه الشبكة بس. في بعض المناطق ناس كثير يعتمدون على الوايتات والآبار، فممكن الأرقام المنخفضة في الجنوب سببها التغطية مو إن الناس يستهلكون أقل.',
                  'ما قارنت الرقم الوطني لـ2022، لأن المصدر يعطي رقم وطني مختلف لـ2010 (272 بدل 231). أرقام المناطق متطابقة، بس الوطني لا.',
                ]
              : [
                  'I don\'t have 2019 to 2021, so the test jumps straight from 2018 to 2022.',
                  'These numbers only cover network water. In some regions a lot of households use water tanks or wells, so the low numbers in the south might be about coverage, not people using less.',
                  'I didn\'t compare the national 2022 figure, because that source has a different national value for 2010 (272 vs 231). The regional numbers match, the national one doesn\'t.',
                ]
            ).map((t, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-blue-600 font-bold">•</span>
                <span>{t}</span>
              </li>
            ))}
          </ul>
          <p className="text-xs text-slate-400 mt-5 leading-relaxed">
            {isAr ? 'المصادر: ' : 'Sources: '}
            <a className="underline hover:text-blue-700" href="https://www.stats.gov.sa/sites/default/files/per_capita_water_consumption_in_saudi_regions_during_the_period_2009-2018.pdf" target="_blank" rel="noreferrer">GASTAT 2009–2018</a>
            {' · '}
            <a className="underline hover:text-blue-700" href="https://www.stats.gov.sa/sites/default/files/The%20Quantity%20and%20The%20Percentage%20Of%20Fresh%20Water%202018%20EN.pdf" target="_blank" rel="noreferrer">{isAr ? 'الاستهلاك حسب القطاع' : 'Consumption by sector'}</a>
            {' · '}
            <a className="underline hover:text-blue-700" href="https://www.mdpi.com/2073-4441/17/8/1156" target="_blank" rel="noreferrer">{isAr ? 'أرقام 2022 (MEWA)' : '2022 figures (MEWA)'}</a>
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
