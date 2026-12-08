import { useEffect, useState } from 'react';
import { User, signInWithPopup, signOut } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  Check,
  Edit3,
  Eye,
  EyeOff,
  LogOut,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  ADMIN_EMAIL,
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from '../firebase';
import {
  STARTER_SHOWCASE_WORKS,
  STUDIO_IMAGE_PRESETS,
  STUDIO_LOGO_PRESETS,
} from '../data/starterShowcase';
import {
  BLUEPRINT_LIMITS,
  PortfolioWork,
  StudioProfile,
  WorkCategory,
  WorkVisibility,
  categoryLabel,
  sanitizeProjectTools,
  validateProjectPayload,
} from '../types/portfolio';

interface StudioAdminDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  isAdmin: boolean;
  firestoreWorks: PortfolioWork[];
  studioProfile: StudioProfile;
  hasFirestoreProfile: boolean;
  onWorksChanged: () => Promise<void>;
  onProfileChanged: () => Promise<void>;
}

type AdminTab = 'works' | 'profile';

interface WorkFormState {
  title: string;
  category: WorkCategory;
  summary: string;
  description: string;
  client: string;
  year: string;
  liveUrl: string;
  repoOrStoreUrl: string;
  imageUrl: string;
  logoUrl: string;
  toolsText: string;
  featured: boolean;
  visibility: WorkVisibility;
}

const EMPTY_WORK_FORM: WorkFormState = {
  title: '',
  category: 'web',
  summary: '',
  description: '',
  client: 'ShanLab',
  year: String(new Date().getFullYear()),
  liveUrl: '',
  repoOrStoreUrl: '',
  imageUrl: STUDIO_IMAGE_PRESETS[0].path,
  logoUrl: '',
  toolsText: 'React, TypeScript, Tailwind CSS',
  featured: false,
  visibility: 'public',
};

