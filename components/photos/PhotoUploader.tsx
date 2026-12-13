'use client';

import { useState, useRef } from 'react';
import { Camera, ImagePlus, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { compressImage } from '@/lib/compress';
import { uploadToCloudinary } from '@/lib/cloudinary';
import { toast } from 'sonner';
import { useUIStore } from '@/store/uiStore';
import { t } from '@/lib/i18n';

export function PhotoUploader({
  onUploaded,
  runOcr = true,
}: {
  onUploaded: (result: {
    url: string;
    public_id: string;
    width: number;
    height: number;
    bytes: number;
    ocrText?: string;
  }) => void;
  runOcr?: boolean;
}) {
  const { lang } = useUIStore();
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    setUploading(true);
    try {
      const { blob } = await compressImage(file, 1280, 0.7);
      const uploaded = await uploadToCloudinary(blob, 'mppsc-notes');
      let ocrText: string | undefined;

      if (runOcr) {
        const ocrRes = await fetch('/api/ocr', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ imageUrl: uploaded.url }),
        });
        if (ocrRes.ok) {
          const ocrData = await ocrRes.json();
          ocrText = ocrData.text;
        }
      }

      onUploaded({ ...uploaded, ocrText });
      toast.success('Photo uploaded');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex flex-wrap gap-2">
      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleFile(f);
        }}
      />
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleFile(f);
        }}
      />

      <Button
        type="button"
        variant="secondary"
        size="sm"
        disabled={uploading}
        onClick={() => cameraRef.current?.click()}
      >
        {uploading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Camera className="h-4 w-4" />
        )}
        <span>{t('takePhoto', lang)}</span>
      </Button>

      <Button
        type="button"
        variant="secondary"
        size="sm"
        disabled={uploading}
        onClick={() => fileRef.current?.click()}
      >
        {uploading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <ImagePlus className="h-4 w-4" />
        )}
        <span>{t('uploadGallery', lang)}</span>
      </Button>
    </div>
  );
}
