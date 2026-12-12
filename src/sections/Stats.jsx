import React, { useEffect, useState, useRef } from 'react';

const Counter = ({ from, to }) => {
  const ref = useRef(null);
  const [hasStarted, setHasStarted] = useState(false);
  const [value, setValue] = useState(from);

  useEffect(() => {
    const el = ref.current;
    if (!el || hasStarted) return;

    const triggerIfVisible = () => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        setHasStarted(true);
        return true;
      }
      return false;
    };

    if (triggerIfVisible()) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setHasStarted(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(el);
    window.addEventListener('scroll', triggerIfVisible, { passive: true });
    window.addEventListener('resize', triggerIfVisible, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', triggerIfVisible);
      window.removeEventListener('resize', triggerIfVisible);
    };
  }, [hasStarted]);

  useEffect(() => {
    if (!hasStarted) return;

    const duration = 2500;
    const startTime = performance.now();
    let rafId;

    const tick = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(from + (to - from) * eased));

      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [from, to, hasStarted]);

  return <span ref={ref} className="inline-block tabular-nums">{value.toLocaleString()}</span>;
};

const Stats = () => {
  const stats = [
    { num: 400, label: "Active Clients" },
    { num: "2CR", label: "Boxes Delivered" },
    { num: 50000, label: "Sq.ft. Facility" },
    { num: 12, label: "Industries Served" },
  ];

  return (
    <section className="py-20 bg-[#2C1810] text-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex flex-col md:flex-row w-full divide-y md:divide-y-0 md:divide-x divide-white/10">
          {stats.map((stat, idx) => (
            <div key={idx} className={`flex-1 flex flex-col justify-center py-8 md:py-0 ${idx === 0 ? 'md:pr-8 lg:pr-12' : idx === stats.length - 1 ? 'md:pl-8 lg:pl-12' : 'md:px-8 lg:px-12'}`}>
              <div className="flex items-center font-serif font-bold text-brand-orange mb-2 whitespace-nowrap">
                <span className="text-4xl md:text-5xl font-mono tracking-tight">
                  {typeof stat.num === 'string' ? stat.num : <Counter from={0} to={stat.num} />}
                </span>
                <span className="text-2xl md:text-3xl ml-1 font-sans font-medium mt-1.5">+</span>
              </div>
              <div className="text-[0.75rem] text-gray-300 font-medium uppercase tracking-[0.15em] whitespace-nowrap">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Stats;
