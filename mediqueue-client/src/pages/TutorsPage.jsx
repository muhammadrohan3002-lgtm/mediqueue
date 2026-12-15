import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { CalendarRange, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import toast from 'react-hot-toast';
import { apiClient, getErrorMessage } from '../lib/api';
import { SUBJECT_OPTIONS, TEACHING_MODE_OPTIONS, toLocalDateKey } from '../lib/utils';
import { useDynamicTitle } from '../components/common/DynamicTitle';
import { TutorCard } from '../components/tutors/TutorCard';
import { Spinner } from '../components/common/Spinner';
import { Button } from '../components/ui/Button';
import { Input, Label, Select } from '../components/ui/Input';

export function TutorsPage() {
  useDynamicTitle('Browse Tutors');
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [subject, setSubject] = useState(searchParams.get('subject') || 'All');
  const [mode, setMode] = useState('All');
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);

  const [tutors, setTutors] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchTutors = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (subject !== 'All') params.subject = subject;
      if (mode !== 'All') params.mode = mode;
      if (startDate) params.startDate = toLocalDateKey(startDate);
      if (endDate) params.endDate = toLocalDateKey(endDate);

      const { data } = await apiClient.get('/tutors', { params });
      setTutors(Array.isArray(data) ? data : []);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to fetch tutors directory.'));
    } finally {
      setLoading(false);
    }
  }, [search, subject, mode, startDate, endDate]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchTutors();
    }, 220);
    return () => clearTimeout(timer);
  }, [fetchTutors]);

  const handleReset = () => {
    setSearch('');
    setSubject('All');
    setMode('All');
    setStartDate(null);
    setEndDate(null);
    setSearchParams({});
  };

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="mb-8">
        <span className="text-xs font-bold uppercase tracking-widest text-brand-600 dark:text-brand-400">
          Tutor Directory
        </span>
        <h1 className="section-heading mt-2">Explore All Tutors</h1>
        <p className="section-subheading">
          Search tutors by name or filter sessions by registration start and end dates to find your ideal schedule.
        </p>
      </div>

      {/* Search & Date Filter Bar */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm mb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4 items-end">
          {/* Case-insensitive $regex Search */}
          <div className="lg:col-span-4">
            <Label htmlFor="tutor-search">Search Tutor Name</Label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <Input
                id="tutor-search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by tutor name (e.g. Rafiq, Nusrat)..."
                className="pl-10"
              />
            </div>
          </div>

          {/* Start Date ($gte) */}
          <div className="lg:col-span-2">
            <Label>Start Date (From)</Label>
            <div className="relative">
              <DatePicker
                selected={startDate}
                onChange={(date) => setStartDate(date)}
                selectsStart
                startDate={startDate}
                endDate={endDate}
                dateFormat="yyyy-MM-dd"
                placeholderText="Start date"
                isClearable
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950/70 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/70"
              />
            </div>
          </div>

          {/* End Date ($lte) */}
          <div className="lg:col-span-2">
            <Label>End Date (To)</Label>
            <div className="relative">
              <DatePicker
                selected={endDate}
                onChange={(date) => setEndDate(date)}
                selectsEnd
                startDate={startDate}
                endDate={endDate}
                minDate={startDate}
                dateFormat="yyyy-MM-dd"
                placeholderText="End date"
                isClearable
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950/70 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/70"
              />
            </div>
          </div>

          {/* Subject Filter */}
          <div className="lg:col-span-2">
            <Label htmlFor="filter-subject">Subject</Label>
            <Select id="filter-subject" value={subject} onChange={(e) => setSubject(e.target.value)}>
              <option value="All">All Subjects</option>
              {SUBJECT_OPTIONS.map((subj) => (
                <option key={subj} value={subj}>
                  {subj}
                </option>
              ))}
            </Select>
          </div>

          {/* Mode + Reset */}
          <div className="lg:col-span-2 flex gap-2">
            <div className="flex-1">
              <Label htmlFor="filter-mode">Mode</Label>
              <Select id="filter-mode" value={mode} onChange={(e) => setMode(e.target.value)}>
                <option value="All">All</option>
                {TEACHING_MODE_OPTIONS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </Select>
            </div>
            <div className="self-end">
              <Button variant="outline" size="icon" onClick={handleReset} title="Reset filters" aria-label="Reset filters">
                <RotateCcw className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <SlidersHorizontal className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400" />
            Showing <strong className="text-slate-900 dark:text-slate-200">{tutors.length}</strong> matching tutor
            {tutors.length === 1 ? '' : 's'}
          </span>
          {(startDate || endDate) && (
            <span className="inline-flex items-center gap-1.5 text-brand-600 dark:text-brand-400">
              <CalendarRange className="h-3.5 w-3.5" />
              Date filter active ({startDate ? toLocalDateKey(startDate) : 'Any'} to{' '}
              {endDate ? toLocalDateKey(endDate) : 'Any'})
            </span>
          )}
        </div>
      </div>

      {/* 3-Column Equal Height Grid */}
      {loading ? (
        <Spinner label="Loading tutors directory..." />
      ) : tutors.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-12 text-center">
          <p className="font-display text-lg font-bold text-slate-900 dark:text-white">No Matching Tutors Found</p>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Try adjusting your search keywords or clearing the session date filter.
          </p>
          <Button variant="outline" onClick={handleReset} className="mt-5">
            Reset All Filters
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tutors.map((tutor) => (
            <TutorCard key={tutor._id} tutor={tutor} />
          ))}
        </div>
      )}
    </section>
  );
}
