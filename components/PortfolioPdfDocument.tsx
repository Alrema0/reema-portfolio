import React from 'react';
import {
  Mail,
  Phone,
  MapPin,
  Award,
  Briefcase,
  Database,
  GraduationCap,
  Linkedin,
  Github,
  FolderGit2,
} from 'lucide-react';
import {
  EXPERIENCE,
  CERTIFICATIONS,
  PROJECTS,
  TOOLS_CATEGORIZED,
  LINKEDIN_URL,
  GITHUB_URL,
} from '../constants';
import { LocalizedString } from '../types';

interface PortfolioPdfDocumentProps {
  language: 'en' | 'ar';
  mode: 'preview' | 'pdf';
}

const TOTAL_PAGES = 2;

const PortfolioPdfDocument: React.FC<PortfolioPdfDocumentProps> = ({ language, mode }) => {
  const isAr = language === 'ar';
  const isPdf = mode === 'pdf';

  const tr = (textObj: LocalizedString | string | undefined): string => {
    if (!textObj) return '';
    if (typeof textObj === 'string') return textObj;
    return textObj[language] || textObj.en || '';
  };

  const pageClass = isPdf
    ? 'w-[794px] min-h-[1123px] bg-white text-slate-900 px-10 py-9 flex flex-col justify-between box-border'
    : 'w-full max-w-[820px] mx-auto bg-white text-slate-900 rounded-2xl border border-slate-200/90 shadow-md px-5 py-6 sm:px-10 sm:py-9 flex flex-col justify-between';

  const sectionTitle = (icon: React.ReactNode, title: string) => (
    <div className="flex items-center gap-2 border-b border-slate-200 pb-1 mb-2.5">
      {icon}
      <h2 className="text-xs font-black uppercase tracking-wider text-slate-900">{title}</h2>
    </div>
  );

  const renderPageFooter = (pageNum: number) => (
    <div className="border-t border-slate-200 pt-2.5 mt-6 flex items-center justify-between text-[10px] text-slate-500">
      <span>{isAr ? 'ريما الفيفي — محللة بيانات ونظم' : 'Reema Alfaifi — Data & Systems Analyst'}</span>
      <span className="font-mono font-bold text-slate-700 tabular-nums">
        {isAr ? `صفحة ${pageNum} من ${TOTAL_PAGES}` : `Page ${pageNum} of ${TOTAL_PAGES}`}
      </span>
    </div>
  );

  const skillRows = [
    {
      label: isAr ? 'البرمجة وتحليل البيانات' : 'Programming & Analysis',
      items: ['Python', 'Pandas', 'scikit-learn', 'NLP', 'Postman', 'Selenium'],
    },
    {
      label: isAr ? 'قواعد البيانات' : 'Databases',
      items: ['SQL', 'SQL Server', 'PostgreSQL', 'MySQL', 'ETL'],
    },
    {
      label: isAr ? 'ذكاء الأعمال' : 'Business Intelligence',
      items: ['Power BI', 'DAX', 'Power Query', 'Excel (Advanced)'],
    },
    {
      label: isAr ? 'تحليل النظم والأتمتة' : 'Systems & Automation',
      items: [...TOOLS_CATEGORIZED.systemsAndModeling.filter((t) => t !== 'Systems Analysis' && t !== 'Active Directory'), 'Power Automate'],
    },
  ];

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className={isPdf ? 'space-y-0 bg-white' : 'space-y-6'}
      style={{
        fontFamily: isAr
          ? '"IBM Plex Sans Arabic", "Plus Jakarta Sans", sans-serif'
          : '"Plus Jakarta Sans", "IBM Plex Sans Arabic", sans-serif',
      }}
    >
      {/* PAGE 1: PROFILE, EXPERIENCE & EDUCATION */}
      <section data-pdf-page="1" id={isPdf ? undefined : 'pdf-section-cv'} className={pageClass}>
        <div className="space-y-5">
          {/* Header */}
          <div className="border-b-2 border-slate-900 pb-4">
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-950">
              {isAr ? 'ريما الفيفي' : 'Reema Alfaifi'}
            </h1>
            <p className="text-sm font-bold text-blue-700 mt-0.5">
              {isAr ? 'محللة بيانات ونظم' : 'Data & Systems Analyst'}
            </p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2.5 text-[11px] text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <MapPin size={12} className="text-blue-700" />
                {isAr ? 'الرياض، السعودية' : 'Riyadh, Saudi Arabia'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Mail size={12} className="text-blue-700" />
                Reema0alf@gmail.com
              </span>
              <span className="inline-flex items-center gap-1.5" dir="ltr">
                <Phone size={12} className="text-blue-700" />
                +966 551641847
              </span>
              <a href={LINKEDIN_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 hover:text-blue-700" dir="ltr">
                <Linkedin size={12} className="text-blue-700" />
                linkedin.com/in/reema-a-46611a230
              </a>
              <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 hover:text-blue-700" dir="ltr">
                <Github size={12} className="text-blue-700" />
                github.com/Alrema0
              </a>
            </div>
          </div>

          {/* Summary */}
          <p className="text-[11.5px] text-slate-700 leading-relaxed">
            {isAr
              ? 'خريجة علوم حاسب أعمل محللة بيانات، أبني لوحات Power BI وExcel، وأكتب استعلامات SQL وتحليلات Python، وأؤتمت المهام المتكررة بـ Power Automate، وأوثّق العمليات بمخططات BPMN.'
              : 'Computer Science graduate working as a Data Analyst. I build Power BI and Excel dashboards, write SQL queries and Python analyses, automate repetitive tasks with Power Automate, and document processes with BPMN diagrams.'}
          </p>

          {/* Experience */}
          <div>
            {sectionTitle(<Briefcase size={14} className="text-blue-700" />, isAr ? 'الخبرات' : 'Experience')}
            <div className="space-y-3">
              {EXPERIENCE.map((exp, idx) => (
                <div key={idx}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                      <span className="text-[12px] font-black text-slate-950">{tr(exp.role)}</span>
                      <span className="text-slate-300 mx-1.5">·</span>
                      <span className="text-[11px] font-bold text-blue-700">{tr(exp.company)}</span>
                    </div>
                    <span className="text-[10px] font-mono font-bold text-slate-500 tabular-nums">
                      {tr(exp.period)}
                    </span>
                  </div>
                  <ul className="mt-1 space-y-0.5">
                    {exp.achievements.slice(0, 2).map((ach, aIdx) => (
                      <li key={aIdx} className="text-[10.5px] text-slate-600 leading-snug flex items-start gap-1.5">
                        <span className="text-blue-600 font-bold">•</span>
                        <span>{tr(ach)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {/* Education */}
          <div>
            {sectionTitle(<GraduationCap size={14} className="text-blue-700" />, isAr ? 'التعليم' : 'Education')}
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <span className="text-[12px] font-black text-slate-950">
                  {isAr ? 'بكالوريوس علوم الحاسب' : 'B.Sc. Computer Science'}
                </span>
                <span className="text-slate-300 mx-1.5">·</span>
                <span className="text-[11px] font-bold text-blue-700">
                  {isAr ? 'جامعة الملك خالد' : 'King Khalid University'}
                </span>
              </div>
              <span className="text-[10px] font-mono font-bold text-slate-500 tabular-nums">2017 – 2022</span>
            </div>
          </div>
        </div>

        {renderPageFooter(1)}
      </section>

      {/* PAGE 2: SKILLS, CERTIFICATIONS & PROJECTS */}
      <section data-pdf-page="2" id={isPdf ? undefined : 'pdf-section-projects'} className={pageClass}>
        <div className="space-y-5">
          {/* Skills */}
          <div>
            {sectionTitle(<Database size={14} className="text-blue-700" />, isAr ? 'المهارات التقنية' : 'Technical Skills')}
            <div className="space-y-1.5 text-[11px]">
              {skillRows.map((row) => (
                <div key={row.label} className="flex flex-wrap gap-x-2">
                  <span className="font-bold text-slate-900">{row.label}:</span>
                  <span className="text-slate-600">{row.items.join(' · ')}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Certifications */}
          <div>
            {sectionTitle(<Award size={14} className="text-blue-700" />, isAr ? 'الشهادات' : 'Certifications')}
            <ul className={isPdf ? 'grid grid-cols-2 gap-x-6 gap-y-1' : 'grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1'}>
              {CERTIFICATIONS.map((cert, idx) => (
                <li key={idx} className="text-[10.5px] text-slate-700 leading-snug flex items-start gap-1.5">
                  <span className="text-blue-600 font-bold">•</span>
                  <span>
                    <span className="font-bold text-slate-900">{tr(cert.title)}</span>
                    <span className="text-slate-500"> — {cert.issuer}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Projects */}
          <div>
            {sectionTitle(<FolderGit2 size={14} className="text-blue-700" />, isAr ? 'المشاريع' : 'Projects')}
            <div className="space-y-2.5">
              {PROJECTS.map((project, idx) => (
                <div key={project.id}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-[11.5px] font-black text-slate-950">
                      <span className="font-mono text-blue-700 me-1.5">{String(idx + 1).padStart(2, '0')}</span>
                      {tr(project.title)}
                    </span>
                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        dir="ltr"
                        className="inline-flex items-center gap-1 text-[10px] font-semibold text-blue-700 hover:underline"
                      >
                        <Github size={11} />
                        {project.githubUrl.replace('https://', '')}
                      </a>
                    )}
                  </div>
                  <p className="text-[10.5px] text-slate-600 leading-snug mt-0.5">{tr(project.impact)}</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">{project.tools.join(' · ')}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {renderPageFooter(2)}
      </section>
    </div>
  );
};

export default PortfolioPdfDocument;
