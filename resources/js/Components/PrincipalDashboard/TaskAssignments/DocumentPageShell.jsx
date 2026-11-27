function MinistryLogoSvg() {
  return (
    <svg viewBox="0 0 110 44" className="w-24 h-10 text-white" fill="currentColor" aria-hidden="true">
      {/* Stylized dotted arc inspired by Ministry of Education emblem */}
      <circle cx="14" cy="10" r="2.2" />
      <circle cx="24" cy="13" r="2.2" />
      <circle cx="34" cy="17" r="2.3" />
      <circle cx="44" cy="22" r="2.4" />
      <circle cx="55" cy="27" r="2.5" />
      <circle cx="66" cy="22" r="2.4" />
      <circle cx="76" cy="17" r="2.3" />
      <circle cx="86" cy="13" r="2.2" />
      <circle cx="96" cy="10" r="2.2" />

      <circle cx="18" cy="18" r="2" opacity="0.9" />
      <circle cx="28" cy="21" r="2" opacity="0.9" />
      <circle cx="38" cy="25" r="2.1" opacity="0.9" />
      <circle cx="48" cy="30" r="2.2" opacity="0.9" />
      <circle cx="62" cy="30" r="2.2" opacity="0.9" />
      <circle cx="72" cy="25" r="2.1" opacity="0.9" />
      <circle cx="82" cy="21" r="2" opacity="0.9" />
      <circle cx="92" cy="18" r="2" opacity="0.9" />

      <circle cx="22" cy="26" r="1.7" opacity="0.75" />
      <circle cx="32" cy="29" r="1.8" opacity="0.75" />
      <circle cx="42" cy="33" r="1.9" opacity="0.75" />
      <circle cx="55" cy="36" r="2" opacity="0.85" />
      <circle cx="68" cy="33" r="1.9" opacity="0.75" />
      <circle cx="78" cy="29" r="1.8" opacity="0.75" />
      <circle cx="88" cy="26" r="1.7" opacity="0.75" />
    </svg>
  );
}

export default function DocumentPageShell({ schoolName, regionName, children }) {
  return (
    <div
      dir="rtl"
      className="assignment-a4-page bg-white text-[#1A2B34] relative flex flex-col justify-between shadow-md border border-[#D8DEE6] overflow-hidden"
      style={{ width: '794px', minHeight: '1123px' }}
    >
      {/* Official Top Dark Teal Curved Header */}
      <div className="relative">
        <div className="bg-[#183642] text-white px-10 pt-5 pb-10 rounded-b-[42px] flex items-center justify-center gap-8">
          {/* Ministry of Education Block */}
          <div className="flex flex-col items-center">
            <MinistryLogoSvg />
            <span className="text-base font-bold tracking-wide leading-tight mt-0.5">وزارة التعليم</span>
            <span className="text-[10px] tracking-wider text-slate-300 font-sans">Ministry of Education</span>
          </div>

          {/* Thin Vertical Divider */}
          <div className="h-14 w-px bg-[#4E7A85]" />

          {/* General Administration & Region Block */}
          <div className="flex flex-col items-center text-center">
            <span className="text-sm font-bold tracking-wide">الإدارة العامة للتعليم</span>
            <span className="text-sm font-bold text-slate-100 mt-1">
              {regionName || 'اسم المنطقة هنا'}
            </span>
          </div>
        </div>

        {/* Overlapping School Name Pill */}
        <div className="flex justify-center -mt-6 relative z-10 px-8">
          <div className="bg-[#183642] text-white border border-[#5B8E7D] rounded-xl px-12 py-2.5 min-w-[440px] text-center shadow-sm">
            <span className="text-base font-bold tracking-wide">
              {schoolName || 'اسم المدرسة هنا'}
            </span>
          </div>
        </div>
      </div>

      {/* Main A4 Body */}
      <div className="flex-1 px-11 py-6 flex flex-col">
        {children}
      </div>

      {/* Official Bottom Sage-Green Footer */}
      <div className="mt-4 flex items-center justify-between h-9">
        <div
          className="flex-1 h-full flex items-center px-8 text-white text-xs font-bold"
          style={{
            background: 'linear-gradient(270deg, #5F8D6F 0%, #8BB298 65%, #D6E6DC 100%)',
          }}
        >
          <span>سجل التكليفات والمهام - {schoolName || 'مدرسة ........'}</span>
        </div>
        <div className="px-4 bg-white h-full flex items-center justify-center">
          <div className="flex flex-col items-center leading-none text-[#183642]">
            <span className="text-[9px] font-bold">وزارة التعليم</span>
            <span className="text-[6px] text-slate-500">Ministry of Education</span>
          </div>
        </div>
      </div>
    </div>
  );
}