export function StudioAdminDrawer({
  isOpen,
  onClose,
  user,
  isAdmin,
  firestoreWorks,
  studioProfile,
  hasFirestoreProfile,
  onWorksChanged,
  onProfileChanged,
}: StudioAdminDrawerProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('works');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');

  const [editingWorkId, setEditingWorkId] = useState<string | null>(null);
  const [showWorkForm, setShowWorkForm] = useState(false);
  const [workForm, setWorkForm] = useState<WorkFormState>(EMPTY_WORK_FORM);
  const [workError, setWorkError] = useState('');
  const [workSaving, setWorkSaving] = useState(false);
  const [seedingStarters, setSeedingStarters] = useState(false);
  const [statusNotice, setStatusNotice] = useState('');

  const [profileForm, setProfileForm] = useState<StudioProfile>(studioProfile);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileNotice, setProfileNotice] = useState('');

  useEffect(() => {
    setProfileForm(studioProfile);
  }, [studioProfile]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSignIn = async () => {
    setAuthBusy(true);
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to sign in right now.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    setAuthBusy(true);
    try {
      await signOut(auth);
    } finally {
      setAuthBusy(false);
    }
  };

  const openCreateForm = () => {
    setEditingWorkId(null);
    setWorkForm(EMPTY_WORK_FORM);
    setWorkError('');
    setShowWorkForm(true);
  };

  const openEditForm = (work: PortfolioWork) => {
    setEditingWorkId(work.id);
    setWorkForm({
      title: work.title,
      category: work.category,
      summary: work.summary,
      description: work.description,
      client: work.client,
      year: work.year,
      liveUrl: work.liveUrl,
      repoOrStoreUrl: work.repoOrStoreUrl,
      imageUrl: work.imageUrl,
      logoUrl: work.logoUrl,
      toolsText: work.tools.join(', '),
      featured: work.featured,
      visibility: work.visibility,
    });
    setWorkError('');
    setShowWorkForm(true);
  };

  const handleSaveWork = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !isAdmin) return;
    setWorkError('');

    const parsedTools = sanitizeProjectTools(workForm.toolsText.split(','));
    const validationError = validateProjectPayload({
      title: workForm.title,
      category: workForm.category,
      summary: workForm.summary,
      description: workForm.description,
      client: workForm.client,
      year: workForm.year,
      liveUrl: workForm.liveUrl,
      repoOrStoreUrl: workForm.repoOrStoreUrl,
      imageUrl: workForm.imageUrl,
      logoUrl: workForm.logoUrl,
      tools: parsedTools,
    });

    if (validationError) {
      setWorkError(validationError);
      return;
    }

    setWorkSaving(true);
    try {
      const payloadBase = {
        title: workForm.title.trim().slice(0, BLUEPRINT_LIMITS.PROJECT_TITLE_MAX),
        category: workForm.category,
        summary: workForm.summary.trim().slice(0, BLUEPRINT_LIMITS.PROJECT_SUMMARY_MAX),
        description: workForm.description.trim().slice(0, BLUEPRINT_LIMITS.PROJECT_DESC_MAX),
        client: workForm.client.trim().slice(0, BLUEPRINT_LIMITS.PROJECT_CLIENT_MAX),
        year: workForm.year.trim(),
        liveUrl: workForm.liveUrl.trim().slice(0, BLUEPRINT_LIMITS.PROJECT_URL_MAX),
        repoOrStoreUrl: workForm.repoOrStoreUrl.trim().slice(0, BLUEPRINT_LIMITS.PROJECT_URL_MAX),
        imageUrl: workForm.imageUrl.trim().slice(0, BLUEPRINT_LIMITS.PROJECT_URL_MAX),
        logoUrl: workForm.logoUrl.trim().slice(0, BLUEPRINT_LIMITS.PROJECT_URL_MAX),
        tools: parsedTools,
        featured: workForm.featured,
        visibility: workForm.visibility,
      };

      if (editingWorkId) {
        const docPath = `projects/${editingWorkId}`;
        try {
          await updateDoc(doc(db, 'projects', editingWorkId), {
            ...payloadBase,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, docPath);
        }
        setStatusNotice('Project updated in Firestore.');
      } else {
        try {
          await addDoc(collection(db, 'projects'), {
            ...payloadBase,
            ownerId: user.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, 'projects');
        }
        setStatusNotice('New work published to ShanLab.');
      }

      setShowWorkForm(false);
      setEditingWorkId(null);
      await onWorksChanged();
    } finally {
      setWorkSaving(false);
    }
  };

  const handleToggleVisibility = async (work: PortfolioWork) => {
    if (!isAdmin) return;
    const nextVisibility: WorkVisibility = work.visibility === 'public' ? 'private' : 'public';
    const docPath = `projects/${work.id}`;
    try {
      await updateDoc(doc(db, 'projects', work.id), {
        visibility: nextVisibility,
        updatedAt: serverTimestamp(),
      });
      await onWorksChanged();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, docPath);
    }
  };

  const handleDeleteWork = async (workId: string) => {
    if (!isAdmin) return;
    const docPath = `projects/${workId}`;
    try {
      await deleteDoc(doc(db, 'projects', workId));
      setStatusNotice('Project removed.');
      await onWorksChanged();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, docPath);
    }
  };

  const handleSeedStarters = async () => {
    if (!user || !isAdmin || firestoreWorks.length > 0) return;
    setSeedingStarters(true);
    try {
      const batch = writeBatch(db);
      STARTER_SHOWCASE_WORKS.slice(0, 9).forEach((item) => {
        const ref = doc(db, 'projects', item.id);
        batch.set(ref, {
          title: item.title,
          category: item.category,
          summary: item.summary,
          description: item.description,
          client: item.client,
          year: item.year,
          liveUrl: item.liveUrl,
          repoOrStoreUrl: item.repoOrStoreUrl,
          imageUrl: item.imageUrl,
          logoUrl: item.logoUrl,
          tools: item.tools,
          featured: item.featured,
          visibility: 'public',
          ownerId: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
      await batch.commit();
      setStatusNotice('Showcase works imported to Firestore.');
      await onWorksChanged();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'projects');
    } finally {
      setSeedingStarters(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !isAdmin) return;
    setProfileSaving(true);
    setProfileNotice('');
    try {
      const cleanEmail = profileForm.contactEmail.trim().slice(0, BLUEPRINT_LIMITS.PROFILE_EMAIL_MAX);
      if (!BLUEPRINT_LIMITS.PROFILE_EMAIL_REGEX.test(cleanEmail)) {
        setProfileNotice('Please provide a valid contact email.');
        return;
      }

      const cleanFields = {
        studioName: profileForm.studioName.trim().slice(0, BLUEPRINT_LIMITS.PROFILE_NAME_MAX) || 'ShanLab',
        headline: profileForm.headline.trim().slice(0, BLUEPRINT_LIMITS.PROFILE_HEADLINE_MAX),
        subheadline: profileForm.subheadline.trim().slice(0, BLUEPRINT_LIMITS.PROFILE_SUBHEADLINE_MAX),
        location: profileForm.location.trim().slice(0, BLUEPRINT_LIMITS.PROFILE_LOCATION_MAX),
        availabilityLabel: profileForm.availabilityLabel
          .trim()
          .slice(0, BLUEPRINT_LIMITS.PROFILE_AVAILABILITY_MAX),
        contactEmail: cleanEmail,
        whatsappUrl: profileForm.whatsappUrl.trim().slice(0, BLUEPRINT_LIMITS.PROFILE_URL_MAX),
        telegramUrl: profileForm.telegramUrl.trim().slice(0, BLUEPRINT_LIMITS.PROFILE_URL_MAX),
        githubUrl: profileForm.githubUrl.trim().slice(0, BLUEPRINT_LIMITS.PROFILE_URL_MAX),
        linkedinUrl: profileForm.linkedinUrl.trim().slice(0, BLUEPRINT_LIMITS.PROFILE_URL_MAX),
        behanceUrl: profileForm.behanceUrl.trim().slice(0, BLUEPRINT_LIMITS.PROFILE_URL_MAX),
        dribbbleUrl: profileForm.dribbbleUrl.trim().slice(0, BLUEPRINT_LIMITS.PROFILE_URL_MAX),
        messengerUrl: (profileForm.messengerUrl || '').trim().slice(0, BLUEPRINT_LIMITS.PROFILE_URL_MAX),
        isPublic: true,
      };

      const docRef = doc(db, 'studio_profile', 'main');
      if (hasFirestoreProfile) {
        try {
          await updateDoc(docRef, {
            ...cleanFields,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, 'studio_profile/main');
        }
      } else {
        try {
          await setDoc(docRef, {
            ...cleanFields,
            ownerId: user.uid,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, 'studio_profile/main');
        }
      }
      setProfileNotice('Contact links and studio profile saved.');
      await onProfileChanged();
    } finally {
      setProfileSaving(false);
    }
  };

  const inputClass =
    'w-full px-3 py-2 text-sm bg-white dark:bg-[#07080D] text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-white/15 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-600';

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/70 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="ShanLab Studio Manager"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white dark:bg-[#0D1019] text-slate-900 dark:text-slate-100 h-full shadow-2xl border-l border-slate-200 dark:border-white/15 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-slate-200 dark:border-white/10 shrink-0">
          <div>
            <h2 className="text-lg font-display font-semibold tracking-tight text-slate-900 dark:text-white">
              ShanLab AI Studio Manager
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Visible only inside AI Studio · Manage Web, App Download & Graphics
            </p>
          </div>
          <div className="flex items-center gap-2">
            {user && (
              <button
                type="button"
                onClick={handleSignOut}
                disabled={authBusy}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-white/15 rounded-lg hover:bg-slate-50 dark:hover:bg-white/5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close studio manager"
              className="w-10 h-10 flex items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {!user ? (
            <div className="max-w-md mx-auto py-12 space-y-5">
              <div className="space-y-2">
                <p className="text-xs font-mono text-violet-600 dark:text-violet-400">
                  Studio Authentication
                </p>
                <h3 className="text-2xl font-display font-semibold tracking-tight text-slate-900 dark:text-white">
                  Sign in to manage ShanLab
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Authenticate with your studio Google account ({ADMIN_EMAIL}) to manage your Web List, App Download links, Graphics, and social contact channels.
                </p>
              </div>
              {authError && (
                <p className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-500/30 rounded-lg p-3">
                  {authError}
                </p>
              )}
              <button
                type="button"
                onClick={handleSignIn}
                disabled={authBusy}
                className="w-full px-5 py-3 text-sm font-medium bg-violet-600 text-white rounded-lg hover:bg-violet-500 transition-colors cursor-pointer disabled:opacity-60"
              >
                {authBusy ? 'Connecting to Google...' : 'Continue with Google'}
              </button>
            </div>
          ) : !isAdmin ? (
            <div className="max-w-md mx-auto py-12 space-y-4">
              <h3 className="text-xl font-display font-semibold text-slate-900 dark:text-white">
                Owner Access Only
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Signed in as{' '}
                <span className="font-medium text-slate-900 dark:text-white">{user.email}</span>.
                Portfolio editing is restricted to the ShanLab studio owner ({ADMIN_EMAIL}).
              </p>
              <button
                type="button"
                onClick={handleSignOut}
                className="px-4 py-2.5 text-sm font-medium border border-slate-300 dark:border-white/15 rounded-lg hover:bg-slate-50 dark:hover:bg-white/5 transition-colors cursor-pointer"
              >
                Switch Account
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-white/5 rounded-lg border border-slate-200 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => setActiveTab('works')}
                  className={`flex-1 px-3 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    activeTab === 'works'
                      ? 'bg-white dark:bg-violet-600 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Showcase Works ({firestoreWorks.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('profile')}
                  className={`flex-1 px-3 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    activeTab === 'profile'
                      ? 'bg-white dark:bg-violet-600 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Contact & Links
                </button>
              </div>

              {activeTab === 'works' && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-base font-display font-semibold text-slate-900 dark:text-white">
                        Portfolio Catalogue
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Manage items in Web List, App List, and Graphics List.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {firestoreWorks.length === 0 && (
                        <button
                          type="button"
                          onClick={handleSeedStarters}
                          disabled={seedingStarters}
                          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-slate-300 dark:border-white/15 text-slate-800 dark:text-slate-200 rounded-lg hover:bg-slate-50 dark:hover:bg-white/5 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-violet-500" />
                          <span>
                            {seedingStarters ? 'Importing...' : 'Save Showcase to Firestore'}
                          </span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={openCreateForm}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-violet-600 text-white rounded-lg hover:bg-violet-500 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add New Work</span>
                      </button>
                    </div>
                  </div>

                  {statusNotice && (
                    <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 text-xs text-slate-800 dark:text-slate-200 bg-violet-50 dark:bg-violet-500/15 border border-purple-200 dark:border-violet-400/30 rounded-lg">
                      <span>{statusNotice}</span>
                      <button
                        type="button"
                        onClick={() => setStatusNotice('')}
                        className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                      >
                        Dismiss
                      </button>
                    </div>
                  )}

                  {showWorkForm && (
                    <form
                      onSubmit={handleSaveWork}
                      className="p-5 bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 rounded-xl space-y-4"
                    >
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                          {editingWorkId ? 'Edit Portfolio Work' : 'Publish New Work'}
                        </h4>
                        <button
                          type="button"
                          onClick={() => setShowWorkForm(false)}
                          className="text-xs text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>

                      {workError && (
                        <p className="text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-500/30 rounded-lg p-2.5">
                          {workError}
                        </p>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <label className="block space-y-1">
                          <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                            Project Title
                          </span>
                          <input
                            type="text"
                            required
                            maxLength={BLUEPRINT_LIMITS.PROJECT_TITLE_MAX}
                            value={workForm.title}
                            onChange={(e) => setWorkForm({ ...workForm, title: e.target.value })}
                            placeholder="e.g. MyToolBD Android App"
                            className={inputClass}
                          />
                        </label>

                        <label className="block space-y-1">
                          <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                            List Section
                          </span>
                          <select
                            value={workForm.category}
                            onChange={(e) =>
                              setWorkForm({ ...workForm, category: e.target.value as WorkCategory })
                            }
                            className={inputClass}
                          >
                            <option value="web">Web List</option>
                            <option value="app">App List</option>
                            <option value="graphics">Graphics List</option>
                          </select>
                        </label>

                        <label className="block space-y-1">
                          <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                            {workForm.category === 'app' ? 'Platform / Version' : 'Domain / Client'}
                          </span>
                          <input
                            type="text"
                            required
                            maxLength={BLUEPRINT_LIMITS.PROJECT_CLIENT_MAX}
                            value={workForm.client}
                            onChange={(e) => setWorkForm({ ...workForm, client: e.target.value })}
                            className={inputClass}
                          />
                        </label>

                        <label className="block space-y-1">
                          <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                            Year (4 digits)
                          </span>
                          <input
                            type="text"
                            required
                            maxLength={4}
                            value={workForm.year}
                            onChange={(e) => setWorkForm({ ...workForm, year: e.target.value })}
                            className={`${inputClass} font-mono`}
                          />
                        </label>
                      </div>

                      <label className="block space-y-1">
                        <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                          Short Summary
                        </span>
                        <input
                          type="text"
                          required
                          maxLength={BLUEPRINT_LIMITS.PROJECT_SUMMARY_MAX}
                          value={workForm.summary}
                          onChange={(e) => setWorkForm({ ...workForm, summary: e.target.value })}
                          className={inputClass}
                        />
                      </label>

                      <label className="block space-y-1">
                        <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                          Full Description
                        </span>
                        <textarea
                          rows={3}
                          required
                          maxLength={BLUEPRINT_LIMITS.PROJECT_DESC_MAX}
                          value={workForm.description}
                          onChange={(e) =>
                            setWorkForm({ ...workForm, description: e.target.value })
                          }
                          className={inputClass}
                        />
                      </label>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <label className="block space-y-1">
                          <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                            {workForm.category === 'app'
                              ? 'App Download Link (APK / Store URL)'
                              : 'Live Website / Showcase URL'}
                          </span>
                          <input
                            type="url"
                            maxLength={BLUEPRINT_LIMITS.PROJECT_URL_MAX}
                            value={workForm.liveUrl}
                            onChange={(e) => setWorkForm({ ...workForm, liveUrl: e.target.value })}
                            placeholder="https://..."
                            className={inputClass}
                          />
                        </label>

                        <label className="block space-y-1">
                          <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                            {workForm.category === 'app'
                              ? 'App Info / Web Companion URL'
                              : 'Secondary Link (GitHub / Behance)'}
                          </span>
                          <input
                            type="url"
                            maxLength={BLUEPRINT_LIMITS.PROJECT_URL_MAX}
                            value={workForm.repoOrStoreUrl}
                            onChange={(e) =>
                              setWorkForm({ ...workForm, repoOrStoreUrl: e.target.value })
                            }
                            placeholder="https://..."
                            className={inputClass}
                          />
                        </label>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <label className="block space-y-1">
                          <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                            Screenshot Preset
                          </span>
                          <select
                            value={
                              STUDIO_IMAGE_PRESETS.some((p) => p.path === workForm.imageUrl)
                                ? workForm.imageUrl
                                : '__custom__'
                            }
                            onChange={(e) => {
                              if (e.target.value !== '__custom__') {
                                setWorkForm({ ...workForm, imageUrl: e.target.value });
                              }
                            }}
                            className={inputClass}
                          >
                            {STUDIO_IMAGE_PRESETS.map((preset) => (
                              <option key={preset.label} value={preset.path}>
                                {preset.label}
                              </option>
                            ))}
                            <option value="__custom__">Custom Image URL</option>
                          </select>
                        </label>

                        <label className="block space-y-1">
                          <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                            Screenshot Image Path / URL
                          </span>
                          <input
                            type="text"
                            maxLength={BLUEPRINT_LIMITS.PROJECT_URL_MAX}
                            value={workForm.imageUrl}
                            onChange={(e) => setWorkForm({ ...workForm, imageUrl: e.target.value })}
                            className={inputClass}
                          />
                        </label>

                        <label className="block space-y-1">
                          <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                            Logo Preset
                          </span>
                          <select
                            value={
                              STUDIO_LOGO_PRESETS.some((p) => p.path === workForm.logoUrl)
                                ? workForm.logoUrl
                                : '__custom__'
                            }
                            onChange={(e) => {
                              if (e.target.value !== '__custom__') {
                                setWorkForm({ ...workForm, logoUrl: e.target.value });
                              }
                            }}
                            className={inputClass}
                          >
                            {STUDIO_LOGO_PRESETS.map((preset) => (
                              <option key={preset.label} value={preset.path}>
                                {preset.label}
                              </option>
                            ))}
                            <option value="__custom__">Custom Logo URL</option>
                          </select>
                        </label>

                        <label className="block space-y-1">
                          <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                            Custom Logo Path / URL
                          </span>
                          <input
                            type="text"
                            maxLength={BLUEPRINT_LIMITS.PROJECT_URL_MAX}
                            value={workForm.logoUrl}
                            onChange={(e) => setWorkForm({ ...workForm, logoUrl: e.target.value })}
                            className={inputClass}
                          />
                        </label>
                      </div>

                      <label className="block space-y-1">
                        <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                          Tools & Stack (comma-separated, max 8)
                        </span>
                        <input
                          type="text"
                          value={workForm.toolsText}
                          onChange={(e) => setWorkForm({ ...workForm, toolsText: e.target.value })}
                          className={inputClass}
                        />
                      </label>

                      <div className="flex flex-wrap items-center gap-6 pt-1">
                        <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={workForm.featured}
                            onChange={(e) =>
                              setWorkForm({ ...workForm, featured: e.target.checked })
                            }
                            className="rounded border-slate-300 text-violet-600 focus:ring-violet-600"
                          />
                          <span>Featured wide Bento tile</span>
                        </label>

                        <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={workForm.visibility === 'public'}
                            onChange={(e) =>
                              setWorkForm({
                                ...workForm,
                                visibility: e.target.checked ? 'public' : 'private',
                              })
                            }
                            className="rounded border-slate-300 text-violet-600 focus:ring-violet-600"
                          />
                          <span>Publicly visible</span>
                        </label>
                      </div>

                      <div className="flex justify-end gap-2 pt-2">
                        <button
                          type="submit"
                          disabled={workSaving}
                          className="px-5 py-2.5 text-sm font-medium bg-violet-600 text-white rounded-lg hover:bg-violet-500 transition-colors cursor-pointer disabled:opacity-60"
                        >
                          {workSaving
                            ? 'Saving...'
                            : editingWorkId
                              ? 'Update Work'
                              : 'Publish Work'}
                        </button>
                      </div>
                    </form>
                  )}

                  {firestoreWorks.length === 0 ? (
                    <div className="border border-dashed border-slate-300 dark:border-white/15 rounded-xl p-6 text-center space-y-2">
                      <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                        Showcase running from built-in defaults
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        All 5 live web links, 2 apps (with download links), and graphics works are visible. Click "Save Showcase to Firestore" to edit them directly in the database, or add a new work above.
                      </p>
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-200 dark:divide-white/10 border border-slate-200 dark:border-white/10 rounded-xl bg-white dark:bg-white/[0.02] overflow-hidden">
                      {firestoreWorks.map((work) => (
                        <div
                          key={work.id}
                          className="flex items-center justify-between gap-4 p-4 hover:bg-slate-50 dark:hover:bg-white/[0.04] transition-colors"
                        >
                          <div className="min-w-0 space-y-1">
                            <div className="flex items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
                              <span>{categoryLabel(work.category)}</span>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">{work.year}</span>
                              {work.visibility === 'private' && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="text-amber-600 dark:text-amber-400 font-medium">
                                    Private Draft
                                  </span>
                                </>
                              )}
                            </div>
                            <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                              {work.title}
                            </p>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleToggleVisibility(work)}
                              title={
                                work.visibility === 'public'
                                  ? 'Set to Private Draft'
                                  : 'Publish Publicly'
                              }
                              className="w-9 h-9 flex items-center justify-center rounded-lg text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
                            >
                              {work.visibility === 'public' ? (
                                <Eye className="w-4 h-4" />
                              ) : (
                                <EyeOff className="w-4 h-4" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditForm(work)}
                              title="Edit work"
                              className="w-9 h-9 flex items-center justify-center rounded-lg text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteWork(work.id)}
                              title="Delete work"
                              className="w-9 h-9 flex items-center justify-center rounded-lg text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'profile' && (
                <form onSubmit={handleSaveProfile} className="space-y-4">
                  <div className="space-y-1">
                    <h3 className="text-base font-display font-semibold text-slate-900 dark:text-white">
                      Contact Channels & Studio Info
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Update your Email, WhatsApp, Telegram, GitHub, LinkedIn, and studio details.
                    </p>
                  </div>

                  {profileNotice && (
                    <div className="flex items-center gap-2 px-3.5 py-2.5 text-xs text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-500/30 rounded-lg">
                      <Check className="w-4 h-4 shrink-0" />
                      <span>{profileNotice}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="block space-y-1">
                      <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                        Studio Name
                      </span>
                      <input
                        type="text"
                        required
                        maxLength={BLUEPRINT_LIMITS.PROFILE_NAME_MAX}
                        value={profileForm.studioName}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, studioName: e.target.value })
                        }
                        className={inputClass}
                      />
                    </label>

                    <label className="block space-y-1">
                      <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                        Contact Email
                      </span>
                      <input
                        type="email"
                        required
                        maxLength={BLUEPRINT_LIMITS.PROFILE_EMAIL_MAX}
                        value={profileForm.contactEmail}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, contactEmail: e.target.value })
                        }
                        className={inputClass}
                      />
                    </label>
                  </div>

                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                      Hero Headline
                    </span>
                    <input
                      type="text"
                      required
                      maxLength={BLUEPRINT_LIMITS.PROFILE_HEADLINE_MAX}
                      value={profileForm.headline}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, headline: e.target.value })
                      }
                      className={inputClass}
                    />
                  </label>

                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                      Subheadline
                    </span>
                    <textarea
                      rows={2}
                      required
                      maxLength={BLUEPRINT_LIMITS.PROFILE_SUBHEADLINE_MAX}
                      value={profileForm.subheadline}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, subheadline: e.target.value })
                      }
                      className={inputClass}
                    />
                  </label>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="block space-y-1">
                      <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                        Location
                      </span>
                      <input
                        type="text"
                        required
                        maxLength={BLUEPRINT_LIMITS.PROFILE_LOCATION_MAX}
                        value={profileForm.location}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, location: e.target.value })
                        }
                        className={inputClass}
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                        Role / Availability
                      </span>
                      <input
                        type="text"
                        required
                        maxLength={BLUEPRINT_LIMITS.PROFILE_AVAILABILITY_MAX}
                        value={profileForm.availabilityLabel}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, availabilityLabel: e.target.value })
                        }
                        className={inputClass}
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="block space-y-1">
                      <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                        WhatsApp Link
                      </span>
                      <input
                        type="url"
                        maxLength={BLUEPRINT_LIMITS.PROFILE_URL_MAX}
                        value={profileForm.whatsappUrl}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, whatsappUrl: e.target.value })
                        }
                        placeholder="https://wa.me/8801..."
                        className={inputClass}
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                        Telegram Link
                      </span>
                      <input
                        type="url"
                        maxLength={BLUEPRINT_LIMITS.PROFILE_URL_MAX}
                        value={profileForm.telegramUrl}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, telegramUrl: e.target.value })
                        }
                        placeholder="https://t.me/username"
                        className={inputClass}
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                        Facebook Messenger Link
                      </span>
                      <input
                        type="url"
                        maxLength={BLUEPRINT_LIMITS.PROFILE_URL_MAX}
                        value={profileForm.messengerUrl || ''}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, messengerUrl: e.target.value })
                        }
                        placeholder="https://m.me/yourusername"
                        className={inputClass}
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                        GitHub URL
                      </span>
                      <input
                        type="url"
                        maxLength={BLUEPRINT_LIMITS.PROFILE_URL_MAX}
                        value={profileForm.githubUrl}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, githubUrl: e.target.value })
                        }
                        className={inputClass}
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                        LinkedIn URL
                      </span>
                      <input
                        type="url"
                        maxLength={BLUEPRINT_LIMITS.PROFILE_URL_MAX}
                        value={profileForm.linkedinUrl}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, linkedinUrl: e.target.value })
                        }
                        className={inputClass}
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                        Behance URL
                      </span>
                      <input
                        type="url"
                        maxLength={BLUEPRINT_LIMITS.PROFILE_URL_MAX}
                        value={profileForm.behanceUrl}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, behanceUrl: e.target.value })
                        }
                        className={inputClass}
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                        Dribbble URL
                      </span>
                      <input
                        type="url"
                        maxLength={BLUEPRINT_LIMITS.PROFILE_URL_MAX}
                        value={profileForm.dribbbleUrl}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, dribbbleUrl: e.target.value })
                        }
                        className={inputClass}
                      />
                    </label>
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      type="submit"
                      disabled={profileSaving}
                      className="px-5 py-2.5 text-sm font-medium bg-violet-600 text-white rounded-lg hover:bg-violet-500 transition-colors cursor-pointer disabled:opacity-60"
                    >
                      {profileSaving ? 'Saving...' : 'Save Contact & Links'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
