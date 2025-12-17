import React, { useState, useEffect, useCallback } from 'react';
import { Search, User, Phone, FileText, Save, RefreshCw, X, Ruler } from 'lucide-react';
import {
  searchCustomerMeasurements,
  createCustomerMeasurement,
  updateCustomerMeasurement,
  getEmptyShirtMeasurements,
  getEmptyPantMeasurements,
} from '../services/customerMeasurementService';
import { CustomerMeasurement, ShirtMeasurements, PantMeasurements } from '../types';

type ShirtMeasurementsForm = {
  [K in keyof ShirtMeasurements]: string;
};

type PantMeasurementsForm = {
  [K in keyof PantMeasurements]: string;
};

const getEmptyShirtForm = (): ShirtMeasurementsForm => ({
  length: '',
  shoulder: '',
  sleeve_full: '',
  sleeve_half: '',
  sleeve_short: '',
  chest: '',
  waist: '',
  seat: '',
  collar: '',
  cuff: '',
});

const getEmptyPantForm = (): PantMeasurementsForm => ({
  length: '',
  round: '',
  waist: '',
  seat: '',
  thighs: '',
  knee: '',
  bottom: '',
});

const measurementsToForm = (m: ShirtMeasurements): ShirtMeasurementsForm => ({
  length: m.length?.toString() ?? '',
  shoulder: m.shoulder?.toString() ?? '',
  sleeve_full: m.sleeve_full?.toString() ?? '',
  sleeve_half: m.sleeve_half?.toString() ?? '',
  sleeve_short: m.sleeve_short?.toString() ?? '',
  chest: m.chest?.toString() ?? '',
  waist: m.waist?.toString() ?? '',
  seat: m.seat?.toString() ?? '',
  collar: m.collar?.toString() ?? '',
  cuff: m.cuff?.toString() ?? '',
});

const pantMeasurementsToForm = (m: PantMeasurements): PantMeasurementsForm => ({
  length: m.length?.toString() ?? '',
  round: m.round?.toString() ?? '',
  waist: m.waist?.toString() ?? '',
  seat: m.seat?.toString() ?? '',
  thighs: m.thighs?.toString() ?? '',
  knee: m.knee?.toString() ?? '',
  bottom: m.bottom?.toString() ?? '',
});

const formToShirtMeasurements = (f: ShirtMeasurementsForm): ShirtMeasurements => ({
  length: f.length === '' ? null : parseFloat(f.length),
  shoulder: f.shoulder === '' ? null : parseFloat(f.shoulder),
  sleeve_full: f.sleeve_full === '' ? null : parseFloat(f.sleeve_full),
  sleeve_half: f.sleeve_half === '' ? null : parseFloat(f.sleeve_half),
  sleeve_short: f.sleeve_short === '' ? null : parseFloat(f.sleeve_short),
  chest: f.chest === '' ? null : parseFloat(f.chest),
  waist: f.waist === '' ? null : parseFloat(f.waist),
  seat: f.seat === '' ? null : parseFloat(f.seat),
  collar: f.collar === '' ? null : parseFloat(f.collar),
  cuff: f.cuff === '' ? null : parseFloat(f.cuff),
});

const formToPantMeasurements = (f: PantMeasurementsForm): PantMeasurements => ({
  length: f.length === '' ? null : parseFloat(f.length),
  round: f.round === '' ? null : parseFloat(f.round),
  waist: f.waist === '' ? null : parseFloat(f.waist),
  seat: f.seat === '' ? null : parseFloat(f.seat),
  thighs: f.thighs === '' ? null : parseFloat(f.thighs),
  knee: f.knee === '' ? null : parseFloat(f.knee),
  bottom: f.bottom === '' ? null : parseFloat(f.bottom),
});

const MeasurementInput = ({ 
  label, 
  value, 
  onChange 
}: { 
  label: string; 
  value: string; 
  onChange: (val: string) => void;
}) => (
  <div className="flex flex-col">
    <label className="text-xs font-medium text-brand-600 mb-1">{label}</label>
    <input
      type="text"
      inputMode="decimal"
      value={value}
      onChange={(e) => {
        const val = e.target.value;
        if (val === '' || /^\d*\.?\d*$/.test(val)) {
          onChange(val);
        }
      }}
      placeholder="—"
      className="w-full px-3 py-2 border border-brand-200 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500 text-sm"
    />
  </div>
);

