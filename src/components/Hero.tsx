import { Clock, MapPin, MessageCircle, Sparkles, Calendar } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

export default function Hero() {
  const { t } = useLanguage();
  return (
    <div className="relative min-h-screen flex items-center overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: 'url(https://images.pexels.com/photos/3845810/pexels-photo-3845810.jpeg?auto=compress&cs=tinysrgb&w=1920)',
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-black/30"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32 w-full">
        <div className="max-w-4xl">
          <div className="text-white">
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight drop-shadow-lg">
              {t('hero.title')}
            </h1>
            <p className="text-xl md:text-2xl mb-8 leading-relaxed text-gray-100 drop-shadow-md max-w-2xl">
              {t('hero.subtitle')}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 mb-12">
              <a
                href="#services"
                className="inline-flex items-center justify-center px-8 py-4 rounded-lg font-semibold transition-all transform hover:scale-105 shadow-xl text-gray-900"
                style={{ backgroundColor: '#e9da37' }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#d4c632'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#e9da37'}
              >
                <Sparkles className="w-5 h-5 mr-2" />
                {t('hero.services')}
              </a>
              <a
                href="#contact"
                className="inline-flex items-center justify-center px-8 py-4 bg-cyan-500 text-white rounded-lg font-semibold hover:bg-cyan-600 transition-all transform hover:scale-105 shadow-xl"
              >
                <Calendar className="w-5 h-5 mr-2" />
                {t('hero.cta')}
              </a>
              <a
                href="https://wa.me/34635803253"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center px-8 py-4 bg-[#25D366] text-white rounded-lg font-semibold hover:bg-[#20BA5A] transition-all transform hover:scale-105 shadow-xl"
              >
                <MessageCircle className="w-5 h-5 mr-2" />
                {t('hero.whatsapp')}
              </a>
            </div>

            <div className="grid sm:grid-cols-3 gap-6 max-w-3xl">
              <div className="flex items-start space-x-3">
                <div className="bg-cyan-500/20 backdrop-blur-sm rounded-lg p-2.5 flex-shrink-0">
                  <MapPin className="w-5 h-5 text-cyan-300" />
                </div>
                <div>
                  <h3 className="font-semibold text-white mb-1 text-sm">{t('hero.location')}</h3>
                  <p className="text-gray-200 text-xs leading-relaxed">C. Sierra de Cazorla, 33, PUERTA 7<br />30860 Puerto de Mazarrón, Murcia</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="bg-cyan-500/20 backdrop-blur-sm rounded-lg p-2.5 flex-shrink-0">
                  <MessageCircle className="w-5 h-5 text-cyan-300" />
                </div>
                <div>
                  <h3 className="font-semibold text-white mb-1 text-sm">WhatsApp</h3>
                  <a
                    href="https://wa.me/34635803253"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gray-200 text-xs hover:text-cyan-300 transition-colors"
                  >
                    635 80 32 53
                  </a>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="bg-cyan-500/20 backdrop-blur-sm rounded-lg p-2.5 flex-shrink-0">
                  <Clock className="w-5 h-5 text-cyan-300" />
                </div>
                <div>
                  <h3 className="font-semibold text-white mb-1 text-sm">{t('hero.hours')}</h3>
                  <div className="text-xs text-gray-200 space-y-0.5">
                    <p>{t('hero.hours.monThu')}: 10am–2pm, 4–8pm</p>
                    <p>{t('hero.hours.friday')}: 10am–2pm, 4–8pm</p>
                    <p>{t('hero.hours.satSun')}: {t('hero.hours.closed')}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
