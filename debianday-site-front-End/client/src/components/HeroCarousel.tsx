import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { trpc } from '@/lib/trpc';
import { useLanguage } from '@/contexts/LanguageContext';

interface HeroSlide {
  id: number;
  image: string;
  title: string;
  subtitle: string;
}

export default function HeroCarousel({ page = "home" }: { page?: string }) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlay, setIsAutoPlay] = useState(true);
  const { t, language } = useLanguage();

  const DEFAULT_SLIDES: HeroSlide[] = [
    {
      id: 1,
      image: '/images/carousel/fotoGeral.webp',
      title: 'Debian Day João Pessoa 2026',
      subtitle: language === 'en-US' ? "Official celebration of Debian's 33rd anniversary in João Pessoa - PB" : 'Celebração oficial dos 33 anos do Debian em João Pessoa - PB',
    },
    {
      id: 2,
      image: '/images/carousel/Voluntarios.webp',
      title: language === 'en-US' ? 'Our Committee & Volunteers' : 'Nosso Comitê e Voluntários',
      subtitle: language === 'en-US' ? 'The driving force making Free Software happen in our region' : 'A força motriz que faz o Software Livre acontecer na nossa região',
    },
    {
      id: 3,
      image: '/images/carousel/mesaRedonda.webp',
      title: language === 'en-US' ? 'Round Table & Debates' : 'Mesa Redonda e Debates',
      subtitle: language === 'en-US' ? 'Enriching discussions on technology, privacy, and open innovation' : 'Discussões enriquecedoras sobre tecnologia, privacidade e inovação aberta',
    },
    {
      id: 4,
      image: '/images/carousel/plateia1.webp',
      title: language === 'en-US' ? 'Engaged Community' : 'Comunidade Engajada',
      subtitle: language === 'en-US' ? 'Auditorium filled with open-source enthusiasts, students, and professionals' : 'Auditório repleto de entusiastas, estudantes e profissionais da tecnologia',
    },
  ];

  // Fetch active slides from DB; filter by active page
  const { data: dbSlides = [] } = trpc.carousel.list.useQuery({ page }, {
    staleTime: 60_000, // 1 minute
  });

  const slides: HeroSlide[] =
    dbSlides.length > 0
      ? dbSlides.map((s) => ({
        id: s.id,
        image: s.imageUrl,
        title: s.title,
        subtitle: s.subtitle ?? '',
      }))
      : DEFAULT_SLIDES;

  useEffect(() => {
    if (!isAutoPlay) return;

    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [isAutoPlay, slides.length]);

  // Reset slide index when slides change to avoid out-of-bounds
  useEffect(() => {
    setCurrentSlide(0);
  }, [dbSlides.length]);

  const goToSlide = (index: number) => {
    setCurrentSlide(index);
    setIsAutoPlay(false);
  };

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
    setIsAutoPlay(false);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
    setIsAutoPlay(false);
  };

  const slide = slides[currentSlide] ?? slides[0];

  if (!slide) return null;

  return (
    <div
      className="relative w-full h-screen md:h-[600px] overflow-hidden bg-gray-900"
      onMouseEnter={() => setIsAutoPlay(false)}
      onMouseLeave={() => setIsAutoPlay(true)}
    >
      {/* Slides */}
      {slides.map((s, index) => (
        <div
          key={s.id}
          className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${index === currentSlide ? 'opacity-100' : 'opacity-0'
            }`}
        >
          <img
            src={s.image}
            alt={s.title}
            className="w-full h-full object-cover"
            width={1200}
            height={600}
            fetchPriority={index === 0 ? "high" : "low"}
          />
          {/* Overlay */}
          <div className="absolute inset-0 bg-black/40" />
        </div>
      ))}

      {/* Content */}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-white px-4">
        <div className="max-w-3xl">
          <h1 className="text-4xl md:text-6xl font-bold mb-4 font-display">
            {slide.title}
          </h1>
          <p className="text-lg md:text-2xl mb-8 font-light">{slide.subtitle}</p>
          <div className="flex gap-4 justify-center flex-wrap">
            <a
              href="#registration"
              className="px-8 py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded transition-colors duration-200"
            >
              {t('home.heroBtn')}
            </a>
            <a
              href="#about"
              className="px-8 py-3 bg-white/20 hover:bg-white/30 text-white font-semibold rounded backdrop-blur-sm transition-colors duration-200"
            >
              {language === 'en-US' ? 'Learn More' : 'Saiba Mais'}
            </a>
          </div>
        </div>
      </div>

      {/* Navigation Buttons */}
      <button
        onClick={prevSlide}
        className="absolute left-4 top-1/2 -translate-y-1/2 z-10 bg-white/20 hover:bg-white/40 text-white p-2 rounded-full transition-colors duration-200"
        aria-label={language === 'en-US' ? 'Previous slide' : 'Slide anterior'}
      >
        <ChevronLeft size={24} />
      </button>
      <button
        onClick={nextSlide}
        className="absolute right-4 top-1/2 -translate-y-1/2 z-10 bg-white/20 hover:bg-white/40 text-white p-2 rounded-full transition-colors duration-200"
        aria-label={language === 'en-US' ? 'Next slide' : 'Próximo slide'}
      >
        <ChevronRight size={24} />
      </button>

      {/* Indicators */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 flex gap-2">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={`h-2 rounded-full transition-all duration-300 ${index === currentSlide
                ? 'bg-white w-8'
                : 'bg-white/50 w-2 hover:bg-white/70'
              }`}
            aria-label={language === 'en-US' ? `Go to slide ${index + 1}` : `Ir para slide ${index + 1}`}
          />
        ))}
      </div>

      {/* Event Info Badge */}
      <div className="absolute top-6 right-6 z-10 bg-white/10 backdrop-blur-md rounded-lg p-4 text-white max-w-xs">
        <div className="text-sm font-semibold mb-1">{language === 'en-US' ? 'August 14 and 15' : '14 e 15 de agosto'}</div>
        <div className="text-xs opacity-90">UNIESP João Pessoa</div>
      </div>
    </div>
  );
}
