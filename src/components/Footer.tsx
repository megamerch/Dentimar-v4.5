import { Phone, MapPin, Mail, MessageCircle, Shield } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

export default function Footer() {
  const { t } = useLanguage();
  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid md:grid-cols-3 gap-8 mb-8">
          <div>
            <img
              src="https://pkjqehndndxsmwsfpvec.supabase.co/storage/v1/object/public/dentimar-files/1760774497458_Web_Logo_-_Footer_White-01-01.png"
              alt="Dentimar Dental Clinic"
              className="h-24 w-auto mb-4"
            />
            <p className="text-sm leading-relaxed">
              {t('footer.description')}
            </p>
          </div>

          <div>
            <h3 className="text-white text-lg font-bold mb-4">{t('footer.contact.info')}</h3>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                <p className="text-sm">C. Sierra de Cazorla, 33, PUERTA 7<br />30860 Puerto de Mazarrón, Murcia</p>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-cyan-400 flex-shrink-0" />
                <a href="tel:+34635803253" className="text-sm hover:text-cyan-400 transition-colors">
                  635 80 32 53
                </a>
              </div>
              <div className="flex items-center gap-3">
                <MessageCircle className="w-5 h-5 text-cyan-400 flex-shrink-0" />
                <a href="https://wa.me/34635803253" target="_blank" rel="noopener noreferrer" className="text-sm hover:text-cyan-400 transition-colors">
                  {t('footer.whatsapp')}
                </a>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-cyan-400 flex-shrink-0" />
                <a href="https://www.dentimar-clinicadental.com" target="_blank" rel="noopener noreferrer" className="text-sm hover:text-cyan-400 transition-colors">
                  {t('footer.website')}
                </a>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-white text-lg font-bold mb-4">{t('footer.opening.hours')}</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>{t('footer.monday.thursday')}</span>
                <span className="text-cyan-400">10am-2pm, 4-8pm</span>
              </div>
              <div className="flex justify-between">
                <span>{t('footer.friday')}</span>
                <span className="text-cyan-400">10am-2pm, 4-8pm</span>
              </div>
              <div className="flex justify-between">
                <span>{t('footer.saturday.sunday')}</span>
                <span className="text-gray-500">{t('footer.closed')}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 pt-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-sm">
            <p>&copy; {new Date().getFullYear()} Dentimar Dental Clinic. {t('footer.rights')}</p>
            <a
              href="/admin/login"
              className="flex items-center gap-2 text-gray-400 hover:text-cyan-400 transition-colors"
            >
              <Shield className="w-4 h-4" />
              {t('nav.admin')}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
