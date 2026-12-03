'use client'

import React, { useState } from 'react';
import { useCRM } from '../../context/CRMContext';
import {
  X,
  UserPlus,
  CheckCircle,
  Building,
  GraduationCap,
  Sparkles,
} from 'lucide-react';
import { StudentIdBadge } from '../common/StudentIdBadge';
import { DateOfBirthPicker } from '../common/DateOfBirthPicker';

export const PartnerLeadSubmissionModal: React.FC = () => {
  const {
    leads,
    isSubmitLeadModalOpen,
    setIsSubmitLeadModalOpen,
    submitB2BLead,
    submitWebsiteLead,
    currentUser,
    universities,
    courses,
    setSelectedLeadId,
    centers,
    currentCenter,
  } = useCRM();

  const isPartner = currentUser.role === 'B2B_PARTNER';
  const [selectedCenterCode, setSelectedCenterCode] = useState(currentCenter.code);

  const [studentName, setStudentName] = useState('');
  const [dob, setDob] = useState('2001-07-15');
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [state, setState] = useState('Bihar');
  const [district, setDistrict] = useState('Patna');
  const [preferredUniversity, setPreferredUniversity] = useState(
    universities[0]?.name || 'Amity University Online'
  );
  const [interestedCourse, setInterestedCourse] = useState(
    courses[0]?.title || 'Online MBA (Dual Specialization)'
  );
  const [qualification, setQualification] = useState('Graduation');
  const [passingYear, setPassingYear] = useState('2023');
  const [remarks, setRemarks] = useState('');

  const [submittedLeadId, setSubmittedLeadId] = useState<string | null>(null);

  if (!isSubmitLeadModalOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim() || !phone.trim() || !email.trim()) {
      alert('Please fill in Student Name, Phone, and Email.');
      return;
    }
    if (isPartner && !currentUser.partnerId) {
      alert('Your B2B account is not linked to a partner profile. Ask admin to set partnerId, then try again.');
      return;
    }

    try {
      let newLeadId = '';
      if (isPartner) {
        newLeadId = submitB2BLead({
          studentName,
          dob,
          phone,
          whatsapp: whatsapp || phone,
          email,
          state,
          district,
          city: district,
          preferredUniversity,
          interestedCourse,
          qualification,
          passingYear,
          notes: remarks ? [remarks] : undefined,
        });
      } else {
        newLeadId = submitWebsiteLead({
          studentName,
          phone,
          whatsapp: whatsapp || phone,
          email,
          state,
          district,
          city: district,
          preferredUniversity,
          interestedCourse,
          qualification,
          passingYear,
          source: 'Manual',
          centerCode: selectedCenterCode,
          notes: remarks ? [remarks] : undefined,
        });
      }
      setSubmittedLeadId(newLeadId);
    } catch (err: any) {
      console.error('[submit-lead]', err);
      alert(err?.message || 'Could not submit lead. Please try again.');
    }
  };

  const handleClose = () => {
    setIsSubmitLeadModalOpen(false);
    setSubmittedLeadId(null);
    setStudentName('');
    setPhone('');
    setEmail('');
    setRemarks('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-zinc-50 dark:bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 w-full max-w-xl rounded-xl shadow-2xl overflow-hidden text-zinc-900 dark:text-zinc-50 flex flex-col">
        {/* Header */}
        <div className="p-5 bg-zinc-50 dark:bg-black border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[var(--vm-surface)] flex items-center justify-center text-white font-bold">
              <UserPlus className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-50">
                {isPartner ? 'Submit Student Lead (B2B Partner)' : 'Add New Student Lead'}
              </h2>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                {isPartner
                  ? `Authenticated as ${currentUser.partnerBusinessName} (${currentUser.partnerId})`
                  : 'Central Lead Management System'}
              </p>
            </div>
          </div>

          <button
            onClick={handleClose}
            className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        {submittedLeadId ? (
          <div className="p-8 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 mx-auto flex items-center justify-center border border-zinc-200 dark:border-zinc-800">
              <CheckCircle className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">Student Lead Submitted Successfully!</h3>
            <div className="p-4 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 inline-block text-left text-xs space-y-2 font-mono">
              <div className="flex items-center gap-2">
                <span className="text-zinc-500 dark:text-zinc-400">Student ID:</span>
                <StudentIdBadge
                  studentId={leads.find((l) => l.id === submittedLeadId)?.studentId || submittedLeadId}
                  size="sm"
                  showBreakdown={true}
                />
              </div>
              {currentUser.partnerId ? (
                <div className="flex items-center gap-2">
                  <span className="text-zinc-500 dark:text-zinc-400">Channel / Partner:</span>
                  <strong className="text-zinc-700 dark:text-zinc-200 font-bold">{currentUser.partnerId} (Channel P)</strong>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-zinc-500 dark:text-zinc-400">Channel / Center:</span>
                  <strong className="text-zinc-600 dark:text-zinc-300 font-bold">{selectedCenterCode} (Channel C)</strong>
                </div>
              )}
              <div>Status: <span className="text-zinc-700 dark:text-zinc-200">NEW</span></div>
              <div>Assigned Desk: <span className="text-zinc-700 dark:text-zinc-200">Vidya Marg Senior Counsellor</span></div>
              <div>
                Auto-Response: <span className="text-zinc-700 dark:text-zinc-200">WhatsApp & Prospectus Dispatched</span>
              </div>
            </div>

            <div className="flex items-center justify-center gap-3 pt-3">
              <button
                onClick={() => {
                  setSelectedLeadId(submittedLeadId);
                  handleClose();
                }}
                className="px-4 py-2.5 bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 font-semibold text-xs rounded-xl"
              >
                View 360° Profile
              </button>
              <button
                onClick={() => {
                  setSubmittedLeadId(null);
                  setStudentName('');
                  setPhone('');
                  setEmail('');
                }}
                className="px-4 py-2.5 bg-zinc-900 hover:bg-zinc-700 text-white font-bold text-xs rounded-xl"
              >
                Submit Another Lead
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto max-h-[75vh]">
            {/* Standard ID Format Guidance Banner */}
            <div className="p-3 rounded-lg bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold text-zinc-700 dark:text-zinc-200 bg-zinc-100 dark:bg-zinc-900 px-2 py-0.5 rounded border border-zinc-200 dark:border-zinc-800">
                  STANDARD ID
                </span>
                <span className="text-zinc-700 dark:text-zinc-200 font-mono text-[11px]">
                  VM - [Code] - [{isPartner ? 'P' : 'C'}] - 26 - [XXXX]
                </span>
              </div>
              <span className="text-[10px] text-zinc-500 dark:text-zinc-400">
                {isPartner ? `Channel P (Partner: ${currentUser.partnerId || '01'})` : `Channel C (Center Branch)`}
              </span>
            </div>

            {!isPartner && (
              <div className="bg-zinc-50 dark:bg-black/80 p-3 rounded-lg border border-zinc-200 dark:border-zinc-800 space-y-1">
                <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-200 flex items-center justify-between">
                  <span>Admitting Center / Branch *</span>
                  <span className="text-[10px] text-zinc-600 dark:text-zinc-300 font-mono">Format: VM-{selectedCenterCode}-26-XXXX</span>
                </label>
                <select
                  value={selectedCenterCode}
                  onChange={(e) => setSelectedCenterCode(e.target.value)}
                  className="w-full mt-1 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-200 dark:border-zinc-800"
                >
                  {centers.map((c) => (
                    <option key={c.code} value={c.code}>
                      [{c.code}] {c.name} {c.isHeadOffice ? '★ Head Office' : ''}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-200">Student Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ramesh Chandra"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  className="w-full mt-1 bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-zinc-300 dark:border-zinc-700"
                />
              </div>

              <div className="sm:col-span-2 bg-zinc-50 dark:bg-black p-3 rounded-xl border border-zinc-200 dark:border-zinc-800">
                <DateOfBirthPicker
                  value={dob}
                  onChange={(dateStr) => setDob(dateStr)}
                  label="Student Date of Birth"
                  helperText="Verify date of birth for university eligibility"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-200">Phone Number *</label>
                <input
                  type="tel"
                  required
                  placeholder="10 digit mobile (e.g. 9835012345)"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full mt-1 bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-zinc-300 dark:border-zinc-700"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-200">WhatsApp Number</label>
                <input
                  type="tel"
                  placeholder="Leave empty if same as phone"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  className="w-full mt-1 bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-zinc-300 dark:border-zinc-700"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-200">Email Address *</label>
                <input
                  type="email"
                  required
                  placeholder="ramesh.chandra@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full mt-1 bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-zinc-300 dark:border-zinc-700"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-200">State *</label>
                <select
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full mt-1 bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-300 dark:border-zinc-700"
                >
                  <option value="Bihar">Bihar</option>
                  <option value="Uttar Pradesh">Uttar Pradesh</option>
                  <option value="Delhi">Delhi</option>
                  <option value="Jharkhand">Jharkhand</option>
                  <option value="West Bengal">West Bengal</option>
                  <option value="Maharashtra">Maharashtra</option>
                  <option value="Madhya Pradesh">Madhya Pradesh</option>
                  <option value="Punjab">Punjab</option>
                  <option value="Rajasthan">Rajasthan</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-200">District / City *</label>
                <input
                  type="text"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  placeholder="e.g. Patna, Lucknow, Ranchi"
                  className="w-full mt-1 bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-zinc-300 dark:border-zinc-700"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-200">Preferred University *</label>
                <select
                  value={preferredUniversity}
                  onChange={(e) => setPreferredUniversity(e.target.value)}
                  className="w-full mt-1 bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-300 dark:border-zinc-700"
                >
                  {universities.map((u) => (
                    <option key={u.id} value={u.name}>
                      {u.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-200">Interested Course *</label>
                <select
                  value={interestedCourse}
                  onChange={(e) => setInterestedCourse(e.target.value)}
                  className="w-full mt-1 bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-300 dark:border-zinc-700"
                >
                  {courses.map((c) => (
                    <option key={c.id} value={c.title}>
                      {c.title} ({c.universityName})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-200">Highest Qualification</label>
                <select
                  value={qualification}
                  onChange={(e) => setQualification(e.target.value)}
                  className="w-full mt-1 bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-300 dark:border-zinc-700"
                >
                  <option value="12th Pass">12th Pass</option>
                  <option value="B.Com">B.Com</option>
                  <option value="BBA">BBA</option>
                  <option value="BCA">BCA</option>
                  <option value="B.Sc">B.Sc</option>
                  <option value="B.Tech">B.Tech</option>
                  <option value="Graduation">Graduation (Other)</option>
                  <option value="Post Graduation">Post Graduation</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-200">Passing Year</label>
                <input
                  type="text"
                  value={passingYear}
                  onChange={(e) => setPassingYear(e.target.value)}
                  placeholder="2023"
                  className="w-full mt-1 bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-300 dark:border-zinc-700"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-200">Remarks / Candidate Background</label>
                <textarea
                  rows={2}
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="Candidate works in private sector. Needs 0% interest EMI options..."
                  className="w-full mt-1 bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 text-xs text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-zinc-300 dark:border-zinc-700"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2 text-xs text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 dark:text-zinc-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-[var(--vm-surface)] hover:from-zinc-800 hover:to-zinc-700 text-white font-extrabold text-xs shadow-lg shadow-zinc-200 dark:shadow-black/40"
              >
                Submit Student Lead →
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
