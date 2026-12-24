import React, { useState } from 'react';
import { Course } from '../types';

interface CheckoutProps {
  course: Course;
  onSuccess: () => void;
  onCancel: () => void;
}

export const Checkout: React.FC<CheckoutProps> = ({ course, onSuccess, onCancel }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const hasStripeLink = Boolean(course.stripeUrl && course.stripeUrl.startsWith('https://buy.stripe.com/'));

  const handlePay = () => {
    if (hasStripeLink && course.stripeUrl) {
      setIsProcessing(true);
      window.location.href = course.stripeUrl;
      return;
    }

    // Fallback démo uniquement pour un cours personnalisé sans lien Stripe
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      onSuccess();
    }, 1200);
  };

  return (
    <div className="pt-32 px-6 pb-20 max-w-xl mx-auto">
      <div className="glass-card rounded-3xl p-8 border-white/10 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10 text-9xl">💳</div>

        <button onClick={onCancel} className="text-slate-400 hover:text-white mb-6">← Revenir</button>

        {!hasStripeLink && (
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-3 mb-6 text-xs text-amber-300">
            ⚠️ <strong>Cours personnalisé sans lien Stripe</strong> : l'accès est simulé localement.
          </div>
        )}

        <h2 className="text-3xl font-bold mb-2">
          {hasStripeLink ? "Finaliser votre inscription" : "Débloquer la formation (Démo)"}
        </h2>
        <p className="text-slate-400 mb-8 font-light">
          Accès à la formation et à votre mentor IA dédié.
        </p>

        <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700 mb-8">
          <div className="flex justify-between items-center mb-4 gap-4">
            <span className="text-slate-400">Formation choisie</span>
            <span className="font-bold text-right">{course.title}</span>
          </div>
          <div className="flex justify-between items-center pt-4 border-t border-slate-700">
            <span className="text-lg font-bold">Total</span>
            <span className="text-2xl font-bold nova-gradient-text">{course.price}€</span>
          </div>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white/5 border border-white/10 rounded-xl p-4 flex flex-col gap-1">
              <span className="text-[10px] text-slate-500 uppercase font-bold">Expert dédié</span>
              <span className="text-xs">{course.expertName}</span>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-xl p-4 flex flex-col gap-1">
              <span className="text-[10px] text-slate-500 uppercase font-bold">Disponibilité</span>
              <span className="text-xs">Illimitée 24/7</span>
            </div>
          </div>

          <button
            onClick={handlePay}
            disabled={isProcessing}
            className="w-full py-4 rounded-xl nova-gradient-bg text-white font-bold text-lg shadow-xl shadow-blue-500/20 flex items-center justify-center gap-3 disabled:opacity-70"
          >
            {isProcessing ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                {hasStripeLink ? 'Redirection vers Stripe...' : 'Activation en cours...'}
              </>
            ) : hasStripeLink ? (
              `Payer ${course.price}€ via Stripe`
            ) : (
              `Simuler l'accès (${course.price}€ — Démo)`
            )}
          </button>

          <p className="text-[10px] text-slate-400 text-center uppercase tracking-widest mt-4">
            {hasStripeLink
              ? '🔒 Paiement sécurisé hébergé par Stripe Checkout'
              : '⚠️ Mode démonstration — aucun débit réel effectué'}
          </p>
        </div>
      </div>
    </div>
  );
};
