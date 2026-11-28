"use client";

export default function LocaleTemplate({ children }: { children: React.ReactNode }) {
  return (
    <div className="animate-[hello-item-in_600ms_var(--hello-out)_both]">
      {children}
    </div>
  );
}
