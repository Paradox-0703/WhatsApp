import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import api from '../services/api';
import useAuth from '../hooks/useAuth';

const VerifyEmail = () => {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token');
    const initialEmail = searchParams.get('email') || '';
    const attemptedTokenRef = useRef(null);

    const [verificationState, setVerificationState] = useState(token ? 'verifying' : 'idle');
    const [message, setMessage] = useState('');
    const [email, setEmail] = useState(initialEmail);
    const [resending, setResending] = useState(false);
    const [resendMessage, setResendMessage] = useState('');
    const [resendError, setResendError] = useState('');

    useEffect(() => {
        if (!token) return;

        if (attemptedTokenRef.current === token) return;
        attemptedTokenRef.current = token;

        const verifyToken = async () => {
            setVerificationState('verifying');
            setMessage('');

            try {
                const response = await api.post('/auth/verify-email', { token });
                const { token: jwtToken, user } = response.data;

                setVerificationState('verified');
                setMessage(response.data.message);

                if (jwtToken && user) {
                    login(user, jwtToken);
                    navigate('/chat', { replace: true });
                }
            } catch (error) {
                setVerificationState('failed');
                setMessage(
                    error.response?.data?.message ||
                    'We could not verify that link. Request a new email below.'
                );
            }
        };

        verifyToken();
    }, [token, login, navigate]);

    const handleResend = async (event) => {
        event.preventDefault();
        setResendError('');
        setResendMessage('');
        setResending(true);

        try {
            const response = await api.post('/auth/resend-verification', { email });
            setResendMessage(response.data.message);
        } catch (error) {
            setResendError(
                error.response?.data?.message ||
                'Could not resend verification email. Please try again.'
            );
        } finally {
            setResending(false);
        }
    };

    const showResendForm = verificationState !== 'verified';

    return (
        <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-12 text-slate-100">
            <div className="w-full max-w-md rounded-3xl border border-white/10 bg-slate-900/70 p-8 shadow-2xl shadow-black/40 backdrop-blur-xl sm:p-10">
                <div className="mb-7 text-center">
                    <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-linear-to-br from-indigo-500 to-blue-600 text-2xl shadow-lg shadow-indigo-500/30">
                        ✉️
                    </div>
                    <h1 className="text-3xl font-bold tracking-tight">Verify your email</h1>
                    <p className="mt-2 text-sm text-slate-400">
                        {verificationState === 'verified'
                            ? 'Your account is ready to use.'
                            : 'Open the verification link sent to your inbox within 5 minutes.'}
                    </p>
                </div>

                {verificationState === 'verifying' && (
                    <p className="rounded-xl border border-indigo-400/20 bg-indigo-500/10 px-4 py-3 text-sm text-indigo-200">
                        Verifying your email address...
                    </p>
                )}

                {verificationState === 'verified' && (
                    <div className="rounded-xl border border-emerald-400/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
                        <p>{message}</p>
                        <Link to="/chat" className="mt-3 inline-block font-semibold text-emerald-300 hover:text-emerald-200">
                            Go to chat
                        </Link>
                    </div>
                )}

                {verificationState === 'failed' && (
                    <p className="rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                        {message}
                    </p>
                )}

                {showResendForm && (
                    <form onSubmit={handleResend} className="mt-6 space-y-4">
                        <div>
                            <label htmlFor="verification-email" className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                                Email address
                            </label>
                            <input
                                id="verification-email"
                                type="email"
                                value={email}
                                onChange={(event) => setEmail(event.target.value)}
                                placeholder="you@example.com"
                                required
                                className="w-full rounded-xl border border-white/10 bg-slate-800/60 px-4 py-3 text-[15px] outline-none transition focus:border-indigo-400/50 focus:ring-2 focus:ring-indigo-500/40"
                            />
                        </div>

                        {resendError && <p className="text-sm text-red-300">{resendError}</p>}
                        {resendMessage && <p className="text-sm text-emerald-300">{resendMessage}</p>}

                        <button
                            type="submit"
                            disabled={resending}
                            className="w-full rounded-xl bg-linear-to-br from-indigo-500 to-blue-600 py-3 text-sm font-semibold shadow-lg shadow-indigo-500/30 transition hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100"
                        >
                            {resending ? 'Sending...' : 'Resend verification email'}
                        </button>
                    </form>
                )}

                <p className="mt-7 text-center text-sm text-slate-400">
                    <Link to="/login" className="font-semibold text-indigo-400 hover:text-indigo-300">
                        Back to login
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default VerifyEmail;
