import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { upload } from '@imagekit/javascript';
import api from '../services/api';
import useAuth from '../hooks/useAuth';

const Profile = () => {
    const { user, logout, updateUser } = useAuth();
    const [profile, setProfile] = useState(null);
    const [formData, setFormData] = useState({
        username: '',
        profilePicture: ''
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [imageFailed, setImageFailed] = useState(false);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await api.get('/users/profile');
                const currentProfile = response.data.user;

                setProfile(currentProfile);
                setFormData({
                    username: currentProfile.username || '',
                    profilePicture: currentProfile.profilePicture || ''
                });
            } catch (requestError) {
                setError(
                    requestError.response?.data?.message ||
                    'Could not load your profile.'
                );
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, []);

    const handleChange = (event) => {
        setFormData((currentData) => ({
            ...currentData,
            [event.target.name]: event.target.value
        }));

        if (event.target.name === 'profilePicture') {
            setImageFailed(false);
        }
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError('');
        setSuccess('');
        setSaving(true);

        try {
            const response = await api.patch('/users/profile', formData);
            const updatedProfile = response.data.user;

            setProfile(updatedProfile);
            setFormData({
                username: updatedProfile.username || '',
                profilePicture: updatedProfile.profilePicture || ''
            });
            updateUser(updatedProfile);
            setSuccess('Profile saved successfully.');
        } catch (requestError) {
            setError(
                requestError.response?.data?.message ||
                'Could not save your profile. Please try again.'
            );
        } finally {
            setSaving(false);
        }
    };

    const handleImageUpload = async (event) => {
        const file = event.target.files?.[0];
        event.target.value = '';

        if (!file) return;

        if (!file.type.startsWith('image/')) {
            setError('Please select an image file.');
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setError('Please choose an image smaller than 5 MB.');
            return;
        }

        setError('');
        setSuccess('');
        setUploading(true);
        setUploadProgress(0);

        try {
            const authentication = await api.get('/users/profile/imagekit-auth');
            const uploadResponse = await upload({
                file,
                fileName: `profile-${user.id}-${Date.now()}-${file.name}`,
                folder: '/chat-app/profile-pictures',
                useUniqueFileName: true,
                ...authentication.data,
                onProgress: (progressEvent) => {
                    if (progressEvent.total) {
                        setUploadProgress(Math.round(
                            (progressEvent.loaded / progressEvent.total) * 100
                        ));
                    }
                }
            });

            setFormData((currentData) => ({
                ...currentData,
                profilePicture: uploadResponse.url
            }));
            setImageFailed(false);
            setSuccess('Image uploaded. Click “Save profile” to apply it.');
        } catch (uploadError) {
            setError(uploadError.message || 'Image upload failed. Please try again.');
        } finally {
            setUploading(false);
        }
    };

    const displayName = formData.username || profile?.username || user?.username || 'User';
    const profilePicture = formData.profilePicture.trim();
    const showProfilePicture = profilePicture && !imageFailed;

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center gap-3 bg-slate-950 text-slate-300">
                <span
                    aria-hidden="true"
                    className="h-5 w-5 animate-spin rounded-full border-2 border-slate-700 border-t-indigo-400"
                />
                Loading profile...
            </div>
        );
    }

    return (
        <div className="relative min-h-screen overflow-hidden bg-linear-to-b from-slate-900 via-slate-950 to-slate-950 px-4 py-8 text-slate-100 sm:py-12">
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-32 left-1/2 h-72 w-160 -translate-x-1/2 rounded-full bg-indigo-500/10 blur-3xl"
            />

            <div className="relative mx-auto w-full max-w-2xl">
                <header className="mb-8 flex items-center justify-between gap-4">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-widest text-indigo-400">ACCOUNT</p>
                        <h1 className="mt-1 bg-linear-to-r from-slate-50 to-slate-300 bg-clip-text text-3xl font-bold tracking-tight text-transparent">
                            Your profile
                        </h1>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                        <Link
                            to="/chat"
                            className="flex items-center gap-1.5 rounded-full border border-white/5 bg-white/5 px-4 py-2 font-medium text-slate-300 transition duration-200 hover:bg-white/10 hover:text-white"
                        >
                            <span aria-hidden="true">←</span>
                            Back to chat
                        </Link>
                        <button
                            onClick={logout}
                            className="rounded-full px-4 py-2 font-medium text-red-400 transition duration-200 hover:bg-red-500/10 hover:text-red-300"
                        >
                            Logout
                        </button>
                    </div>
                </header>

                <div className="overflow-hidden rounded-3xl border border-white/5 bg-slate-900/70 shadow-2xl shadow-black/30 backdrop-blur-xl">
                    <div className="relative overflow-hidden bg-linear-to-br from-indigo-600 via-indigo-500 to-purple-600 px-6 py-10 sm:px-8">
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10 blur-2xl"
                        />
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -bottom-20 left-1/3 h-48 w-48 rounded-full bg-cyan-300/10 blur-2xl"
                        />

                        <div className="relative flex items-center gap-5">
                            {showProfilePicture ? (
                                <img
                                    src={profilePicture}
                                    alt={`${displayName}'s profile`}
                                    onError={() => setImageFailed(true)}
                                    className="h-20 w-20 shrink-0 rounded-full border-4 border-white/30 object-cover shadow-xl shadow-black/30"
                                />
                            ) : (
                                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border-4 border-white/30 bg-slate-900/60 text-3xl font-bold text-white shadow-xl shadow-black/30 backdrop-blur-sm">
                                    {displayName[0]?.toUpperCase()}
                                </div>
                            )}
                            <div className="min-w-0">
                                <h2 className="truncate text-2xl font-bold tracking-tight text-white">{displayName}</h2>
                                <p className="mt-1 truncate text-sm text-white/80">{profile?.email || user?.email}</p>
                            </div>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6 p-6 sm:p-8">
                        <div>
                            <label
                                htmlFor="username"
                                className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-400"
                            >
                                Username
                            </label>
                            <input
                                id="username"
                                name="username"
                                type="text"
                                minLength="3"
                                maxLength="30"
                                value={formData.username}
                                onChange={handleChange}
                                required
                                className="w-full rounded-xl border border-white/10 bg-slate-800/60 px-4 py-3 text-[15px] text-slate-100 placeholder-slate-500 outline-none transition duration-200 hover:border-white/20 focus:border-indigo-400/50 focus:bg-slate-800 focus:ring-2 focus:ring-indigo-500/40"
                            />
                            <p className="mt-2 text-xs text-slate-500">3–30 characters</p>
                        </div>

                        <div>
                            <label
                                htmlFor="profilePicture"
                                className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-400"
                            >
                                Profile picture
                            </label>
                            <input
                                id="profilePicture"
                                type="file"
                                accept="image/*"
                                onChange={handleImageUpload}
                                disabled={uploading}
                                className="block w-full cursor-pointer overflow-hidden rounded-xl border border-dashed border-white/15 bg-slate-800/40 text-sm text-slate-400 transition duration-200 hover:border-indigo-400/40 hover:bg-slate-800/70 file:mr-4 file:cursor-pointer file:border-0 file:bg-linear-to-br file:from-indigo-500 file:to-blue-600 file:px-5 file:py-3 file:text-sm file:font-semibold file:text-white disabled:cursor-not-allowed disabled:opacity-60"
                            />
                            {uploading ? (
                                <div className="mt-3">
                                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                                        <div
                                            className="h-full rounded-full bg-linear-to-r from-indigo-400 to-blue-400 transition-all duration-200"
                                            style={{ width: `${uploadProgress}%` }}
                                        />
                                    </div>
                                    <p className="mt-2 text-xs font-medium text-indigo-400">
                                        Uploading image: {uploadProgress}%
                                    </p>
                                </div>
                            ) : (
                                <p className="mt-2 text-xs text-slate-500">
                                    JPG, PNG, WebP, or GIF. Maximum file size: 5 MB.
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                                Email
                            </label>
                            <p className="truncate rounded-xl border border-white/5 bg-slate-950/60 px-4 py-3 text-[15px] text-slate-400">
                                {profile?.email || user?.email}
                            </p>
                        </div>

                        {error && (
                            <p
                                role="alert"
                                className="rounded-2xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-300"
                            >
                                {error}
                            </p>
                        )}

                        {success && (
                            <p className="rounded-2xl border border-emerald-400/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
                                {success}
                            </p>
                        )}

                        <button
                            type="submit"
                            disabled={saving || uploading}
                            className="flex w-full items-center justify-center gap-2 rounded-xl bg-linear-to-br from-indigo-500 to-blue-600 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 transition duration-200 hover:scale-[1.02] hover:shadow-indigo-500/50 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none disabled:hover:scale-100"
                        >
                            {saving && (
                                <span
                                    aria-hidden="true"
                                    className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"
                                />
                            )}
                            {saving ? 'Saving...' : 'Save profile'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Profile;