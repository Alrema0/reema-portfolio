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
        { kpi: '2 من 13', text: 'الرياض والشرقية فوق المعدل الوطني في كل سنة من 2009 إلى 2018.' },
        { kpi: '50%', text: 'من أي توفير يأتي من الرياض والشرقية فقط، لأنهما تجمعان استهلاكاً عالياً و43% من السكان.' },
        { kpi: '10.5%', text: 'متوسط خطأ أفضل طريقة تنبؤ لعام 2022 (موزون بعدد السكان)، والنماذج الأعقد لم تتفوق عليها.' },
        { kpi: '3', text: 'قيم مشكوك فيها في البيانات الرسمية اكتشفتها بقاعدة SQL وعالجتها قبل التنبؤ.' },
      ]
    : [
        { kpi: '2 of 13', text: 'Riyadh and the Eastern Region were above the national figure every year, 2009–2018.' },
        { kpi: '50%', text: 'of any saving comes from Riyadh and the Eastern Region: high use plus 43% of the population.' },
        { kpi: '10.5%', text: 'population-weighted error of the best 2022 forecast. More complex models did not beat it.' },
        { kpi: '3', text: 'suspicious values in the official data, flagged with a SQL rule and cleaned before forecasting.' },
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
              {isAr ? 'تحليل بيانات وتنبؤ' : 'Data Analysis & Forecasting'}
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-950/90 border border-blue-500/30 rounded-full text-blue-300 text-xs font-bold">
              <Droplets size={13} className="text-blue-400" />
              <span>{isAr ? '13 منطقة · 2009–2022' : '13 Regions · 2009–2022'}</span>
            </span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white leading-tight mb-5">
            {isAr
              ? 'استهلاك المياه للفرد في مناطق المملكة: تحليل واختبار للتنبؤ'
              : 'Per-Capita Water Use Across Saudi Regions: Analysis & Forecast Backtest'}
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
              ? 'كم لتر يستهلك الفرد يومياً في كل منطقة من مناطق المملكة الـ13؟ وكيف تغيّر ذلك؟ وهل يمكن التنبؤ به؟ جمعت بيانات الهيئة العامة للإحصاء ووزارة البيئة والمياه والزراعة من 2009 إلى 2022، وحمّلتها في قاعدة بيانات SQLite، وأجبت عن الأسئلة باستعلامات SQL، ثم اختبرت أربع طرق تنبؤ على 2009–2018 وقارنتها بالأرقام الفعلية لعام 2022.'
              : 'How many litres does each person use per day in each of Saudi Arabia’s 13 regions, how has it changed, and can it be predicted? I combined GASTAT and Ministry of Environment, Water & Agriculture data for 2009–2022, loaded it into SQLite, answered the questions in SQL, then trained four forecasting methods on 2009–2018 and checked them against the real 2022 figures.'}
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
          <SectionTitle num="02" title={isAr ? 'استكشف حسب المنطقة' : 'Explore by Region'} />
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
            <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded-full border-2 border-red-600 inline-block" />{isAr ? 'قيمة مشكوك فيها' : 'suspected anomaly'}</span>
          </div>

          <div className="grid grid-cols-3 gap-3 mt-5">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-center">
              <div className="text-lg font-black text-slate-900">{selected.series[9]}</div>
              <div className="text-[11px] text-slate-500">{isAr ? 'لتر في 2018' : 'litres in 2018'}</div>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-center">
              <div className={`text-lg font-black ${selected.series[9] > kingdom2018 ? 'text-blue-700' : 'text-slate-900'}`}>
                {selected.series[9] > kingdom2018 ? '+' : ''}
                {Math.round((100 * (selected.series[9] - kingdom2018)) / kingdom2018)}%
              </div>
              <div className="text-[11px] text-slate-500">{isAr ? 'مقارنة بالمعدل الوطني' : 'vs national figure'}</div>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-center">
              <div className="text-lg font-black text-slate-900">{selected.popShare}%</div>
              <div className="text-[11px] text-slate-500">{isAr ? 'من السكان (2022)' : 'of population (2022)'}</div>
            </div>
          </div>
        </section>

        {/* 3. Savings scenario */}
        <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
          <SectionTitle num="03" title={isAr ? 'سيناريو التوفير: أين يكون الأثر الأكبر؟' : 'Savings Scenario: Where Does It Matter Most?'} />
          <p className="text-sm sm:text-base text-slate-700 leading-relaxed mb-5">
            {isAr
              ? 'حرّكي المؤشر لتقليل استهلاك الفرد في كل المناطق بنفس النسبة. الحجم = اللترات للفرد × عدد السكان × 365.'
              : 'Move the slider to cut per-capita use by the same % in every region. Volume = litres per person × population × 365.'}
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
              <div className="text-xs text-blue-100">{isAr ? 'مليون م³ توفير سنوي' : 'million m³ saved per year'}</div>
            </div>
            <div className="p-4 rounded-2xl bg-slate-900 text-white">
              <div className="text-2xl font-black tracking-tight">{savings.top2Share.toFixed(0)}%</div>
              <div className="text-xs text-slate-300">{isAr ? 'منها من الرياض والشرقية' : 'of it from Riyadh + Eastern'}</div>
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
              ? `للمقارنة: الزراعة استخدمت نحو ${sectorShare2018.agri.toFixed(0)}% من المياه العذبة في 2018، والاستخدام البلدي ${sectorShare2018.muni.toFixed(0)}%.`
              : `For context: agriculture used about ${sectorShare2018.agri.toFixed(0)}% of fresh water in 2018; municipal use ${sectorShare2018.muni.toFixed(0)}%.`}
          </p>
        </section>

        {/* 4. Forecast backtest */}
        <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
          <SectionTitle num="04" title={isAr ? 'اختبار التنبؤ: هل كان يمكن توقع 2022؟' : 'Forecast Backtest: Could 2022 Have Been Predicted?'} />
          <p className="text-sm sm:text-base text-slate-700 leading-relaxed mb-5">
            {isAr
              ? 'عشر قيم سنوية لكل منطقة بيانات قليلة جداً لنموذج معقد، لذا سألت سؤالاً عملياً: لو توقعت في 2018، أي طريقة بسيطة كانت ستكون الأقرب لعام 2022؟'
              : 'Ten yearly values per region is too little for a complex model, so I asked a practical question: if I had forecast in 2018, which simple rule would have come closest to 2022?'}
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
                ? 'المناطق الكبيرة مستقرة ويمكن التنبؤ بها (الرياض بخطأ 1.4%، الشرقية 4.5%)، أما المناطق الصغيرة فمتقلبة (الجوف 43%، الباحة 42%). على المستوى الوطني يكفي نموذج بسيط، أما للمناطق الصغيرة فيجب التخطيط بنطاق وليس برقم واحد.'
                : 'Large regions are stable and predictable (Riyadh 1.4% off, Eastern 4.5%); small regions are volatile (Al-Jouf 43%, Al-Bahah 42%). A simple model is enough for national planning, but small regions should be planned with a range, not a single number.'}
            </p>
          </div>
        </section>

        {/* 5. Method & data quality */}
        <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
          <SectionTitle num="05" title={isAr ? 'المنهجية وجودة البيانات' : 'Method & Data Quality'} />
          <ol className="list-decimal ps-5 space-y-2.5 text-sm sm:text-base text-slate-700 leading-relaxed marker:font-bold marker:text-blue-700">
            {(isAr
              ? [
                  'حوّلت جداول الهيئة العامة للإحصاء ووزارة البيئة إلى ملفات CSV وحمّلتها في SQLite بجداول منظمة.',
                  'كتبت استعلامات SQL بدوال النوافذ (LAG / LEAD / SUM OVER) لحساب النمو السنوي والفجوة عن المعدل الوطني والتذبذب.',
                  'قاعدة لاكتشاف القيم الشاذة: قيمة تبعد أكثر من 35% عن متوسط السنة السابقة واللاحقة بينما هما متقاربتان. ظهرت 3 قيم: القصيم 2017، الجوف 2017، جازان 2015.',
                  'اختبرت 4 طرق تنبؤ (آخر قيمة، متوسط آخر 3 سنوات، اتجاه خطي، اتجاه Theil-Sen) وقستها بالخطأ المطلق والنسبي والموزون بالسكان.',
                  'تحقق: إجمالي الاستهلاك المحسوب لعام 2022 (≈3,513 مليون م³) يطابق رقم الوزارة (3,511 مليون م³).',
                ]
              : [
                  'Converted the GASTAT and Ministry tables to CSV and loaded them into tidy SQLite tables.',
                  'Wrote SQL with window functions (LAG / LEAD / SUM OVER) for growth, gap to national figure and volatility.',
                  'Anomaly rule: a value more than 35% away from the average of the year before and after, while those two agree. Three were found: Al-Qassim 2017, Al-Jouf 2017, Jazan 2015.',
                  'Tested 4 forecasting methods (last value, 3-year average, linear trend, Theil-Sen trend), scored with MAE, MAPE and population-weighted MAPE.',
                  'Check: my estimated 2022 total (≈3,513 million m³) matches the Ministry’s 3,511 million m³.',
                ]
            ).map((t, i) => (
              <li key={i} className="ps-1">{t}</li>
            ))}
          </ol>
        </section>

        {/* 6. Limitations */}
        <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
          <SectionTitle num="06" title={isAr ? 'القيود' : 'Limitations'} />
          <ul className="space-y-2 text-sm text-slate-600 leading-relaxed">
            {(isAr
              ? [
                  'لا تتوفر بيانات 2019–2021 في المشروع، لذا يقفز الاختبار أربع سنوات.',
                  'الأرقام لاستهلاك الشبكة البلدية؛ في بعض المناطق تعتمد أسر كثيرة على الصهاريج والآبار، فانخفاض الأرقام في الجنوب قد يعكس التغطية لا الاستهلاك.',
                  'لم أقارن الرقم الوطني لعام 2022 لأن مصدر 2022 يعطي قيمة وطنية مختلفة لعام 2010؛ القيم الإقليمية فقط مطابقة بين المصدرين.',
                ]
              : [
                  'There is no 2019–2021 data in the project, so the backtest jumps four years.',
                  'These are municipal network figures. In some regions many households use water tanks or wells, so low southern values may reflect coverage, not lower use.',
                  'The national 2022 figure is not compared, because the 2022 source gives a different national 2010 value; only the regional series match.',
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
