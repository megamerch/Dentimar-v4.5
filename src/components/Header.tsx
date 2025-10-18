import { Menu, X, MessageCircle, Calendar, Globe } from 'lucide-react';
import { useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { language, setLanguage, t } = useLanguage();

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
      setIsMenuOpen(false);
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 bg-gray-900 backdrop-blur-md shadow-md z-50 transition-all">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex-shrink-0 focus:outline-none"
          >
            <img
              src="https://pkjqehndndxsmwsfpvec.supabase.co/storage/v1/object/public/dentimar-files/1760774497458_Web_Logo_-_Footer_White-01-01.png"
              alt="Dentimar Dental Clinic"
              className="h-24 w-auto"
            />
          </button>

          <div className="hidden md:flex items-center space-x-8">
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="text-white hover:text-cyan-400 font-medium transition-colors"
            >
              {t('nav.home')}
            </button>
            <button
              onClick={() => scrollToSection('about')}
              className="text-white hover:text-cyan-400 font-medium transition-colors"
            >
              {t('nav.about')}
            </button>
            <button
              onClick={() => scrollToSection('services')}
              className="text-white hover:text-cyan-400 font-medium transition-colors"
            >
              {t('nav.services')}
            </button>
            <button
              onClick={() => scrollToSection('contact')}
              className="text-white hover:text-cyan-400 font-medium transition-colors"
            >
              {t('nav.contact')}
            </button>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setLanguage('en')}
                className={`w-8 h-8 rounded-full overflow-hidden transition-all transform hover:scale-110 ${
                  language === 'en' ? 'ring-2 ring-cyan-500 ring-offset-2 ring-offset-gray-900' : 'opacity-70 hover:opacity-100'
                }`}
                title="English"
              >
                <img
                  src="https://pkjqehndndxsmwsfpvec.supabase.co/storage/v1/object/public/dentimar-files/1760778696888_gb.svg"
                  alt="English"
                  className="w-full h-full object-cover"
                />
              </button>
              <button
                onClick={() => setLanguage('es')}
                className={`w-8 h-8 rounded-full overflow-hidden transition-all transform hover:scale-110 ${
                  language === 'es' ? 'ring-2 ring-cyan-500 ring-offset-2 ring-offset-gray-900' : 'opacity-70 hover:opacity-100'
                }`}
                title="Español"
              >
                <img
                  src="https://pkjqehndndxsmwsfpvec.supabase.co/storage/v1/object/public/dentimar-files/1760778713952_es.svg"
                  alt="Español"
                  className="w-full h-full object-cover"
                />
              </button>
              <button
                onClick={() => setLanguage('fr')}
                className={`w-8 h-8 rounded-full overflow-hidden transition-all transform hover:scale-110 ${
                  language === 'fr' ? 'ring-2 ring-cyan-500 ring-offset-2 ring-offset-gray-900' : 'opacity-70 hover:opacity-100'
                }`}
                title="Français"
              >
                <img
                  src="https://pkjqehndndxsmwsfpvec.supabase.co/storage/v1/object/public/dentimar-files/1760778614252_fr.svg"
                  alt="Français"
                  className="w-full h-full object-cover"
                />
              </button>
              <button
                onClick={() => setLanguage('de')}
                className={`w-8 h-8 rounded-full overflow-hidden transition-all transform hover:scale-110 ${
                  language === 'de' ? 'ring-2 ring-cyan-500 ring-offset-2 ring-offset-gray-900' : 'opacity-70 hover:opacity-100'
                }`}
                title="Deutsch"
              >
                <img
                  src="https://pkjqehndndxsmwsfpvec.supabase.co/storage/v1/object/public/dentimar-files/1760778595740_de.svg"
                  alt="Deutsch"
                  className="w-full h-full object-cover"
                />
              </button>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => scrollToSection('contact')}
                className="inline-flex items-center justify-center w-10 h-10 bg-cyan-500 text-white rounded-full hover:bg-cyan-600 transition-all transform hover:scale-110 shadow-md"
                title="Book Appointment"
              >
                <Calendar className="w-5 h-5" />
              </button>
              <a
                href="https://wa.me/34635803253"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center w-10 h-10 bg-[#25D366] text-white rounded-full hover:bg-[#20BA5A] transition-all transform hover:scale-110 shadow-md"
                title="WhatsApp"
              >
                <MessageCircle className="w-5 h-5" />
              </a>
            </div>
          </div>

          <div className="md:hidden flex items-center space-x-2">
            <div className="flex items-center space-x-1.5">
              <button
                onClick={() => setLanguage('en')}
                className={`w-7 h-7 rounded-full overflow-hidden transition-all transform hover:scale-110 ${
                  language === 'en' ? 'ring-2 ring-cyan-500 ring-offset-1 ring-offset-gray-900' : 'opacity-70 hover:opacity-100'
                }`}
                title="English"
              >
                <img
                  src="https://pkjqehndndxsmwsfpvec.supabase.co/storage/v1/object/public/dentimar-files/1760778696888_gb.svg"
                  alt="English"
                  className="w-full h-full object-cover"
                />
              </button>
              <button
                onClick={() => setLanguage('es')}
                className={`w-7 h-7 rounded-full overflow-hidden transition-all transform hover:scale-110 ${
                  language === 'es' ? 'ring-2 ring-cyan-500 ring-offset-1 ring-offset-gray-900' : 'opacity-70 hover:opacity-100'
                }`}
                title="Español"
              >
                <img
                  src="https://pkjqehndndxsmwsfpvec.supabase.co/storage/v1/object/public/dentimar-files/1760778713952_es.svg"
                  alt="Español"
                  className="w-full h-full object-cover"
                />
              </button>
              <button
                onClick={() => setLanguage('fr')}
                className={`w-7 h-7 rounded-full overflow-hidden transition-all transform hover:scale-110 ${
                  language === 'fr' ? 'ring-2 ring-cyan-500 ring-offset-1 ring-offset-gray-900' : 'opacity-70 hover:opacity-100'
                }`}
                title="Français"
              >
                <img
                  src="https://pkjqehndndxsmwsfpvec.supabase.co/storage/v1/object/public/dentimar-files/1760778614252_fr.svg"
                  alt="Français"
                  className="w-full h-full object-cover"
                />
              </button>
              <button
                onClick={() => setLanguage('de')}
                className={`w-7 h-7 rounded-full overflow-hidden transition-all transform hover:scale-110 ${
                  language === 'de' ? 'ring-2 ring-cyan-500 ring-offset-1 ring-offset-gray-900' : 'opacity-70 hover:opacity-100'
                }`}
                title="Deutsch"
              >
                <img
                  src="https://pkjqehndndxsmwsfpvec.supabase.co/storage/v1/object/public/dentimar-files/1760778595740_de.svg"
                  alt="Deutsch"
                  className="w-full h-full object-cover"
                />
              </button>
            </div>
            <button
              onClick={() => scrollToSection('contact')}
              className="inline-flex items-center justify-center w-10 h-10 bg-cyan-500 text-white rounded-full hover:bg-cyan-600 transition-all transform hover:scale-110 shadow-md"
              title="Book Appointment"
            >
              <Calendar className="w-5 h-5" />
            </button>
            <a
              href="https://wa.me/34635803253"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center w-10 h-10 bg-[#25D366] text-white rounded-full hover:bg-[#20BA5A] transition-all transform hover:scale-110 shadow-md"
              title="WhatsApp"
            >
              <MessageCircle className="w-5 h-5" />
            </a>
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-white hover:text-cyan-400"
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {isMenuOpen && (
          <div className="md:hidden pb-4">
            <div className="flex flex-col space-y-3">
              <button
                onClick={() => {
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                  setIsMenuOpen(false);
                }}
                className="text-white hover:text-cyan-400 font-medium py-2 text-left"
              >
                {t('nav.home')}
              </button>
              <button
                onClick={() => scrollToSection('about')}
                className="text-white hover:text-cyan-400 font-medium py-2 text-left"
              >
                {t('nav.about')}
              </button>
              <button
                onClick={() => scrollToSection('services')}
                className="text-white hover:text-cyan-400 font-medium py-2 text-left"
              >
                {t('nav.services')}
              </button>
              <button
                onClick={() => scrollToSection('contact')}
                className="text-white hover:text-cyan-400 font-medium py-2 text-left"
              >
                {t('nav.contact')}
              </button>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
