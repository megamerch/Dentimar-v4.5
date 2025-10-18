import { useState, useEffect } from 'react';
import { User, Mail, Phone, Calendar, CreditCard, Clock, MessageSquare } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { getTreatments, getAvailableTimeSlots, Treatment, AvailableTimeSlot } from '../lib/timeSlots';
import { useLanguage } from '../contexts/LanguageContext';

export default function ContactForm() {
  const { t } = useLanguage();
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    existingPatient: '',
    dateOfBirth: '',
    idType: 'NIE',
    idNumber: '',
    phoneNumber: '',
    serviceType: '',
    preferredDate: '',
    preferredTime: '',
    additionalInfo: ''
  });
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [treatments, setTreatments] = useState<Treatment[]>([]);
  const [availableSlots, setAvailableSlots] = useState<AvailableTimeSlot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedTreatment, setSelectedTreatment] = useState<Treatment | null>(null);

  useEffect(() => {
    loadTreatments();
  }, []);

  useEffect(() => {
    if (formData.serviceType && formData.preferredDate) {
      loadAvailableSlots();
    } else {
      setAvailableSlots([]);
    }
  }, [formData.serviceType, formData.preferredDate]);

  const loadTreatments = async () => {
    const data = await getTreatments();
    setTreatments(data);
  };

  const loadAvailableSlots = async () => {
    if (!formData.serviceType || !formData.preferredDate) return;

    setLoadingSlots(true);
    const slots = await getAvailableTimeSlots(formData.preferredDate, formData.serviceType);
    setAvailableSlots(slots);
    setLoadingSlots(false);
  };

  const handleTreatmentChange = (treatmentId: string) => {
    const treatment = treatments.find(t => t.id === treatmentId);
    setSelectedTreatment(treatment || null);
    setFormData({ ...formData, serviceType: treatmentId, preferredTime: '' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    setErrorMessage('');

    if (!isSupabaseConfigured || !supabase) {
      setStatus('error');
      setErrorMessage(t('contact.offline') + ' 635 80 32 53.');
      return;
    }

    try {
      const { error } = await supabase
        .from('appointment_requests')
        .insert([
          {
            full_name: formData.fullName,
            patient_name: formData.fullName,
            email: formData.email,
            patient_email: formData.email,
            existing_patient: formData.existingPatient,
            date_of_birth: formData.dateOfBirth,
            id_type: formData.idType,
            id_number: formData.idNumber,
            phone_number: formData.phoneNumber,
            patient_phone: formData.phoneNumber,
            service_type: selectedTreatment?.name || formData.serviceType,
            preferred_date: formData.preferredDate,
            appointment_date: formData.preferredDate,
            preferred_time: formData.preferredTime,
            appointment_time: formData.preferredTime,
            additional_info: formData.additionalInfo,
            notes: formData.additionalInfo,
            duration_minutes: selectedTreatment?.duration_minutes || 30
          }
        ]);

      if (error) throw error;

      setStatus('success');
      setFormData({
        fullName: '',
        email: '',
        existingPatient: '',
        dateOfBirth: '',
        idType: 'NIE',
        idNumber: '',
        phoneNumber: '',
        serviceType: '',
        preferredDate: '',
        preferredTime: '',
        additionalInfo: ''
      });

      setTimeout(() => {
        setStatus('idle');
      }, 5000);
    } catch (error) {
      setStatus('error');
      setErrorMessage(t('contact.error'));
      console.error('Error submitting form:', error);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <section id="contact" className="py-20 bg-gradient-to-br from-cyan-50 to-blue-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            {t('contact.title')}
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            {t('contact.subtitle')}
          </p>
        </div>

        {!isSupabaseConfigured && (
          <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-yellow-800 text-center">
              {t('contact.offline')}{' '}
              <a href="https://wa.me/34635803253" className="font-semibold underline hover:text-yellow-900">
                635 80 32 53
              </a>
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-xl p-6 md:p-10">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="fullName" className="flex items-center text-sm font-medium text-navy-700 mb-2">
                <User className="w-4 h-4 mr-1.5 text-navy-600" />
                {t('contact.fullname')}
              </label>
              <input
                type="text"
                id="fullName"
                name="fullName"
                required
                value={formData.fullName}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-cyan-50 border-0 rounded-lg focus:ring-2 focus:ring-navy-500 focus:bg-white transition-all"
                placeholder={t('contact.fullname.placeholder')}
              />
            </div>

            <div>
              <label htmlFor="email" className="flex items-center text-sm font-medium text-navy-700 mb-2">
                <Mail className="w-4 h-4 mr-1.5 text-navy-600" />
                {t('contact.email')}
              </label>
              <input
                type="email"
                id="email"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-cyan-50 border-0 rounded-lg focus:ring-2 focus:ring-navy-500 focus:bg-white transition-all"
                placeholder={t('contact.email.placeholder')}
              />
            </div>

            <div>
              <label htmlFor="existingPatient" className="flex items-center text-sm font-medium text-navy-700 mb-2">
                {t('contact.existing')}
              </label>
              <select
                id="existingPatient"
                name="existingPatient"
                required
                value={formData.existingPatient}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-cyan-50 border-0 rounded-lg focus:ring-2 focus:ring-navy-500 focus:bg-white transition-all"
              >
                <option value="">{t('contact.select')}</option>
                <option value="yes">{t('contact.yes')}</option>
                <option value="no">{t('contact.no')}</option>
              </select>
            </div>

            <div>
              <label htmlFor="dateOfBirth" className="flex items-center text-sm font-medium text-navy-700 mb-2">
                <Calendar className="w-4 h-4 mr-1.5 text-navy-600" />
                {t('contact.dob')}
              </label>
              <input
                type="date"
                id="dateOfBirth"
                name="dateOfBirth"
                required
                value={formData.dateOfBirth}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-cyan-50 border-0 rounded-lg focus:ring-2 focus:ring-navy-500 focus:bg-white transition-all"
              />
            </div>

            <div>
              <label htmlFor="idType" className="flex items-center text-sm font-medium text-navy-700 mb-2">
                <CreditCard className="w-4 h-4 mr-1.5 text-navy-600" />
                {t('contact.idtype')}
              </label>
              <select
                id="idType"
                name="idType"
                required
                value={formData.idType}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-cyan-50 border-0 rounded-lg focus:ring-2 focus:ring-navy-500 focus:bg-white transition-all"
              >
                <option value="NIE">NIE</option>
                <option value="DNI">DNI</option>
                <option value="Passport">Passport</option>
              </select>
            </div>

            <div>
              <label htmlFor="idNumber" className="flex items-center text-sm font-medium text-navy-700 mb-2">
                <CreditCard className="w-4 h-4 mr-1.5 text-navy-600" />
                {t('contact.idnumber')}
              </label>
              <input
                type="text"
                id="idNumber"
                name="idNumber"
                required
                value={formData.idNumber}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-cyan-50 border-0 rounded-lg focus:ring-2 focus:ring-navy-500 focus:bg-white transition-all"
                placeholder={t('contact.idnumber.placeholder')}
              />
            </div>

            <div>
              <label htmlFor="phoneNumber" className="flex items-center text-sm font-medium text-navy-700 mb-2">
                <Phone className="w-4 h-4 mr-1.5 text-navy-600" />
                {t('contact.phone')}
              </label>
              <div className="flex">
                <div className="flex items-center px-3 bg-cyan-50 rounded-l-lg border-r border-cyan-200">
                  <span className="text-2xl mr-2">🇪🇸</span>
                  <span className="text-sm font-medium text-navy-700">+34</span>
                </div>
                <input
                  type="tel"
                  id="phoneNumber"
                  name="phoneNumber"
                  required
                  value={formData.phoneNumber}
                  onChange={handleChange}
                  className="flex-1 px-4 py-3 bg-cyan-50 border-0 rounded-r-lg focus:ring-2 focus:ring-navy-500 focus:bg-white transition-all"
                  placeholder={t('contact.phone.placeholder')}
                />
              </div>
            </div>

            <div>
              <label htmlFor="serviceType" className="flex items-center text-sm font-medium text-navy-700 mb-2">
                {t('contact.service')}
              </label>
              <select
                id="serviceType"
                name="serviceType"
                required
                value={formData.serviceType}
                onChange={(e) => handleTreatmentChange(e.target.value)}
                className="w-full px-4 py-3 bg-cyan-50 border-0 rounded-lg focus:ring-2 focus:ring-navy-500 focus:bg-white transition-all"
              >
                <option value="">{t('contact.service.select')}</option>
                {treatments.map((treatment) => (
                  <option key={treatment.id} value={treatment.id}>
                    {treatment.name} ({treatment.duration_minutes} min)
                  </option>
                ))}
              </select>
              {selectedTreatment && (
                <p className="text-xs text-navy-600 mt-1">
                  {t('contact.duration')} {selectedTreatment.duration_minutes} minutes
                  {selectedTreatment.buffer_minutes > 0 && ` (+ ${selectedTreatment.buffer_minutes} ${t('contact.buffer')})`}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="preferredDate" className="flex items-center text-sm font-medium text-navy-700 mb-2">
                <Calendar className="w-4 h-4 mr-1.5 text-navy-600" />
                {t('contact.date')}
              </label>
              <input
                type="date"
                id="preferredDate"
                name="preferredDate"
                required
                value={formData.preferredDate}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-cyan-50 border-0 rounded-lg focus:ring-2 focus:ring-navy-500 focus:bg-white transition-all"
              />
            </div>

            <div>
              <label htmlFor="preferredTime" className="flex items-center text-sm font-medium text-navy-700 mb-2">
                <Clock className="w-4 h-4 mr-1.5 text-navy-600" />
                {t('contact.time')}
              </label>
              {loadingSlots ? (
                <div className="w-full px-4 py-3 bg-cyan-50 border-0 rounded-lg text-navy-600">
                  {t('contact.time.loading')}
                </div>
              ) : (
                <select
                  id="preferredTime"
                  name="preferredTime"
                  required
                  value={formData.preferredTime}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-cyan-50 border-0 rounded-lg focus:ring-2 focus:ring-navy-500 focus:bg-white transition-all"
                  disabled={!formData.serviceType || !formData.preferredDate}
                >
                  <option value="">
                    {!formData.serviceType || !formData.preferredDate
                      ? t('contact.time.first')
                      : t('contact.time.select')}
                  </option>
                  {availableSlots.map((slot) => (
                    <option
                      key={slot.time}
                      value={slot.time}
                      disabled={!slot.available}
                    >
                      {slot.time} {!slot.available && `(${t('contact.time.unavailable')})`}
                    </option>
                  ))}
                </select>
              )}
              {availableSlots.length === 0 && formData.serviceType && formData.preferredDate && !loadingSlots && (
                <p className="text-xs text-red-600 mt-1">
                  {t('contact.time.none')}
                </p>
              )}
            </div>
          </div>

          <div className="mt-6">
            <label htmlFor="additionalInfo" className="flex items-center text-sm font-medium text-navy-700 mb-2">
              <MessageSquare className="w-4 h-4 mr-1.5 text-navy-600" />
              {t('contact.notes')}
            </label>
            <textarea
              id="additionalInfo"
              name="additionalInfo"
              value={formData.additionalInfo}
              onChange={handleChange}
              rows={4}
              className="w-full px-4 py-3 bg-cyan-50 border-0 rounded-lg focus:ring-2 focus:ring-navy-500 focus:bg-white transition-all resize-none"
              placeholder={t('contact.notes.placeholder')}
            />
          </div>

          <p className="text-sm text-red-500 mt-4">
            {t('contact.weekend.note')}
          </p>

          {status === 'success' && (
            <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-green-800 font-medium">{t('contact.success')}</p>
            </div>
          )}

          {status === 'error' && (
            <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-800">{errorMessage}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={status === 'loading'}
            className="w-full mt-6 bg-navy-700 text-white py-4 rounded-lg font-semibold hover:bg-navy-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {status === 'loading' ? (
              <span className="flex items-center justify-center">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                {t('contact.submitting')}
              </span>
            ) : (
              t('contact.submit')
            )}
          </button>
        </form>
      </div>
    </section>
  );
}