function debounce<T extends (...args: any[]) => any>(func: T, wait: number) {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

export default function CustomerMeasurements() {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<CustomerMeasurement[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerMeasurement | null>(null);
  const [isUpdateMode, setIsUpdateMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [customerName, setCustomerName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [notes, setNotes] = useState('');
  const [shirt, setShirt] = useState<ShirtMeasurementsForm>(getEmptyShirtForm());
  const [pant, setPant] = useState<PantMeasurementsForm>(getEmptyPantForm());

  const performSearch = useCallback(async (query: string) => {
    if (query.length < 2) {
      setSearchResults([]);
      setShowResults(false);
      return;
    }
    setLoading(true);
    const results = await searchCustomerMeasurements(query);
    setSearchResults(results);
    setShowResults(true);
    setLoading(false);
  }, []);

  const debouncedSearch = useCallback(debounce(performSearch, 300), [performSearch]);

  useEffect(() => {
    debouncedSearch(searchQuery);
  }, [searchQuery, debouncedSearch]);

  const handleSelectCustomer = (customer: CustomerMeasurement) => {
    setSelectedCustomer(customer);
    setCustomerName(customer.customer_name);
    setPhoneNumber(customer.phone_number);
    setNotes(customer.notes || '');
    setShirt(customer.shirt ? measurementsToForm(customer.shirt) : getEmptyShirtForm());
    setPant(customer.pant ? pantMeasurementsToForm(customer.pant) : getEmptyPantForm());
    setIsUpdateMode(true);
    setShowResults(false);
    setSearchQuery('');
  };

  const handleClearForm = () => {
    setSelectedCustomer(null);
    setCustomerName('');
    setPhoneNumber('');
    setNotes('');
    setShirt(getEmptyShirtForm());
    setPant(getEmptyPantForm());
    setIsUpdateMode(false);
    setMessage(null);
    setSearchQuery('');
  };

  const handleSave = async () => {
    if (!customerName.trim() || !phoneNumber.trim()) {
      setMessage({ type: 'error', text: 'Customer name and phone number are required.' });
      return;
    }

    setSaving(true);
    setMessage(null);

    const shirtData = formToShirtMeasurements(shirt);
    const pantData = formToPantMeasurements(pant);

    if (isUpdateMode && selectedCustomer) {
      const { data, error } = await updateCustomerMeasurement(
        selectedCustomer.id,
        customerName,
        phoneNumber,
        shirtData,
        pantData,
        notes || null
      );
      if (error) {
        setMessage({ type: 'error', text: error });
      } else {
        setMessage({ type: 'success', text: 'Customer updated successfully!' });
        if (data) setSelectedCustomer(data);
      }
    } else {
      const { data, error } = await createCustomerMeasurement(
        customerName,
        phoneNumber,
        shirtData,
        pantData,
        notes || null
      );
      if (error) {
        setMessage({ type: 'error', text: error });
      } else {
        setMessage({ type: 'success', text: 'Customer saved successfully!' });
        if (data) {
          setSelectedCustomer(data);
          setIsUpdateMode(true);
        }
      }
    }

    setSaving(false);
  };

  const updateShirtField = (field: keyof ShirtMeasurementsForm, value: string) => {
    setShirt(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const updatePantField = (field: keyof PantMeasurementsForm, value: string) => {
    setPant(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-serif font-bold text-brand-900">Customer Measurements</h2>
        <p className="text-brand-600">Add and manage customer measurement details</p>
      </div>

      {message && (
        <div className={`p-4 rounded-lg ${message.type === 'success' ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-800 border border-red-200'}`}>
          {message.text}
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-brand-200 p-6">
        <div className="relative">
          <div className="flex items-center gap-3 mb-2">
            <Search size={18} className="text-brand-500" />
            <label className="text-sm font-medium text-brand-700">Search Customer</label>
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by Customer Name or Phone Number"
            className="w-full px-4 py-3 border border-brand-200 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
          />
          {loading && (
            <div className="absolute right-4 top-12">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-brand-600"></div>
            </div>
          )}
          {showResults && searchResults.length > 0 && (
            <div className="absolute z-10 w-full mt-1 bg-white border border-brand-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
              {searchResults.map((customer) => (
                <button
                  key={customer.id}
                  onClick={() => handleSelectCustomer(customer)}
                  className="w-full px-4 py-3 text-left hover:bg-brand-50 border-b border-brand-100 last:border-b-0"
                >
                  <p className="font-medium text-brand-900">{customer.customer_name}</p>
                  <p className="text-sm text-brand-500">{customer.phone_number}</p>
                </button>
              ))}
            </div>
          )}
          {showResults && searchQuery.length >= 2 && searchResults.length === 0 && !loading && (
            <div className="absolute z-10 w-full mt-1 bg-white border border-brand-200 rounded-lg shadow-lg p-4 text-center text-brand-500">
              No customers found
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-brand-200 p-6">
        <div className="flex items-center gap-3 mb-4">
          <User size={18} className="text-brand-600" />
          <h3 className="text-lg font-semibold text-brand-900">Customer Information</h3>
          {isUpdateMode && (
            <span className="ml-auto px-3 py-1 bg-brand-100 text-brand-700 text-xs font-medium rounded-full">
              Editing Existing
            </span>
          )}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-brand-700 mb-1">
              Customer Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Enter customer name"
              className="w-full px-4 py-2 border border-brand-200 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-brand-700 mb-1">
              Phone Number <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Phone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-400" />
              <input
                type="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="Enter phone number"
                className="w-full pl-10 pr-4 py-2 border border-brand-200 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
              />
            </div>
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-brand-700 mb-1">Notes (Optional)</label>
            <div className="relative">
              <FileText size={16} className="absolute left-3 top-3 text-brand-400" />
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Additional notes about the customer..."
                rows={2}
                className="w-full pl-10 pr-4 py-2 border border-brand-200 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-brand-200 p-6">
          <div className="flex items-center gap-3 mb-4">
            <Ruler size={18} className="text-brand-600" />
            <h3 className="text-lg font-semibold text-brand-900">Shirt Measurements</h3>
            <span className="text-xs text-brand-400">(in inches)</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <MeasurementInput label="Length" value={shirt.length} onChange={(v) => updateShirtField('length', v)} />
            <MeasurementInput label="Shoulder" value={shirt.shoulder} onChange={(v) => updateShirtField('shoulder', v)} />
            <MeasurementInput label="Sleeve Full" value={shirt.sleeve_full} onChange={(v) => updateShirtField('sleeve_full', v)} />
            <MeasurementInput label="Sleeve Half" value={shirt.sleeve_half} onChange={(v) => updateShirtField('sleeve_half', v)} />
            <MeasurementInput label="Sleeve Short" value={shirt.sleeve_short} onChange={(v) => updateShirtField('sleeve_short', v)} />
            <MeasurementInput label="Chest" value={shirt.chest} onChange={(v) => updateShirtField('chest', v)} />
            <MeasurementInput label="Waist" value={shirt.waist} onChange={(v) => updateShirtField('waist', v)} />
            <MeasurementInput label="Seat" value={shirt.seat} onChange={(v) => updateShirtField('seat', v)} />
            <MeasurementInput label="Collar" value={shirt.collar} onChange={(v) => updateShirtField('collar', v)} />
            <MeasurementInput label="Cuff" value={shirt.cuff} onChange={(v) => updateShirtField('cuff', v)} />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-brand-200 p-6">
          <div className="flex items-center gap-3 mb-4">
            <Ruler size={18} className="text-brand-600" />
            <h3 className="text-lg font-semibold text-brand-900">Pant Measurements</h3>
            <span className="text-xs text-brand-400">(in inches)</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <MeasurementInput label="Length" value={pant.length} onChange={(v) => updatePantField('length', v)} />
            <MeasurementInput label="Round" value={pant.round} onChange={(v) => updatePantField('round', v)} />
            <MeasurementInput label="Waist" value={pant.waist} onChange={(v) => updatePantField('waist', v)} />
            <MeasurementInput label="Seat" value={pant.seat} onChange={(v) => updatePantField('seat', v)} />
            <MeasurementInput label="Thighs" value={pant.thighs} onChange={(v) => updatePantField('thighs', v)} />
            <MeasurementInput label="Knee" value={pant.knee} onChange={(v) => updatePantField('knee', v)} />
            <MeasurementInput label="Bottom" value={pant.bottom} onChange={(v) => updatePantField('bottom', v)} />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-4">
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 px-6 py-3 bg-brand-600 text-white font-medium rounded-lg hover:bg-brand-700 transition-colors disabled:opacity-50"
        >
          {saving ? (
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
          ) : (
            <Save size={18} />
          )}
          {isUpdateMode ? 'Update Customer' : 'Save New Customer'}
        </button>
        <button
          onClick={handleClearForm}
          className="flex items-center gap-2 px-6 py-3 bg-brand-100 text-brand-700 font-medium rounded-lg hover:bg-brand-200 transition-colors"
        >
          <RefreshCw size={18} />
          Clear Form
        </button>
      </div>
    </div>
  );
}
