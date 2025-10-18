import { X } from 'lucide-react';

interface Appointment {
  id: string;
  patient_name: string;
  patient_email: string;
  patient_phone: string;
  appointment_date: string;
  appointment_time: string;
  service_type: string;
  duration_minutes: number;
  status: string;
  notes: string;
}

interface AppointmentModalProps {
  appointment: Appointment | null;
  onClose: () => void;
  onStatusUpdate: (id: string, status: string, sendWhatsApp?: boolean) => void;
  onDelete: (id: string) => void;
}

export default function AppointmentModal({
  appointment,
  onClose,
  onStatusUpdate,
  onDelete
}: AppointmentModalProps) {
  if (!appointment) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-white">
          <h3 className="text-xl font-semibold text-gray-900">Appointment Details</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Patient Name</label>
            <p className="text-gray-900">{appointment.patient_name}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <p className="text-gray-900">{appointment.patient_email}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
              <p className="text-gray-900">{appointment.patient_phone}</p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
              <p className="text-gray-900">{new Date(appointment.appointment_date).toLocaleDateString()}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Time</label>
              <p className="text-gray-900">{appointment.appointment_time}</p>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Service Type</label>
            <p className="text-gray-900">{appointment.service_type}</p>
          </div>
          {appointment.notes && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
              <p className="text-gray-900 bg-gray-50 p-3 rounded-lg">{appointment.notes}</p>
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
            <div className="flex gap-2 flex-wrap">
              <button
                onClick={() => onStatusUpdate(appointment.id, 'pending')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  appointment.status === 'pending'
                    ? 'bg-yellow-600 text-white'
                    : 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200'
                }`}
              >
                Pending
              </button>
              <button
                onClick={() => onStatusUpdate(appointment.id, 'confirmed')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  appointment.status === 'confirmed'
                    ? 'bg-green-600 text-white'
                    : 'bg-green-100 text-green-800 hover:bg-green-200'
                }`}
              >
                Confirmed
              </button>
              <button
                onClick={() => onStatusUpdate(appointment.id, 'cancelled')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  appointment.status === 'cancelled'
                    ? 'bg-red-600 text-white'
                    : 'bg-red-100 text-red-800 hover:bg-red-200'
                }`}
              >
                Cancelled
              </button>
            </div>
          </div>
          <div className="flex gap-2 pt-4 border-t border-gray-200">
            <button
              onClick={() => {
                if (confirm('Are you sure you want to delete this appointment?')) {
                  onDelete(appointment.id);
                  onClose();
                }
              }}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              Delete
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
