import React from 'react';
import { AlertCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export default function CreditGuard() {
  const { creditsRemaining, canGenerateMore, profile } = useAuth();

  if (!profile) return null;

  if (!canGenerateMore) {
    return (
      <div className="fixed inset-0 bg-black/60 backdrop-blur flex items-center justify-center z-50 p-4">
        <div className="bg-slate-800 border border-slate-700 rounded-2xl p-8 max-w-md text-center">
          <AlertCircle className="mx-auto mb-4 text-red-400" size={48} />
          <h2 className="text-2xl font-bold text-white mb-2">Limit Reached</h2>
          <p className="text-slate-300 mb-6">
            You have used all {profile.creditLimit} available photos. Contact the admin to request more credits.
          </p>
          <div className="p-3 bg-slate-900/50 rounded-lg text-slate-400 text-sm">
            <p className="font-semibold text-slate-300">Your Limit</p>
            <p className="mt-1">{profile.creditsUsed}/{profile.creditLimit} photos used</p>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
