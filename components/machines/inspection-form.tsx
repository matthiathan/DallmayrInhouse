'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { machineInspectionSchema } from '@/lib/validations/machine';
import { Machine } from '@/types/machine';
import { useMachineInspectionMutations } from '@/hooks/use-machines';
import { z } from 'zod';
import { CheckCircle2, XCircle, AlertTriangle, Camera } from 'lucide-react';

type InspectionFormValues = z.infer<typeof machineInspectionSchema>;

interface InspectionFormProps {
  machine: Machine;
  onSuccess: () => void;
  onCancel: () => void;
}

export function InspectionForm({ machine, onSuccess, onCancel }: InspectionFormProps) {
  const { recordInspection } = useMachineInspectionMutations();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Interactive checklist items
  const [chkElectrical, setChkElectrical] = useState(true);
  const [chkWater, setChkWater] = useState(true);
  const [chkBoiler, setChkBoiler] = useState(true);
  const [chkGrinder, setChkGrinder] = useState(true);
  const [chkClean, setChkClean] = useState(true);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
    setValue,
  } = useForm<InspectionFormValues>({
    resolver: zodResolver(machineInspectionSchema),
    defaultValues: {
      inspection_type: 'service',
      result: 'pass',
      checklist_data: '',
      notes: '',
      photo_url_1: '',
      photo_url_2: '',
    },
  });

  const watchResult = watch('result');

  const onSubmit = async (data: InspectionFormValues) => {
    setErrorMsg(null);
    try {
      const compiledChecklist = JSON.stringify({
        electrical_safety: chkElectrical,
        water_pressure_check: chkWater,
        boiler_pressure_stability: chkBoiler,
        grinder_calibration: chkGrinder,
        cleaning_system_test: chkClean,
        custom_notes: data.checklist_data || '',
      });

      await recordInspection.mutateAsync({
        machineId: machine.id,
        inspectionData: {
          ...data,
          checklist_data: compiledChecklist,
        },
      });
      onSuccess();
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Failed to record inspection.');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {errorMsg && (
        <div className="rounded bg-red-100 p-3 text-sm text-red-800 border border-red-200">
          {errorMsg}
        </div>
      )}

      <div className="rounded bg-gray-50 p-3 text-xs text-gray-700 border border-gray-200 flex justify-between items-center">
        <div>
          <span className="font-bold">Inspecting Asset:</span> {machine.asset_number} — {machine.name}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-gray-700">Inspection Workflow Type *</label>
          <select
            {...register('inspection_type')}
            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none font-medium"
          >
            <option value="receiving">Receiving Inspection (New/Returned)</option>
            <option value="pre_installation">Pre-installation QA Check</option>
            <option value="installation">Installation Acceptance Check</option>
            <option value="service">Routine Service / Maintenance Check</option>
            <option value="collection">Collection / Removal Inspection</option>
            <option value="refurbishment">Refurbishment Completion Check</option>
            <option value="decommission">Decommissioning Assessment</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Inspection Result / Outcome *</label>
          <div className="mt-1 grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setValue('result', 'pass')}
              className={`flex items-center justify-center gap-1 rounded border p-2 text-xs font-bold transition ${
                watchResult === 'pass'
                  ? 'border-green-600 bg-green-50 text-green-800'
                  : 'border-gray-300 bg-white text-gray-600 hover:bg-gray-50'
              }`}
            >
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              PASS
            </button>
            <button
              type="button"
              onClick={() => setValue('result', 'conditional')}
              className={`flex items-center justify-center gap-1 rounded border p-2 text-xs font-bold transition ${
                watchResult === 'conditional'
                  ? 'border-amber-500 bg-amber-50 text-amber-800'
                  : 'border-gray-300 bg-white text-gray-600 hover:bg-gray-50'
              }`}
            >
              <AlertTriangle className="h-4 w-4 text-amber-500" />
              CONDITIONAL
            </button>
            <button
              type="button"
              onClick={() => setValue('result', 'fail')}
              className={`flex items-center justify-center gap-1 rounded border p-2 text-xs font-bold transition ${
                watchResult === 'fail'
                  ? 'border-red-600 bg-red-50 text-red-800'
                  : 'border-gray-300 bg-white text-gray-600 hover:bg-gray-50'
              }`}
            >
              <XCircle className="h-4 w-4 text-red-600" />
              FAIL
            </button>
          </div>
        </div>
      </div>

      {/* Standard Checklist */}
      <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
        <div className="text-xs font-bold text-gray-700 uppercase mb-3">Standard Engineering Checklist</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={chkElectrical}
              onChange={(e) => setChkElectrical(e.target.checked)}
              className="h-4 w-4 rounded border-gray-300 text-yellow-600 focus:ring-yellow-500"
            />
            <span className={chkElectrical ? 'text-gray-900 font-medium' : 'text-gray-500 line-through'}>
              Electrical Safety & Earth Check
            </span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={chkWater}
              onChange={(e) => setChkWater(e.target.checked)}
              className="h-4 w-4 rounded border-gray-300 text-yellow-600 focus:ring-yellow-500"
            />
            <span className={chkWater ? 'text-gray-900 font-medium' : 'text-gray-500 line-through'}>
              Water Pressure & Leakage Check
            </span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={chkBoiler}
              onChange={(e) => setChkBoiler(e.target.checked)}
              className="h-4 w-4 rounded border-gray-300 text-yellow-600 focus:ring-yellow-500"
            />
            <span className={chkBoiler ? 'text-gray-900 font-medium' : 'text-gray-500 line-through'}>
              Boiler Pressure & Temp Stability
            </span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={chkGrinder}
              onChange={(e) => setChkGrinder(e.target.checked)}
              className="h-4 w-4 rounded border-gray-300 text-yellow-600 focus:ring-yellow-500"
            />
            <span className={chkGrinder ? 'text-gray-900 font-medium' : 'text-gray-500 line-through'}>
              Grinder Calibration & Dose Check
            </span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer sm:col-span-2">
            <input
              type="checkbox"
              checked={chkClean}
              onChange={(e) => setChkClean(e.target.checked)}
              className="h-4 w-4 rounded border-gray-300 text-yellow-600 focus:ring-yellow-500"
            />
            <span className={chkClean ? 'text-gray-900 font-medium' : 'text-gray-500 line-through'}>
              Milk Cleaning System & Hygiene Cycle Verification
            </span>
          </label>
        </div>

        <div className="mt-3 pt-3 border-t border-gray-200">
          <label className="block text-xs font-semibold text-gray-600 uppercase">Additional Checklist Notes</label>
          <input
            {...register('checklist_data')}
            type="text"
            className="mt-1 w-full rounded border border-gray-300 p-2 text-xs bg-white focus:border-yellow-600 focus:outline-none"
            placeholder="e.g. Adjusted extraction time by 1.5 seconds, descaled boiler circuit."
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-gray-700 flex items-center gap-1.5">
            <Camera className="h-4 w-4 text-gray-500" /> Photograph Evidence 1 (URL)
          </label>
          <input
            {...register('photo_url_1')}
            type="text"
            className="mt-1 w-full rounded border border-gray-300 p-2 text-xs focus:border-yellow-600 focus:outline-none font-mono"
            placeholder="https://storage.supabase.co/.../photo1.jpg"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 flex items-center gap-1.5">
            <Camera className="h-4 w-4 text-gray-500" /> Photograph Evidence 2 (URL)
          </label>
          <input
            {...register('photo_url_2')}
            type="text"
            className="mt-1 w-full rounded border border-gray-300 p-2 text-xs focus:border-yellow-600 focus:outline-none font-mono"
            placeholder="https://storage.supabase.co/.../photo2.jpg"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">Detailed Inspector Findings & Recommendations</label>
        <textarea
          {...register('notes')}
          rows={3}
          className="mt-1 w-full rounded border border-gray-300 p-2 text-sm focus:border-yellow-600 focus:outline-none"
          placeholder="Enter complete technical assessment..."
        />
      </div>

      <div className="flex justify-end gap-3 border-t pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="rounded border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded bg-yellow-600 px-4 py-2 text-sm font-medium text-white hover:bg-yellow-700 disabled:opacity-50 font-semibold"
        >
          {isSubmitting ? 'Recording...' : 'Save Inspection Report'}
        </button>
      </div>
    </form>
  );
}
