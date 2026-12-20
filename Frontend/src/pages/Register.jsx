import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';

const Register = () => {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: ''
    });

    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError('');
        setLoading(true);

        try {
            const response = await api.post('/auth/register', formData);
            const email = response.data.email || formData.email;

            navigate(`/verify-email?email=${encodeURIComponent(email)}`);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Registration failed. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 px-4 py-12 text-slate-100">

            {/* Ambient background glows */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-40 left-1/2 h-96 w-3xl -translate-x-1/2 rounded-full bg-purple-500/20 blur-3xl"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-40 -left-20 h-96 w-96 rounded-full bg-indigo-600/15 blur-3xl"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-32 -right-20 h-80 w-80 rounded-full bg-blue-600/10 blur-3xl"
            />

            {/* Subtle grid texture */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-[0.04] [background-image:linear-gradient(to_right,#fff_1px,transparent_1px),linear-linear(to_bottom,#fff_1px,transparent_1px)] bg-size-[48px_48px]"
            />

            <div className="relative w-full max-w-md">

                {/* Brand mark */}
                <div className="mb-8 flex flex-col items-center">
                    <div
                        aria-hidden="true"
                        className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-linear-to-br from-indigo-500 to-purple-600 text-2xl shadow-2xl shadow-indigo-500/30"
                    >
                        💬
                    </div>
                    <span className="bg-linear-to-r from-indigo-300 to-blue-400 bg-clip-text text-sm font-semibold uppercase tracking-[0.25em] text-transparent">
                        Chat App
                    </span>
                </div>

                <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-8 shadow-2xl shadow-black/40 backdrop-blur-xl sm:p-10">

                    {/* Heading */}
                    <div className="mb-8 text-center">
                        <h1 className="bg-linear-to-r from-slate-50 to-slate-300 bg-clip-text text-3xl font-bold tracking-tight text-transparent">
                            Create Account
                        </h1>

                        <p className="mt-2 text-sm text-slate-400">
                            Sign up to get started
                        </p>
                    </div>

                    {/* Registration Form */}
                    <form onSubmit={handleSubmit} className="space-y-5">

                        <div>
                            <label
                                htmlFor="username"
                                className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-400"
                            >
                                Username
                            </label>

                            <input
                                id="username"
                                type="text"
                                name="username"
                                placeholder="Enter your username"
                                value={formData.username}
                                onChange={handleChange}
                                required
                                className="w-full rounded-xl border border-white/10 bg-slate-800/60 px-4 py-3 text-[15px] text-slate-100 placeholder-slate-500 outline-none transition duration-200 hover:border-white/20 focus:border-indigo-400/50 focus:bg-slate-800 focus:ring-2 focus:ring-indigo-500/40"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="email"
                                className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-400"
                            >
                                Email Address
                            </label>

                            <input
                                id="email"
                                type="email"
                                name="email"
                                placeholder="Enter your email"
                                value={formData.email}
                                onChange={handleChange}
                                required
                                className="w-full rounded-xl border border-white/10 bg-slate-800/60 px-4 py-3 text-[15px] text-slate-100 placeholder-slate-500 outline-none transition duration-200 hover:border-white/20 focus:border-indigo-400/50 focus:bg-slate-800 focus:ring-2 focus:ring-indigo-500/40"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="password"
                                className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-400"
                            >
                                Password
                            </label>

                            <input
                                id="password"
                                type="password"
                                name="password"
                                placeholder="Create a password"
                                value={formData.password}
                                onChange={handleChange}
                                required
                                className="w-full rounded-xl border border-white/10 bg-slate-800/60 px-4 py-3 text-[15px] text-slate-100 placeholder-slate-500 outline-none transition duration-200 hover:border-white/20 focus:border-indigo-400/50 focus:bg-slate-800 focus:ring-2 focus:ring-indigo-500/40"
                            />
                        </div>

                        {/* Error Message */}
                        {error && (
                            <p
                                role="alert"
                                className="rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-300"
                            >
                                {error}
                            </p>
                        )}

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex w-full items-center justify-center gap-2 rounded-xl bg-linear-to-br from-indigo-500 to-blue-600 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 transition duration-200 hover:scale-[1.02] hover:shadow-indigo-500/50 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none disabled:hover:scale-100"
                        >
                            {loading && (
                                <span
                                    aria-hidden="true"
                                    className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"
                                />
                            )}
                            {loading ? 'Creating account...' : 'Create Account'}
                        </button>

                    </form>

                    {/* Login Link */}
                    <p className="mt-8 text-center text-sm text-slate-400">
                        Already have an account?{' '}
                        <Link
                            to="/login"
                            className="font-semibold text-indigo-400 transition duration-200 hover:text-indigo-300"
                        >
                            Login
                        </Link>
                    </p>

                </div>
            </div>
        </div>
    );
};

export default Register;
