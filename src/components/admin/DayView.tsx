import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface Appointment {
  id: string;
  patient_name: string;
  appointment_date: string;
  appointment_time: string;
  service_type: string;
  duration_minutes: number;
  status: string;
  patient_phone: string;
}

interface DayViewProps {
  onAppointmentClick: (appointment: Appointment) => void;
  currentDate: Date;
  onDateChange: (date: Date) => void;
}

export default function DayView({ onAppointmentClick, currentDate, onDateChange }: DayViewProps) {
  const [appointments, setAppointments] = useState<Appointment[]>([]);

  useEffect(() => {
    loadAppointments();
  }, [currentDate]);

  const loadAppointments = async () => {
    try {
      const dateStr = currentDate.toISOString().split('T')[0];

      const { data, error } = await supabase
        .from('appointment_requests')
        .select('*')
        .eq('appointment_date', dateStr)
        .order('appointment_time');

      if (error) throw error;
      setAppointments(data || []);
    } catch (error) {
      console.error('Error loading appointments:', error);
    }
  };

  const previousDay = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() - 1);
    onDateChange(newDate);
  };

  const nextDay = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() + 1);
    onDateChange(newDate);
  };

  const hours = Array.from({ length: 13 }, (_, i) => i + 8);

  const getAppointmentsForHour = (hour: number) => {
    return appointments.filter(apt => {
      const aptHour = parseInt(apt.appointment_time.split(':')[0]);
      return aptHour === hour;
    });
  };

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="p-6 border-b border-gray-200 flex items-center justify-between">
        <h3 className="text-xl font-semibold text-gray-900">
          {currentDate.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </h3>
        <div className="flex gap-2">
          <button
            onClick={previousDay}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={() => onDateChange(new Date())}
            className="px-4 py-2 hover:bg-gray-100 rounded-lg transition-colors text-sm font-medium"
          >
            Today
          </button>
          <button
            onClick={nextDay}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
      <div className="p-6">
        <div className="space-y-1">
          {hours.map(hour => {
            const hourAppointments = getAppointmentsForHour(hour);
            return (
              <div key={hour} className="flex gap-4">
                <div className="w-20 text-sm text-gray-600 font-medium pt-2">
                  {hour}:00
                </div>
                <div className="flex-1 border-t border-gray-200 min-h-[80px] pt-2">
                  <div className="space-y-2">
                    {hourAppointments.map(apt => (
                      <button
                        key={apt.id}
                        onClick={() => onAppointmentClick(apt)}
                        className={`w-full text-left p-3 rounded-lg ${
                          apt.status === 'confirmed' ? 'bg-green-100 text-green-900 hover:bg-green-200' :
                          apt.status === 'pending' ? 'bg-yellow-100 text-yellow-900 hover:bg-yellow-200' :
                          'bg-red-100 text-red-900 hover:bg-red-200'
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <div className="font-semibold">{apt.appointment_time} - {apt.patient_name}</div>
                            <div className="text-sm mt-1">{apt.service_type}</div>
                            <div className="text-xs mt-1 opacity-75">{apt.duration_minutes || 30} minutes</div>
                          </div>
                          <span className={`text-xs px-2 py-1 rounded-full ${
                            apt.status === 'confirmed' ? 'bg-green-200 text-green-900' :
                            apt.status === 'pending' ? 'bg-yellow-200 text-yellow-900' :
                            'bg-red-200 text-red-900'
                          }`}>
                            {apt.status}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
