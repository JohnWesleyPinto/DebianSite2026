import React from 'react';
import { HelpCircle } from 'lucide-react';
import { debpiraceRules } from '@/data/debpiraceData';

export const DebPiraceRules: React.FC = () => {
  return (
    <section className="py-6 max-w-5xl mx-auto px-4 z-10 relative">
      <div className="debpirace-glass p-6">
        <h3 className="text-base font-extrabold text-[#f1eefb] flex items-center gap-2 mb-4">
          <HelpCircle className="w-4 h-4 text-[#ffcf6b]" />
          <span>REGRAS DO JOGO · COMO FUNCIONA</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          {debpiraceRules.map((rule) => (
            <div
              key={rule.id}
              className="bg-white/[0.025] border border-[#2c2247] rounded-xl p-3.5 text-xs text-[#9d92c2] leading-relaxed"
            >
              <strong className="text-[#f1eefb] block font-bold mb-1 text-xs">
                {rule.title}
              </strong>
              <p>{rule.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
