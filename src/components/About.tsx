import { Award, Users, Heart, Clock } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

export default function About() {
  const { t } = useLanguage();

  const features = [
    {
      icon: Award,
      title: t('about.feature.expert'),
      description: t('about.feature.expert.desc')
    },
    {
      icon: Users,
      title: t('about.feature.patient'),
      description: t('about.feature.patient.desc')
    },
    {
      icon: Heart,
      title: t('about.feature.comfort'),
      description: t('about.feature.comfort.desc')
    },
    {
      icon: Clock,
      title: t('about.feature.hours'),
      description: t('about.feature.hours.desc')
    }
  ];

  return (
    <section id="about" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              {t('about.title')}
            </h2>
            <p className="text-lg text-gray-600 mb-6 leading-relaxed">
              {t('about.subtitle')}
            </p>
            <p className="text-lg text-gray-600 mb-8 leading-relaxed">
              {t('about.description')}
            </p>
            <div className="grid sm:grid-cols-2 gap-4">
              {features.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <div key={index} className="flex items-start space-x-3">
                    <div className="bg-cyan-50 rounded-lg p-2 flex-shrink-0">
                      <Icon className="w-5 h-5 text-navy-700" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-1">{feature.title}</h3>
                      <p className="text-sm text-gray-600">{feature.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="relative">
            <div className="bg-gradient-to-br from-navy-700 to-cyan-600 rounded-2xl p-8 text-white">
              <h3 className="text-3xl font-bold mb-6">{t('about.why.title')}</h3>
              <ul className="space-y-4">
                <li className="flex items-start">
                  <span className="bg-cyan-400 rounded-full w-2 h-2 mt-2 mr-3 flex-shrink-0"></span>
                  <span className="text-cyan-50">{t('about.why.technology')}</span>
                </li>
                <li className="flex items-start">
                  <span className="bg-cyan-400 rounded-full w-2 h-2 mt-2 mr-3 flex-shrink-0"></span>
                  <span className="text-cyan-50">{t('about.why.professionals')}</span>
                </li>
                <li className="flex items-start">
                  <span className="bg-cyan-400 rounded-full w-2 h-2 mt-2 mr-3 flex-shrink-0"></span>
                  <span className="text-cyan-50">{t('about.why.services')}</span>
                </li>
                <li className="flex items-start">
                  <span className="bg-cyan-400 rounded-full w-2 h-2 mt-2 mr-3 flex-shrink-0"></span>
                  <span className="text-cyan-50">{t('about.why.environment')}</span>
                </li>
                <li className="flex items-start">
                  <span className="bg-cyan-400 rounded-full w-2 h-2 mt-2 mr-3 flex-shrink-0"></span>
                  <span className="text-cyan-50">{t('about.why.scheduling')}</span>
                </li>
                <li className="flex items-start">
                  <span className="bg-cyan-400 rounded-full w-2 h-2 mt-2 mr-3 flex-shrink-0"></span>
                  <span className="text-cyan-50">{t('about.why.location')}</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
