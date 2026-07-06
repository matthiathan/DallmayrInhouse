'use client';

import React, { useEffect, useState } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { Modal } from '@/components/ui/modal';
import { QrCode, AlertCircle } from 'lucide-react';

interface QrScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScanExactMatch: (decodedText: string) => void;
}

export function QrScannerModal({ isOpen, onClose, onScanExactMatch }: QrScannerModalProps) {
  const [scanError, setScanError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    // Delay initialization slightly for DOM rendering
    const timer = setTimeout(() => {
      const scanner = new Html5QrcodeScanner(
        'reader',
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
          rememberLastUsedCamera: true,
        },
        /* verbose= */ false
      );

      scanner.render(
        (decodedText) => {
          // Strict exact match passing
          scanner.clear().catch(console.error);
          onScanExactMatch(decodedText.trim());
          onClose();
        },
        (error) => {
          // Suppress continuous scan noise errors
        }
      );

      return () => {
        scanner.clear().catch(console.error);
      };
    }, 100);

    return () => clearTimeout(timer);
  }, [isOpen, onClose, onScanExactMatch]);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Scan Machine Asset QR / Barcode">
      <div className="space-y-4">
        <div className="flex items-center gap-2 rounded bg-yellow-50 p-3 text-xs text-yellow-800 border border-yellow-200">
          <QrCode className="h-5 w-5 shrink-0 text-yellow-600" />
          <span>
            Point your camera or webcam at the Dallmayr asset tag. Strict exact-match lookup will be performed.
          </span>
        </div>

        {scanError && (
          <div className="flex items-center gap-2 rounded bg-red-100 p-3 text-xs text-red-800 border border-red-200">
            <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
            <span>{scanError}</span>
          </div>
        )}

        <div id="reader" className="overflow-hidden rounded-lg border border-gray-300 bg-black/5 p-2"></div>

        <div className="flex justify-end pt-2">
          <button
            onClick={onClose}
            className="rounded border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Cancel Scanning
          </button>
        </div>
      </div>
    </Modal>
  );
}
