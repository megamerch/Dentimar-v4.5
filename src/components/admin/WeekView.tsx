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
}

interface WeekViewProps {
  onAppointmentClick: (appointment: Appointment) => void;
  currentDate: Date;
  onDateChange: (date: Date) => void;
}

export default function WeekView({ onAppointmentClick, currentDate, onDateChange }: WeekViewProps) {
  const [appointments, setAppointments] = useState<Appointment[]>([]);

  useEffect(() => {
    loadAppointments();
  }, [currentDate]);

  const loadAppointments = async () => {
    try {
      const startOfWeek = getStartOfWeek(currentDate);
      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(endOfWeek.getDate() + 6);

      const { data, error } = await supabase
        .from('appointment_requests')
        .select('*')
        .gte('appointment_date', startOfWeek.toISOString().split('T')[0])
        .lte('appointment_date', endOfWeek.toISOString().split('T')[0])
        .order('appointment_time');

      if (error) throw error;
      setAppointments(data || []);
    } catch (error) {
      console.error('Error loading appointments:', error);
    }
  };

  const getStartOfWeek = (date: Date) => {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day;
    return new Date(d.setDate(diff));
  };

  const getWeekDays = () => {
    const start = getStartOfWeek(currentDate);
    const days = [];
    for (let i = 0; i < 7; i++) {
      const day = new Date(start);
      day.setDate(start.getDate() + i);
      days.push(day);
    }
    return days;
  };

  const getAppointmentsForDay = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    return appointments.filter(apt => apt.appointment_date === dateStr);
  };

  const previousWeek = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() - 7);
    onDateChange(newDate);
  };

  const nextWeek = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() + 7);
    onDateChange(newDate);
  };

  const hours = Array.from({ length: 13 }, (_, i) => i + 8);
  const weekDays = getWeekDays();

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="p-6 border-b border-gray-200 flex items-center justify-between">
        <h3 className="text-xl font-semibold text-gray-900">
          Week of {weekDays[0].toLocaleDateString()} - {weekDays[6].toLocaleDateString()}
        </h3>
        <div className="flex gap-2">
          <button
            onClick={previousWeek}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={nextWeek}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
      <div className="overflow-x-auto">
        <div className="min-w-[800px] p-6">
          <div className="grid grid-cols-8 gap-2">
            <div className="text-sm font-semibold text-gray-700">Time</div>
            {weekDays.map(day => (
              <div key={day.toISOString()} className="text-center">
                <div className="font-semibold text-gray-700">{day.toLocaleDateString('en-US', { weekday: 'short' })}</div>
                <div className="text-sm text-gray-500">{day.getDate()}</div>
              </div>
            ))}
          </div>
          <div className="mt-4 space-y-2">
            {hours.map(hour => (
              <div key={hour} className="grid grid-cols-8 gap-2">
                <div className="text-sm text-gray-600 py-2">{hour}:00</div>
                {weekDays.map(day => {
                  const dayAppointments = getAppointmentsForDay(day).filter(apt => {
                    const aptHour = parseInt(apt.appointment_time.split(':')[0]);
                    return aptHour === hour;
                  });
                  return (
                    <div key={day.toISOString()} className="border border-gray-200 rounded min-h-[60px] p-1">
                      {dayAppointments.map(apt => (
                        <button
                          key={apt.id}
                          onClick={() => onAppointmentClick(apt)}
                          className={`w-full text-left p-2 rounded text-xs mb-1 ${
                            apt.status === 'confirmed' ? 'bg-green-100 text-green-800 hover:bg-green-200' :
                            apt.status === 'pending' ? 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200' :
                            'bg-red-100 text-red-800 hover:bg-red-200'
                          }`}
                        >
                          <div className="font-semibold truncate">{apt.patient_name}</div>
                          <div className="truncate">{apt.service_type}</div>
                        </button>
                      ))}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
