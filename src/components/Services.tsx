import { Smile, Shield, Sparkles, Stethoscope, Heart, Zap, ArrowRight } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useServiceCardImages } from '../hooks/useServiceCardImages';

export default function Services() {
  const { t } = useLanguage();
  const { images } = useServiceCardImages();

  const services = [
    {
      icon: Smile,
      titleKey: 'services.general',
      descKey: 'services.general.desc',
      link: '/services/general-dentistry',
      slug: 'general-dentistry'
    },
    {
      icon: Sparkles,
      titleKey: 'services.cosmetic',
      descKey: 'services.cosmetic.desc',
      link: '/services/cosmetic-dentistry',
      slug: 'cosmetic-dentistry'
    },
    {
      icon: Shield,
      titleKey: 'services.implants',
      descKey: 'services.implants.desc',
      link: '/services/dental-implants',
      slug: 'dental-implants'
    },
    {
      icon: Heart,
      titleKey: 'services.pediatric',
      descKey: 'services.pediatric.desc',
      link: '/services/pediatric-care',
      slug: 'pediatric-care'
    },
    {
      icon: Stethoscope,
      titleKey: 'services.orthodontics',
      descKey: 'services.orthodontics.desc',
      link: '/services/orthodontics',
      slug: 'orthodontics'
    },
    {
      icon: Zap,
      titleKey: 'services.emergency',
      descKey: 'services.emergency.desc',
      link: '/services/emergency-care',
      slug: 'emergency-care'
    }
  ];

  return (
    <section id="services" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            {t('services.title')}
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            {t('services.subtitle')}
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service, index) => {
            const Icon = service.icon;
            const imageUrl = images[service.slug];
            const hasImage = Boolean(imageUrl);

            return (
              <div
                key={index}
                onClick={() => window.location.href = service.link}
                className="relative rounded-xl overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 group cursor-pointer h-[400px]"
              >
                {hasImage ? (
                  <>
                    <img
                      src={imageUrl}
                      alt={t(service.titleKey)}
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-navy-700 via-navy-700/70 to-transparent opacity-90"></div>
                  </>
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-cyan-50 to-blue-50"></div>
                )}

                <div className="relative h-full p-8 flex flex-col justify-between">
                  <div className="bg-white/20 backdrop-blur-sm rounded-lg w-14 h-14 flex items-center justify-center border border-white/30">
                    <Icon className={`w-7 h-7 ${hasImage ? 'text-white' : 'text-navy-700'}`} />
                  </div>

                  <div>
                    <h3 className={`text-xl font-bold mb-3 ${hasImage ? 'text-white' : 'text-gray-900'}`}>
                      {t(service.titleKey)}
                    </h3>
                    <p className={`leading-relaxed mb-4 ${hasImage ? 'text-white/90' : 'text-gray-600'}`}>
                      {t(service.descKey)}
                    </p>
                    <div className={`flex items-center gap-2 font-medium transition-colors ${hasImage ? 'text-cyan-300 group-hover:text-cyan-200' : 'text-navy-700 group-hover:text-cyan-500'}`}>
                      {t('services.learnmore')}
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
