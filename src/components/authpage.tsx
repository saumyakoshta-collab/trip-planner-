import { useEffect, useState } from 'react';
import {
    Sparkles,
    Clapperboard,
    Map as MapIcon,
    Vote,
    Mail,
    Lock,
    User,
    Eye,
    EyeOff,
    ArrowRight,
    Loader2,
    CheckCircle2,
    AlertCircle,
    Plane,
    Send,
} from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function AuthPage() {
    const [isSignUp, setIsSignUp] = useState(false);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [googleLoading, setGoogleLoading] = useState(false);
    const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; text: string } | null>(null);
    useEffect(() => {
        const resetGoogleLoading = () => setGoogleLoading(false);
        window.addEventListener('pageshow', resetGoogleLoading);
        return () => window.removeEventListener('pageshow', resetGoogleLoading);
    }, []);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setFeedback(null);
        setLoading(true);

        try {
            if (isSignUp) {
                const { error } = await supabase.auth.signUp({
                    email: email.trim(),
                    password,
                    options: { data: { display_name: name.trim() } },
                });
                if (error) throw error;
                setFeedback({
                    type: 'success',
                    text: 'Account created! Switch to Log In and enter your credentials.',
                });
                setIsSignUp(false);
                setPassword('');
            } else {
                const { error } = await supabase.auth.signInWithPassword({
                    email: email.trim(),
                    password,
                });
                if (error) throw error;
            }
        } catch (err: any) {
            setFeedback({
                type: 'error',
                text: err.message || 'Something went wrong. Please try again.',
            });
        } finally {
            setLoading(false);
        }
    }

    async function handleGoogleLogin() {
        setFeedback(null);
        setGoogleLoading(true);
        try {
            const { error } = await supabase.auth.signInWithOAuth({
                provider: 'google',
                options: { redirectTo: window.location.origin },
            });
            if (error) throw error;
        } catch (err: any) {
            setFeedback({
                type: 'error',
                text: err.message || 'Could not start Google sign-in.',
            });
            setGoogleLoading(false);
        }
    }

    async function handleForgotPassword() {
        if (!email.trim()) {
            setFeedback({
                type: 'error',
                text: 'Enter your email address first, then click Forgot password.',
            });
            return;
        }
        setFeedback(null);
        try {
            const { error } = await supabase.auth.resetPasswordForEmail(email.trim());
            if (error) throw error;
            setFeedback({
                type: 'success',
                text: 'Password reset link sent to your email.',
            });
        } catch (err: any) {
            setFeedback({
                type: 'error',
                text: err.message || 'Failed to send reset link.',
            });
        }
    }

    return (
        <div style={styles.page}>
            {/* Background ambient glows & subtle grid */}
            <div style={styles.glowLeft} />
            <div style={styles.glowRight} />
            <div style={styles.topoPattern} />

            <div style={styles.container} className="tm-auth-container">
                {/* LEFT SIDE: Integrated Brand, Headline, Features & Polaroid Collage */}
                <div style={styles.leftPanel} className="tm-auth-left">
                    <div style={styles.leftCopy}>
                        {/* Large Main Logo (No Separate Header) */}
                        <div style={styles.brandRow}>
                            <div style={styles.logoMark}>
                                <Send size={26} color="#a78bfa" style={{ transform: 'rotate(-8deg)' }} />
                            </div>
                            <span style={styles.brandName}>TripMate</span>
                        </div>

                        <div style={styles.pillBadge}>
                            <Sparkles size={13} color="#c084fc" />
                            <span>AI-Powered Group Travel</span>
                        </div>

                        <h1 style={styles.heroTitle}>
                            Plan together.
                            <br />
                            <span style={styles.heroGradient}>Without the chaos.</span>
                        </h1>

                        <p style={styles.heroSubtitle}>
                            Turn saved travel reels into shared itineraries, map driving routes, vote on stops
                            with friends, and pack smarter together.
                        </p>

                        <div style={styles.featureList}>
                            <div style={styles.featureItem}>
                                <div style={styles.featureIcon}>
                                    <Clapperboard size={17} color="#a78bfa" />
                                </div>
                                <div>
                                    <div style={styles.featureTitle}>Reel-to-Trip AI</div>
                                    <div style={styles.featureDesc}>Paste travel reels to extract stops instantly.</div>
                                </div>
                            </div>

                            <div style={styles.featureItem}>
                                <div style={styles.featureIcon}>
                                    <MapIcon size={17} color="#38bdf8" />
                                </div>
                                <div>
                                    <div style={styles.featureTitle}>Smart Route Map</div>
                                    <div style={styles.featureDesc}>
                                        Discover pit stops &amp; driving routes automatically.
                                    </div>
                                </div>
                            </div>

                            <div style={styles.featureItem}>
                                <div style={styles.featureIcon}>
                                    <Vote size={17} color="#c084fc" />
                                </div>
                                <div>
                                    <div style={styles.featureTitle}>Shared Group Voting</div>
                                    <div style={styles.featureDesc}>Decide on must-visit spots as a crew.</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Floating Polaroid Route Collage */}
                    <div style={styles.collageWrap} className="tm-collage">
                        {/* Dashed flight path */}
                        <svg
                            width="140"
                            height="90"
                            viewBox="0 0 140 90"
                            fill="none"
                            style={styles.flightSvg}
                        >
                            <path
                                d="M10 80 C 40 20, 95 75, 128 18"
                                stroke="rgba(167,139,250,0.45)"
                                strokeWidth="1.5"
                                strokeDasharray="5 5"
                            />
                        </svg>
                        <Plane size={18} color="#cbd5e1" style={styles.planeIcon} />

                        {/* Route stop labels & dots */}
                        <div style={{ ...styles.routeStop, top: 72, left: -12 }}>
                            <span>Panaji</span>
                            <span style={styles.routeDot} />
                        </div>
                        <div style={{ ...styles.routeStop, top: 185, left: -26 }}>
                            <span>Vagator</span>
                            <span style={{ ...styles.routeDot, background: '#38bdf8' }} />
                        </div>
                        <div style={{ ...styles.routeStop, top: 300, left: -46 }}>
                            <span>Palolem Beach</span>
                            <span style={{ ...styles.routeDot, background: '#a78bfa' }} />
                        </div>

                        {/* Polaroid 1 */}
                        <div style={{ ...styles.polaroid, top: 16, right: 10, transform: 'rotate(-7deg)' }}>
                            <img
                                src="https://images.unsplash.com/photo-1527631746610-bca00a040d60?auto=format&fit=crop&w=400&q=80"
                                alt="Road trip friends"
                                style={styles.polaroidImg}
                            />
                        </div>

                        {/* Floating Group Pill */}
                        <div style={{ ...styles.floatingCard, top: 122, right: -8 }}>
                            <div style={styles.floatingCardTitle}>Goa Road Trip • 4 Travelers</div>
                            <div style={styles.avatarRow}>
                                {['#7c3aed', '#0284c7', '#ec4899', '#10b981'].map((bg, i) => (
                                    <div key={i} style={{ ...styles.avatar, background: bg }}>
                                        {['A', 'P', 'R', 'T'][i]}
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Polaroid 2 */}
                        <div style={{ ...styles.polaroid, top: 132, left: 26, transform: 'rotate(5deg)' }}>
                            <img
                                src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=400&q=80"
                                alt="Beach coast"
                                style={styles.polaroidImg}
                            />
                        </div>

                        {/* Floating Vote Pill */}
                        <div style={{ ...styles.floatingCard, top: 214, right: -10 }}>
                            <div style={styles.floatingCardTitle}>Thalassa Dinner</div>
                            <div style={styles.floatingCardSub}>4 Votes (Must Visit)</div>
                        </div>

                        {/* Polaroid 3 */}
                        <div style={{ ...styles.polaroid, top: 256, right: 20, transform: 'rotate(-4deg)' }}>
                            <img
                                src="https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=400&q=80"
                                alt="Campfire trip"
                                style={styles.polaroidImg}
                            />
                        </div>

                        <div style={styles.handwrittenNote}>
                            Ready to hit the
                            <br />
                            road together?
                        </div>
                    </div>
                </div>

                {/* RIGHT SIDE: Auth Card */}
                <div style={styles.rightPanel}>
                    <div style={styles.card}>
                        {/* Mobile-only Logo */}
                        <div style={styles.mobileLogo} className="tm-mobile-logo">
                            <Send size={22} color="#a78bfa" style={{ transform: 'rotate(-8deg)' }} />
                            <span style={{ fontSize: 24, fontWeight: 800, color: '#ffffff' }}>TripMate</span>
                        </div>

                        {/* Segmented Tab Switcher */}
                        <div style={styles.tabRow}>
                            <button
                                type="button"
                                onClick={() => {
                                    setIsSignUp(false);
                                    setFeedback(null);
                                }}
                                style={{
                                    ...styles.tabBtn,
                                    ...(isSignUp ? {} : styles.tabBtnActive),
                                }}
                            >
                                Log In
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setIsSignUp(true);
                                    setFeedback(null);
                                }}
                                style={{
                                    ...styles.tabBtn,
                                    ...(isSignUp ? styles.tabBtnActive : {}),
                                }}
                            >
                                Sign Up
                            </button>
                        </div>

                        <h2 style={styles.cardTitle}>
                            {isSignUp ? 'Create Account' : 'Welcome Back'}
                        </h2>
                        <p style={styles.cardSubtitle}>
                            {isSignUp
                                ? 'Start planning your next group trip in seconds'
                                : 'Sign in to rejoin your crew and route'}
                        </p>

                        {feedback && (
                            <div
                                style={{
                                    ...styles.alert,
                                    ...(feedback.type === 'success' ? styles.alertSuccess : styles.alertError),
                                }}
                            >
                                {feedback.type === 'success' ? (
                                    <CheckCircle2 size={16} style={{ flexShrink: 0 }} />
                                ) : (
                                    <AlertCircle size={16} style={{ flexShrink: 0 }} />
                                )}
                                <span>{feedback.text}</span>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} style={styles.form}>
                            {isSignUp && (
                                <div style={styles.field}>
                                    <label style={styles.label}>Full Name</label>
                                    <div style={styles.inputWrap}>
                                        <User size={16} color="#94a3b8" style={styles.inputIcon} />
                                        <input
                                            type="text"
                                            placeholder="e.g. Aarav Sharma"
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            required
                                            style={styles.input}
                                        />
                                    </div>
                                </div>
                            )}

                            <div style={styles.field}>
                                <label style={styles.label}>Email Address</label>
                                <div style={styles.inputWrap}>
                                    <Mail size={16} color="#94a3b8" style={styles.inputIcon} />
                                    <input
                                        type="email"
                                        placeholder="you@example.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                        style={styles.input}
                                    />
                                </div>
                            </div>

                            <div style={styles.field}>
                                <label style={styles.label}>Password</label>
                                <div style={styles.inputWrap}>
                                    <Lock size={16} color="#94a3b8" style={styles.inputIcon} />
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        placeholder="••••••••"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        minLength={6}
                                        required
                                        style={{ ...styles.input, paddingRight: 40 }}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        style={styles.eyeBtn}
                                        aria-label="Toggle password visibility"
                                    >
                                        {showPassword ? (
                                            <EyeOff size={16} color="#94a3b8" />
                                        ) : (
                                            <Eye size={16} color="#94a3b8" />
                                        )}
                                    </button>
                                </div>
                            </div>

                            {!isSignUp && (
                                <div style={styles.forgotRow}>
                                    <button
                                        type="button"
                                        onClick={handleForgotPassword}
                                        style={styles.forgotBtn}
                                    >
                                        Forgot password?
                                    </button>
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={loading}
                                style={{
                                    ...styles.submitBtn,
                                    opacity: loading ? 0.75 : 1,
                                    cursor: loading ? 'not-allowed' : 'pointer',
                                }}
                            >
                                {loading ? (
                                    <>
                                        <Loader2 size={18} className="tm-spin" />
                                        <span>{isSignUp ? 'Creating account...' : 'Signing in...'}</span>
                                    </>
                                ) : (
                                    <>
                                        <span>{isSignUp ? 'Sign Up to TripMate' : 'Log In to TripMate'}</span>
                                        <ArrowRight size={17} />
                                    </>
                                )}
                            </button>
                        </form>

                        <div style={styles.dividerRow}>
                            <div style={styles.dividerLine} />
                            <span style={styles.dividerText}>or</span>
                            <div style={styles.dividerLine} />
                        </div>

                        <button
                            type="button"
                            onClick={handleGoogleLogin}
                            disabled={googleLoading}
                            style={styles.googleBtn}
                        >
                            {googleLoading ? (
                                <Loader2 size={16} className="tm-spin" />
                            ) : (
                                <svg width="17" height="17" viewBox="0 0 24 24">
                                    <path
                                        fill="#EA4335"
                                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                                    />
                                    <path
                                        fill="#4285F4"
                                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                                    />
                                    <path
                                        fill="#FBBC05"
                                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                                    />
                                    <path
                                        fill="#34A853"
                                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                                    />
                                </svg>
                            )}
                            <span>Continue with Google</span>
                        </button>

                        <p style={styles.footerText}>
                            {isSignUp ? 'Already have an account?' : "Don't have an account yet?"}{' '}
                            <button
                                type="button"
                                onClick={() => {
                                    setIsSignUp(!isSignUp);
                                    setFeedback(null);
                                }}
                                style={styles.switchLink}
                            >
                                {isSignUp ? 'Log in' : 'Sign up'}
                            </button>
                        </p>
                    </div>
                </div>
            </div>

            <style>{`
        @keyframes tmSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .tm-spin {
          animation: tmSpin 0.8s linear infinite;
        }
        .tm-mobile-logo {
          display: none;
        }
        @media (max-width: 1180px) {
          .tm-collage {
            display: none !important;
          }
        }
        @media (max-width: 900px) {
          .tm-auth-container {
            flex-direction: column !important;
            justify-content: center !important;
            padding: 24px 16px !important;
          }
          .tm-auth-left {
            display: none !important;
          }
          .tm-mobile-logo {
            display: flex !important;
          }
        }
      `}</style>
        </div>
    );
}

const styles: Record<string, React.CSSProperties> = {
    page: {
        minHeight: '100vh',
        width: '100%',
        backgroundColor: '#0c0d19',
        color: '#f8fafc',
        fontFamily: "'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
    },
    glowLeft: {
        position: 'absolute',
        width: 600,
        height: 600,
        top: -180,
        left: -140,
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(124, 58, 237, 0.28) 0%, transparent 65%)',
        pointerEvents: 'none',
    },
    glowRight: {
        position: 'absolute',
        width: 560,
        height: 560,
        bottom: -160,
        right: -120,
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(56, 189, 248, 0.16) 0%, transparent 65%)',
        pointerEvents: 'none',
    },
    topoPattern: {
        position: 'absolute',
        inset: 0,
        backgroundImage:
            'radial-gradient(rgba(148, 163, 184, 0.08) 1px, transparent 1px)',
        backgroundSize: '28px 28px',
        opacity: 0.45,
        pointerEvents: 'none',
    },
    container: {
        position: 'relative',
        zIndex: 1,
        width: '100%',
        maxWidth: 1280,
        padding: '40px 48px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 48,
        boxSizing: 'border-box',
    },
    leftPanel: {
        flex: 1.35,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 32,
    },
    leftCopy: {
        maxWidth: 430,
    },
    brandRow: {
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        marginBottom: 24,
    },
    logoMark: {
        width: 52,
        height: 52,
        borderRadius: 14,
        background: 'linear-gradient(135deg, rgba(124,58,237,0.28), rgba(56,189,248,0.2))',
        border: '1px solid rgba(167,139,250,0.45)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 0 28px rgba(124, 58, 237, 0.35)',
    },
    brandName: {
        fontSize: 42,
        fontWeight: 800,
        letterSpacing: '-0.03em',
        color: '#ffffff',
        lineHeight: 1,
    },
    pillBadge: {
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        padding: '6px 12px',
        borderRadius: 999,
        fontSize: 12,
        fontWeight: 600,
        color: '#ddd6fe',
        backgroundColor: 'rgba(124, 58, 237, 0.16)',
        border: '1px solid rgba(167, 139, 250, 0.35)',
        marginBottom: 20,
    },
    heroTitle: {
        fontSize: 44,
        lineHeight: 1.12,
        fontWeight: 800,
        letterSpacing: '-0.03em',
        margin: '0 0 16px',
        color: '#ffffff',
    },
    heroGradient: {
        background: 'linear-gradient(90deg, #a78bfa 0%, #38bdf8 100%)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
    },
    heroSubtitle: {
        fontSize: 15.5,
        lineHeight: 1.6,
        color: '#94a3b8',
        margin: '0 0 30px',
    },
    featureList: {
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
    },
    featureItem: {
        display: 'flex',
        alignItems: 'flex-start',
        gap: 14,
    },
    featureIcon: {
        width: 38,
        height: 38,
        borderRadius: 10,
        backgroundColor: 'rgba(30, 27, 75, 0.7)',
        border: '1px solid rgba(148, 163, 184, 0.18)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
    },
    featureTitle: {
        fontSize: 14.5,
        fontWeight: 700,
        color: '#f1f5f9',
    },
    featureDesc: {
        fontSize: 13,
        color: '#94a3b8',
        marginTop: 2,
    },
    collageWrap: {
        position: 'relative',
        width: 280,
        height: 410,
        flexShrink: 0,
    },
    flightSvg: {
        position: 'absolute',
        top: -40,
        left: -65,
        pointerEvents: 'none',
    },
    planeIcon: {
        position: 'absolute',
        top: -32,
        left: 56,
        transform: 'rotate(20deg)',
    },
    routeStop: {
        position: 'absolute',
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        fontSize: 12,
        fontWeight: 600,
        color: '#cbd5e1',
        zIndex: 4,
    },
    routeDot: {
        width: 8,
        height: 8,
        borderRadius: '50%',
        backgroundColor: '#a78bfa',
        boxShadow: '0 0 10px rgba(167,139,250,0.8)',
    },
    polaroid: {
        position: 'absolute',
        width: 142,
        padding: 6,
        backgroundColor: '#f8fafc',
        borderRadius: 8,
        boxShadow: '0 18px 36px rgba(0,0,0,0.45)',
        zIndex: 2,
    },
    polaroidImg: {
        width: '100%',
        height: 112,
        objectFit: 'cover',
        borderRadius: 4,
        display: 'block',
    },
    floatingCard: {
        position: 'absolute',
        zIndex: 5,
        backgroundColor: 'rgba(20, 22, 42, 0.9)',
        border: '1px solid rgba(167, 139, 250, 0.28)',
        backdropFilter: 'blur(10px)',
        borderRadius: 10,
        padding: '8px 12px',
        boxShadow: '0 10px 24px rgba(0,0,0,0.4)',
    },
    floatingCardTitle: {
        fontSize: 11.5,
        fontWeight: 700,
        color: '#f8fafc',
        whiteSpace: 'nowrap',
    },
    floatingCardSub: {
        fontSize: 10.5,
        color: '#94a3b8',
        marginTop: 2,
    },
    avatarRow: {
        display: 'flex',
        marginTop: 6,
    },
    avatar: {
        width: 20,
        height: 20,
        borderRadius: '50%',
        border: '2px solid #14162a',
        marginLeft: -4,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 9,
        fontWeight: 700,
        color: '#fff',
    },
    handwrittenNote: {
        position: 'absolute',
        bottom: -10,
        left: -10,
        fontSize: 13,
        fontStyle: 'italic',
        color: '#94a3b8',
        transform: 'rotate(-5deg)',
        lineHeight: 1.3,
    },
    rightPanel: {
        flex: 0.9,
        display: 'flex',
        justifyContent: 'flex-end',
        width: '100%',
    },
    card: {
        width: '100%',
        maxWidth: 400,
        backgroundColor: 'rgba(20, 22, 42, 0.78)',
        border: '1px solid rgba(148, 163, 184, 0.18)',
        backdropFilter: 'blur(16px)',
        borderRadius: 22,
        padding: '30px 28px',
        boxShadow: '0 24px 60px rgba(0, 0, 0, 0.5)',
        boxSizing: 'border-box',
    },
    mobileLogo: {
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        marginBottom: 20,
    },
    tabRow: {
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        backgroundColor: 'rgba(15, 17, 34, 0.9)',
        padding: 4,
        borderRadius: 999,
        border: '1px solid rgba(148, 163, 184, 0.14)',
        marginBottom: 24,
    },
    tabBtn: {
        padding: '9px 12px',
        borderRadius: 999,
        border: 'none',
        background: 'transparent',
        color: '#94a3b8',
        fontSize: 13.5,
        fontWeight: 600,
        cursor: 'pointer',
        transition: 'all 0.2s ease',
    },
    tabBtnActive: {
        background: 'linear-gradient(90deg, #7c3aed 0%, #6366f1 100%)',
        color: '#ffffff',
        boxShadow: '0 4px 14px rgba(124, 58, 237, 0.45)',
    },
    cardTitle: {
        margin: '0 0 6px',
        fontSize: 25,
        fontWeight: 800,
        color: '#ffffff',
        letterSpacing: '-0.02em',
    },
    cardSubtitle: {
        margin: '0 0 20px',
        fontSize: 13.5,
        color: '#94a3b8',
    },
    alert: {
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        padding: '10px 12px',
        borderRadius: 10,
        fontSize: 13,
        marginBottom: 14,
    },
    alertError: {
        backgroundColor: 'rgba(239, 68, 68, 0.14)',
        color: '#fca5a5',
        border: '1px solid rgba(239, 68, 68, 0.35)',
    },
    alertSuccess: {
        backgroundColor: 'rgba(34, 197, 94, 0.14)',
        color: '#86efac',
        border: '1px solid rgba(34, 197, 94, 0.35)',
    },
    form: {
        display: 'flex',
        flexDirection: 'column',
        gap: 14,
    },
    field: {
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
    },
    label: {
        fontSize: 12.5,
        fontWeight: 600,
        color: '#cbd5e1',
    },
    inputWrap: {
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
    },
    inputIcon: {
        position: 'absolute',
        left: 12,
        pointerEvents: 'none',
    },
    input: {
        width: '100%',
        padding: '11px 12px 11px 38px',
        borderRadius: 10,
        border: '1px solid rgba(148, 163, 184, 0.22)',
        fontSize: 14,
        color: '#f8fafc',
        backgroundColor: 'rgba(15, 17, 34, 0.75)',
        outline: 'none',
        boxSizing: 'border-box',
    },
    eyeBtn: {
        position: 'absolute',
        right: 10,
        background: 'none',
        border: 'none',
        cursor: 'pointer',
        padding: 4,
        display: 'flex',
        alignItems: 'center',
    },
    forgotRow: {
        display: 'flex',
        justifyContent: 'flex-end',
        marginTop: -4,
    },
    forgotBtn: {
        background: 'none',
        border: 'none',
        color: '#a78bfa',
        fontSize: 12.5,
        fontWeight: 600,
        cursor: 'pointer',
        padding: 0,
    },
    submitBtn: {
        marginTop: 4,
        width: '100%',
        padding: '12px 16px',
        borderRadius: 10,
        border: 'none',
        background: 'linear-gradient(90deg, #7c3aed 0%, #6366f1 100%)',
        color: '#ffffff',
        fontSize: 14.5,
        fontWeight: 700,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        boxShadow: '0 8px 24px rgba(124, 58, 237, 0.45)',
    },
    dividerRow: {
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        margin: '18px 0',
    },
    dividerLine: {
        flex: 1,
        height: 1,
        backgroundColor: 'rgba(148, 163, 184, 0.2)',
    },
    dividerText: {
        fontSize: 12,
        color: '#64748b',
    },
    googleBtn: {
        width: '100%',
        padding: '11px 16px',
        borderRadius: 10,
        border: '1px solid rgba(148, 163, 184, 0.24)',
        backgroundColor: 'rgba(15, 17, 34, 0.65)',
        color: '#f8fafc',
        fontSize: 14,
        fontWeight: 600,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        cursor: 'pointer',
    },
    footerText: {
        marginTop: 18,
        marginBottom: 0,
        textAlign: 'center',
        fontSize: 13,
        color: '#94a3b8',
    },
    switchLink: {
        background: 'none',
        border: 'none',
        color: '#a78bfa',
        fontWeight: 700,
        cursor: 'pointer',
        padding: 0,
        fontSize: 13,
    },
};