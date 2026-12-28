import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Lock, LogOut, ShieldAlert } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { BrandLogo } from '../components/BrandLogo';
import { useAppContext } from '../context/AppContext';

export function AdminLoginPage() {
  const { user, authReady, isAdmin, adminChecked, signInWithGoogle, logout, settings } = useAppContext();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (authReady && adminChecked && user && isAdmin) {
      navigate('/admin', { replace: true });
    }
  }, [authReady, adminChecked, user, isAdmin, navigate]);

  const handleLogin = async () => {
    setError('');
    setBusy(true);
    const res = await signInWithGoogle();
    if (!res.ok) {
      setError(res.error || 'Could not complete Google sign-in.');
    }
    setBusy(false);
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center bg-slate-50 px-4 py-16">
      <SeoHead
        title={`Admin Sign In | ${settings.brandName}`}
        description="Restricted administrator login."
        path="/admin/login"
        noIndex
      />

      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 space-y-6">
        <div className="text-center space-y-3">
          <div className="flex justify-center">
            <BrandLogo name={settings.brandName} />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Admin Console</h1>
          <p className="text-sm text-slate-600">
            Authorized administrator access only. There is no public admin registration.
          </p>
        </div>

        {user && adminChecked && !isAdmin ? (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 space-y-3 text-center">
            <ShieldAlert className="w-6 h-6 text-amber-700 mx-auto" />
            <p className="text-sm font-medium text-amber-900">Access restricted</p>
            <p className="text-xs text-amber-800 leading-relaxed">
              Signed in as <span className="font-mono">{user.email}</span>, which is not authorized for the admin dashboard.
            </p>
            <button
              type="button"
              onClick={() => void logout()}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-white border border-amber-300 text-xs font-medium text-amber-900 hover:bg-amber-100 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        ) : (
          <>
            {error && (
              <p role="alert" className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5">
                {error}
              </p>
            )}
            <button
              type="button"
              disabled={busy || !authReady}
              onClick={handleLogin}
              className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition-colors disabled:opacity-50 cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              {busy ? 'Signing in...' : 'Continue with Google'}
            </button>
          </>
        )}

        <div className="pt-2 text-center border-t border-slate-100">
          <Link to="/" className="text-xs text-slate-500 hover:text-blue-600">
            Return to {settings.brandName} homepage
          </Link>
        </div>
      </div>
    </div>
  );
}
