import { useState } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import { uploadImageToImgBB, getErrorMessage } from '../../lib/api';
import { DEFAULT_TUTOR_IMAGE, SUBJECT_OPTIONS, TEACHING_MODE_OPTIONS } from '../../lib/utils';
import { Input, Label, Select } from '../ui/Input';

export function TutorFormFields({ form, setForm, idPrefix = 'tutor' }) {
  const [uploading, setUploading] = useState(false);

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleImgBBFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImageToImgBB(file);
      updateField('photo', url);
      toast.success('Photo uploaded to ImgBB successfully!');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      <div>
        <Label htmlFor={`${idPrefix}-name`}>Tutor Name</Label>
        <Input
          id={`${idPrefix}-name`}
          required
          value={form.tutorName}
          onChange={(e) => updateField('tutorName', e.target.value)}
          placeholder="e.g. Dr. Mahbub Hasan"
        />
      </div>

      <div>
        <Label htmlFor={`${idPrefix}-subject`}>Subject / Category</Label>
        <Select
          id={`${idPrefix}-subject`}
          required
          value={form.subject}
          onChange={(e) => updateField('subject', e.target.value)}
        >
          <option value="" disabled>
            Select a subject
          </option>
          {SUBJECT_OPTIONS.map((subj) => (
            <option key={subj} value={subj}>
              {subj}
            </option>
          ))}
        </Select>
      </div>

      <div className="md:col-span-2">
        <Label htmlFor={`${idPrefix}-photo`}>Photo (ImgBB / PostImage URL or Upload)</Label>
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
          <Input
            id={`${idPrefix}-photo`}
            type="url"
            required
            value={form.photo}
            onChange={(e) => updateField('photo', e.target.value)}
            placeholder="https://i.ibb.co/... or https://postimg.cc/..."
            className="flex-1"
          />
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition shrink-0">
            <Upload className="h-4 w-4 text-brand-600 dark:text-brand-400" />
            {uploading ? 'Uploading...' : 'Upload to ImgBB'}
            <input type="file" accept="image/*" className="hidden" onChange={handleImgBBFileUpload} disabled={uploading} />
          </label>
        </div>
        {form.photo && (
          <div className="mt-2.5 flex items-center gap-3">
            <img
              src={form.photo}
              alt="Tutor preview"
              onError={(e) => {
                e.currentTarget.src = DEFAULT_TUTOR_IMAGE;
              }}
              className="h-12 w-16 rounded-lg object-cover border border-slate-200 dark:border-slate-700"
            />
            <span className="text-xs text-slate-500 dark:text-slate-400">Live photo preview</span>
          </div>
        )}
      </div>

      <div className="md:col-span-2">
        <Label htmlFor={`${idPrefix}-schedule`}>Available Days & Available Time Slot</Label>
        <Input
          id={`${idPrefix}-schedule`}
          required
          value={form.availableSchedule}
          onChange={(e) => updateField('availableSchedule', e.target.value)}
          placeholder="Sun - Thu 5:00 PM - 8:00 PM"
        />
      </div>

      <div>
        <Label htmlFor={`${idPrefix}-fee`}>Hourly Fee ($ USD)</Label>
        <Input
          id={`${idPrefix}-fee`}
          type="number"
          min="0"
          step="0.5"
          required
          value={form.hourlyFee}
          onChange={(e) => updateField('hourlyFee', e.target.value)}
          placeholder="e.g. 30"
        />
      </div>

      <div>
        <Label htmlFor={`${idPrefix}-slot`}>Total Slot</Label>
        <Input
          id={`${idPrefix}-slot`}
          type="number"
          min="0"
          step="1"
          required
          value={form.totalSlot}
          onChange={(e) => updateField('totalSlot', e.target.value)}
          placeholder="e.g. 5"
        />
      </div>

      <div>
        <Label htmlFor={`${idPrefix}-date`}>Session Start Date</Label>
        <DatePicker
          id={`${idPrefix}-date`}
          selected={form.sessionStartDate}
          onChange={(date) => updateField('sessionStartDate', date)}
          dateFormat="yyyy-MM-dd"
          placeholderText="Select session start date"
          required
          className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950/70 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/70"
        />
      </div>

      <div>
        <Label htmlFor={`${idPrefix}-mode`}>Teaching Mode</Label>
        <Select
          id={`${idPrefix}-mode`}
          required
          value={form.teachingMode}
          onChange={(e) => updateField('teachingMode', e.target.value)}
        >
          <option value="" disabled>
            Select teaching mode
          </option>
          {TEACHING_MODE_OPTIONS.map((mode) => (
            <option key={mode} value={mode}>
              {mode}
            </option>
          ))}
        </Select>
      </div>

      <div>
        <Label htmlFor={`${idPrefix}-institution`}>Institution & Experience</Label>
        <Input
          id={`${idPrefix}-institution`}
          required
          value={form.institutionExperience}
          onChange={(e) => updateField('institutionExperience', e.target.value)}
          placeholder="e.g. BUET • 4 Years Teaching Experience"
        />
      </div>

      <div>
        <Label htmlFor={`${idPrefix}-location`}>Location (Area / City)</Label>
        <Input
          id={`${idPrefix}-location`}
          required
          value={form.location}
          onChange={(e) => updateField('location', e.target.value)}
          placeholder="e.g. Dhanmondi, Dhaka"
        />
      </div>
    </div>
  );
}
