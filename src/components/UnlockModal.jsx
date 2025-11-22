// src/components/UnlockModal.jsx
import React, { useState } from 'react';

export default function UnlockModal({ onClose, onSubmit, error }) {
    const [pwd, setPwd] = useState("");

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div
                className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                onClick={onClose}
            />

            <div className="relative w-full max-w-[420px] mx-4 bg-white dark:bg-slate-800 rounded-lg p-6 shadow-lg transition-colors">
                <h3 className="font-semibold mb-2 dark:text-slate-100">Enter password to unlock</h3>
                <input
                    type="password"
                    value={pwd}
                    onChange={(e) => setPwd(e.target.value)}
                    className="w-full border border-gray-200 dark:border-slate-600 px-3 py-2 rounded-md mb-3 bg-white dark:bg-slate-700 dark:text-slate-100 transition-colors"
                />
                {error && <div className="text-sm text-red-600 dark:text-red-400 mb-2">{error}</div>}
                <div className="flex justify-end gap-3">
                    <button
                        onClick={onClose}
                        className="px-3 py-2 rounded-md border border-gray-200 dark:border-slate-600 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={() => {
                            onSubmit(pwd);
                            setPwd("");
                        }}
                        className="px-3 py-2 rounded-md bg-blue-600 dark:bg-blue-700 text-white hover:bg-blue-700 dark:hover:bg-blue-800 transition-colors"
                    >
                        Unlock
                    </button>
                </div>
            </div>
        </div>
    );
}
