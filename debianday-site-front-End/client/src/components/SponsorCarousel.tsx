import { useEffect, useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';

interface Sponsor {
  id: number;
  name: string;
  logo: string;
  website?: string;
}

const sponsors: Sponsor[] = [
  {
    id: 1,
    name: 'UNIESP',
    logo: '/images/sponsors/uniesp.jpg',
  },
  {
    id: 2,
    name: 'SEBRAE',
    logo: '/images/sponsors/sebrae.png',
  },
  {
    id: 3,
    name: 'UFPB',
    logo: '/images/sponsors/ufpb.png',
  },
  {
    id: 4,
    name: '4 - Linux',
    logo: '/images/sponsors/4-linux.png',
    website: 'https://4linux.com.br/',
  },
  {
    id: 5,
    name: 'NLink',
    logo: '/images/sponsors/nlink.jpg',
    website: 'https://www.nlink.com.br/',
  },
  {
    id: 6,
    name: 'Grão Mestre Luderia',
    logo: '/images/sponsors/graomestre.png',
    website: 'https://www.instagram.com/graomestreluderia/',
  },
  {
    id: 7,
    name: 'Geladeira Solidária',
    logo: '/images/sponsors/geladeira-solidaria.png',
    website: 'https://www.instagram.com/jpgeladeirasolidaria/',
  },
  {
    id: 8,
    name: 'PLAN',
    logo: '/images/sponsors/plan.jpg',
    website: 'https://www.plandc.com.br/',
  },
];

export default function SponsorCarousel() {
  const [offset, setOffset] = useState(0);
  const { language } = useLanguage();

  useEffect(() => {
    const interval = setInterval(() => {
      setOffset((prev) => (prev + 1) % (sponsors.length * 100));
    }, 50);
    return () => clearInterval(interval);
  }, []);

  // Create duplicated sponsors for infinite loop effect
  const duplicatedSponsors = [...sponsors, ...sponsors, ...sponsors];

  return (
    <div className="relative w-full bg-gradient-to-r from-gray-50 to-gray-100 dark:from-slate-900 dark:to-slate-955 py-8 md:py-12 overflow-hidden transition-colors duration-300">
      <div className="container mx-auto px-4">
        <h3 className="text-center text-gray-600 dark:text-slate-400 text-sm font-semibold mb-8 uppercase tracking-wide">
          {language === 'en-US' ? 'Sponsors & Support' : 'Patrocinadores & Apoio'}
        </h3>

        <div className="relative overflow-hidden">
          <div className="flex gap-8 md:gap-12">
            {duplicatedSponsors.map((sponsor, index) => (
              <div
                key={`${sponsor.id}-${index}`}
                className="flex-shrink-0 w-32 h-20 md:w-40 md:h-24 bg-white dark:bg-slate-800 rounded-lg shadow-sm hover:shadow-md dark:shadow-black/20 transition-all duration-300 flex items-center justify-center p-4 border border-transparent dark:border-slate-750 hover:scale-105"
                style={{
                  transform: `translateX(calc(-${offset}px))`,
                  transition: 'transform 0.05s linear',
                }}
              >
                {sponsor.website ? (
                  <a
                    href={sponsor.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full h-full flex items-center justify-center"
                    title={sponsor.name}
                  >
                    <img
                      src={sponsor.logo}
                      alt={sponsor.name}
                      className="max-w-full max-h-full object-contain hover:opacity-80 transition-opacity"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = `https://placehold.co/150x80?text=${encodeURIComponent(sponsor.name)}`;
                      }}
                    />
                  </a>
                ) : (
                  <img
                    src={sponsor.logo}
                    alt={sponsor.name}
                    className="max-w-full max-h-full object-contain"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = `https://placehold.co/150x80?text=${encodeURIComponent(sponsor.name)}`;
                    }}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Gradient overlays for smooth edges */}
        <div className="absolute left-0 top-0 bottom-0 w-12 bg-gradient-to-r from-gray-50 dark:from-slate-900 to-transparent pointer-events-none" />
        <div className="absolute right-0 top-0 bottom-0 w-12 bg-gradient-to-l from-gray-100 dark:from-slate-955 to-transparent pointer-events-none" />
      </div>
    </div>
  );
}
